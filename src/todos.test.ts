import { describe, expect, it } from 'vitest'
import {
  FILTERS,
  STORAGE_KEY,
  addTodo,
  clearDone,
  createId,
  deleteTodo,
  loadTodos,
  parseSaved,
  renameTodo,
  saveTodos,
  toggleImportant,
  toggleTodo,
  type Todo,
  type TodoStorage,
} from './todos'

const memoryStorage = (): TodoStorage & { data: Record<string, string> } => {
  const data: Record<string, string> = {}
  return {
    data,
    getItem: (key) => (key in data ? data[key]! : null),
    setItem: (key, value) => {
      data[key] = String(value)
    },
  }
}

const twoItems = (): [Todo[], Todo, Todo] => {
  const list = addTodo(addTodo([], 'a', false), 'b', false)
  return [list, list[0]!, list[1]!]
}

describe('addTodo', () => {
  it('trims text and ignores blank input', () => {
    const list = addTodo([], '  buy milk ', true)
    expect(list).toHaveLength(1)
    expect(list[0]).toMatchObject({ text: 'buy milk', important: true, done: false })
    expect(addTodo(list, '   ', false)).toBe(list)
  })

  it('does not change the original list', () => {
    const list: Todo[] = []
    addTodo(list, 'x', false)
    expect(list).toEqual([])
  })
})

describe('item changes', () => {
  it('toggle, rename, move and delete work on the right item', () => {
    const [initial, a, b] = twoItems()
    let list = toggleTodo(initial, a.id)
    expect(list.map((t) => t.done)).toEqual([true, false])
    list = renameTodo(list, b.id, ' bb ')
    expect(list[1]!.text).toBe('bb')
    list = toggleImportant(list, b.id)
    expect(list[1]!.important).toBe(true)
    expect(deleteTodo(list, a.id).map((t) => t.id)).toEqual([b.id])
    expect(clearDone(list).map((t) => t.id)).toEqual([b.id])
  })

  it('keeps the old text when an edit is blank', () => {
    const [list, a] = twoItems()
    expect(renameTodo(list, a.id, '   ')).toBe(list)
  })

  it('leaves the list alone for an unknown id', () => {
    const [list] = twoItems()
    expect(toggleTodo(list, 'missing')).toEqual(list)
    expect(deleteTodo(list, 'missing')).toEqual(list)
  })
})

describe('FILTERS', () => {
  it('split done and active items', () => {
    const [list, a] = twoItems()
    const marked = toggleTodo(list, a.id)
    expect(marked.filter(FILTERS.active.test)).toHaveLength(1)
    expect(marked.filter(FILTERS.done.test)).toHaveLength(1)
    expect(marked.filter(FILTERS.all.test)).toHaveLength(2)
  })
})

describe('createId', () => {
  it('makes unique ids', () => {
    const ids = new Set(Array.from({ length: 200 }, createId))
    expect(ids.size).toBe(200)
  })
})

describe('saveTodos and loadTodos', () => {
  it('round-trip a list', () => {
    const storage = memoryStorage()
    const list = addTodo([], 'keep me', true)
    saveTodos(list, storage)
    expect(storage.data[STORAGE_KEY]).toBeDefined()
    expect(loadTodos(storage)).toEqual(list)
  })

  it('survive bad data', () => {
    expect(parseSaved(null)).toEqual([])
    expect(parseSaved('not json')).toEqual([])
    expect(parseSaved('{"a":1}')).toEqual([])
    const loaded = parseSaved(JSON.stringify([{ text: 'x' }, null, { text: '' }, 5, 'y']))
    expect(loaded).toHaveLength(1)
    expect(loaded[0]).toMatchObject({ text: 'x', important: false, done: false })
    expect(loaded[0]!.id).toEqual(expect.any(String))
  })

  it('replace duplicate ids so React keys stay unique', () => {
    const loaded = parseSaved(
      JSON.stringify([
        { id: 'same', text: 'one' },
        { id: 'same', text: 'two' },
      ]),
    )
    expect(loaded[0]!.id).toBe('same')
    expect(loaded[1]!.id).not.toBe('same')
  })

  it('keep working when storage throws or is missing', () => {
    const broken: TodoStorage = {
      getItem: () => {
        throw new Error('denied')
      },
      setItem: () => {
        throw new Error('full')
      },
    }
    expect(loadTodos(broken)).toEqual([])
    expect(() => saveTodos([], broken)).not.toThrow()
    expect(loadTodos(undefined)).toEqual([])
  })
})
