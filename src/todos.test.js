import {
  FILTERS,
  STORAGE_KEY,
  addTodo,
  clearDone,
  deleteTodo,
  loadTodos,
  renameTodo,
  saveTodos,
  toggleImportant,
  toggleTodo,
} from './todos'

const memoryStorage = () => {
  const data = {}
  return {
    getItem: (key) => (key in data ? data[key] : null),
    setItem: (key, value) => {
      data[key] = String(value)
    },
  }
}

test('addTodo trims text and ignores blank input', () => {
  const list = addTodo([], '  buy milk ', true)
  expect(list).toHaveLength(1)
  expect(list[0]).toMatchObject({ text: 'buy milk', important: true, done: false })
  expect(addTodo(list, '   ', false)).toBe(list)
})

test('toggle, rename, move and delete work on the right item', () => {
  let list = addTodo(addTodo([], 'a', false), 'b', false)
  const [a, b] = list
  list = toggleTodo(list, a.id)
  expect(list[0].done).toBe(true)
  expect(list[1].done).toBe(false)
  list = renameTodo(list, b.id, ' bb ')
  expect(list[1].text).toBe('bb')
  expect(renameTodo(list, b.id, '  ')[1].text).toBe('bb')
  list = toggleImportant(list, b.id)
  expect(list[1].important).toBe(true)
  expect(deleteTodo(list, a.id).map((t) => t.id)).toEqual([b.id])
  expect(clearDone(list).map((t) => t.id)).toEqual([b.id])
})

test('filters split done and active items', () => {
  const list = addTodo(addTodo([], 'a', false), 'b', false)
  const marked = toggleTodo(list, list[0].id)
  expect(marked.filter(FILTERS.active.test)).toHaveLength(1)
  expect(marked.filter(FILTERS.done.test)).toHaveLength(1)
  expect(marked.filter(FILTERS.all.test)).toHaveLength(2)
})

test('saveTodos and loadTodos round-trip and survive bad data', () => {
  const storage = memoryStorage()
  const list = addTodo([], 'keep me', true)
  saveTodos(list, storage)
  expect(loadTodos(storage)).toEqual(list)

  storage.setItem(STORAGE_KEY, 'not json')
  expect(loadTodos(storage)).toEqual([])

  storage.setItem(STORAGE_KEY, JSON.stringify([{ text: 'x' }, null, { text: '' }, 5]))
  const loaded = loadTodos(storage)
  expect(loaded).toHaveLength(1)
  expect(loaded[0]).toMatchObject({ text: 'x', important: false, done: false })
})
