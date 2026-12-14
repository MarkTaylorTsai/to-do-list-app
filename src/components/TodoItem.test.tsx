import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import type { Todo } from '../todos'
import TodoItem from './TodoItem'

const todo: Todo = { id: 't1', text: '洗衣服', important: false, done: false }

const setup = (overrides: Partial<Todo> = {}) => {
  const handlers = {
    onToggle: vi.fn(),
    onToggleImportant: vi.fn(),
    onRename: vi.fn(),
    onDelete: vi.fn(),
  }
  render(
    <ul>
      <TodoItem todo={{ ...todo, ...overrides }} {...handlers} />
    </ul>,
  )
  return { user: userEvent.setup(), ...handlers }
}

describe('TodoItem', () => {
  it('calls the handlers with the item id', async () => {
    const { user, onToggle, onToggleImportant, onDelete } = setup()
    await user.click(screen.getByRole('checkbox'))
    await user.click(screen.getByRole('button', { name: '改為重要' }))
    await user.click(screen.getByRole('button', { name: '刪除' }))
    expect(onToggle).toHaveBeenCalledWith('t1')
    expect(onToggleImportant).toHaveBeenCalledWith('t1')
    expect(onDelete).toHaveBeenCalledWith('t1')
  })

  it('shows done items as checked and important items with the move-back label', () => {
    setup({ done: true, important: true })
    expect(screen.getByRole('checkbox', { name: '標記「洗衣服」為未完成' })).toBeChecked()
    expect(screen.getByRole('button', { name: '改為一般' })).toBeInTheDocument()
  })

  it('edits with the button and saves with Enter, then returns focus', async () => {
    const { user, onRename } = setup()
    await user.click(screen.getByRole('button', { name: '編輯' }))
    const field = screen.getByRole('textbox', { name: '編輯「洗衣服」' })
    expect(field).toHaveFocus()
    await user.clear(field)
    await user.type(field, '晾衣服{Enter}')
    expect(onRename).toHaveBeenCalledWith('t1', '晾衣服')
    expect(screen.queryByRole('textbox')).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: '編輯' })).toHaveFocus()
  })

  it('starts editing on double-click and cancels with Escape', async () => {
    const { user, onRename } = setup()
    await user.dblClick(screen.getByText('洗衣服'))
    await user.type(screen.getByRole('textbox'), '改掉')
    await user.keyboard('{Escape}')
    expect(onRename).not.toHaveBeenCalled()
    expect(screen.getByText('洗衣服')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: '編輯' })).toHaveFocus()
  })

  it('cancels with the cancel button', async () => {
    const { user, onRename } = setup()
    await user.click(screen.getByRole('button', { name: '編輯' }))
    await user.click(screen.getByRole('button', { name: '取消' }))
    expect(onRename).not.toHaveBeenCalled()
  })
})
