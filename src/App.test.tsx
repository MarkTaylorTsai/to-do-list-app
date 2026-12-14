import axe from 'axe-core'
import { act, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it } from 'vitest'
import App from './App'
import { STORAGE_KEY, type Todo } from './todos'

const saved = (): Todo[] => JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '[]') as Todo[]

const section = (name: string) => screen.getByRole('region', { name: new RegExp(name) })

const setup = () => {
  const user = userEvent.setup()
  render(<App />)
  const input = screen.getByLabelText('新增待辦事項')
  return { user, input }
}

describe('App', () => {
  beforeEach(() => {
    localStorage.clear()
  })

  it('adds a normal item with Enter and an important one with its button', async () => {
    const { user, input } = setup()
    await user.type(input, '買牛奶{Enter}')
    expect(input).toHaveValue('')
    expect(within(section('一般事項')).getByText('買牛奶')).toBeInTheDocument()

    await user.type(input, '繳房租')
    await user.click(screen.getByRole('button', { name: '加入「重要事項」' }))
    expect(within(section('重要事項')).getByText('繳房租')).toBeInTheDocument()
    expect(saved().map((todo) => [todo.text, todo.important])).toEqual([
      ['買牛奶', false],
      ['繳房租', true],
    ])
  })

  it('ignores blank input', async () => {
    const { user, input } = setup()
    expect(screen.getByRole('button', { name: '加入「一般事項」' })).toBeDisabled()
    await user.type(input, '   {Enter}')
    expect(screen.getAllByText('目前沒有項目')).toHaveLength(2)
  })

  it('completes, filters and clears items, with a remaining count', async () => {
    const { user, input } = setup()
    await user.type(input, 'a{Enter}')
    await user.type(input, 'b{Enter}')
    expect(screen.getByText(/剩餘 2 項未完成/)).toBeInTheDocument()

    await user.click(screen.getByRole('checkbox', { name: '標記「a」為已完成' }))
    expect(screen.getByText(/剩餘 1 項未完成/)).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: '已完成' }))
    expect(screen.getByRole('button', { name: '已完成' })).toHaveAttribute('aria-pressed', 'true')
    expect(screen.getByText('a')).toBeInTheDocument()
    expect(screen.queryByText('b')).not.toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: '未完成' }))
    expect(screen.queryByText('a')).not.toBeInTheDocument()
    expect(screen.getByText('b')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: '全部' }))
    await user.click(screen.getByRole('button', { name: '清除已完成（1）' }))
    expect(screen.queryByText('a')).not.toBeInTheDocument()
    expect(saved().map((todo) => todo.text)).toEqual(['b'])
  })

  it('moves an item between sections and deletes it', async () => {
    const { user, input } = setup()
    await user.type(input, '寫報告{Enter}')
    await user.click(screen.getByRole('button', { name: '改為重要' }))
    expect(within(section('重要事項')).getByText('寫報告')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: '刪除' }))
    expect(screen.queryByText('寫報告')).not.toBeInTheDocument()
    expect(saved()).toEqual([])
  })

  it('restores the saved list on load', () => {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify([{ id: '1', text: '舊的項目', important: true, done: true }]),
    )
    render(<App />)
    expect(within(section('重要事項')).getByText('舊的項目')).toBeInTheDocument()
    expect(screen.getByRole('checkbox', { name: '標記「舊的項目」為未完成' })).toBeChecked()
  })

  it('picks up changes made in another tab', () => {
    render(<App />)
    act(() => {
      const value = JSON.stringify([{ id: 'x', text: '別的分頁', important: false, done: false }])
      localStorage.setItem(STORAGE_KEY, value)
      window.dispatchEvent(new StorageEvent('storage', { key: STORAGE_KEY, newValue: value }))
    })
    expect(screen.getByText('別的分頁')).toBeInTheDocument()
  })

  it('has no axe violations with items in both sections', async () => {
    const { user, input } = setup()
    await user.type(input, 'a{Enter}')
    await user.type(input, 'b')
    await user.click(screen.getByRole('button', { name: '加入「重要事項」' }))
    await user.click(screen.getByRole('checkbox', { name: '標記「a」為已完成' }))
    const results = await axe.run(document.body, {
      rules: { 'color-contrast': { enabled: false } },
    })
    expect(results.violations.map((violation) => `${violation.id}: ${violation.help}`)).toEqual([])
  })
})
