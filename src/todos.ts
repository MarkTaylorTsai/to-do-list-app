// Pure helpers for the to-do list. Kept free of React so they are easy to test.

export const STORAGE_KEY = 'todolist:items'

export const FILTERS = {
  all: { label: '全部', test: () => true },
  active: { label: '未完成', test: (todo) => !todo.done },
  done: { label: '已完成', test: (todo) => todo.done },
}

export const createId = () => `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`

export const addTodo = (todos, text, important) => {
  const trimmed = text.trim()
  if (!trimmed) return todos
  return [...todos, { id: createId(), text: trimmed, important: Boolean(important), done: false }]
}

export const updateTodo = (todos, id, changes) =>
  todos.map((todo) => (todo.id === id ? { ...todo, ...changes } : todo))

export const renameTodo = (todos, id, text) => {
  const trimmed = text.trim()
  // An empty edit keeps the old text instead of leaving a blank item.
  return trimmed ? updateTodo(todos, id, { text: trimmed }) : todos
}

export const toggleTodo = (todos, id) =>
  todos.map((todo) => (todo.id === id ? { ...todo, done: !todo.done } : todo))

export const toggleImportant = (todos, id) =>
  todos.map((todo) => (todo.id === id ? { ...todo, important: !todo.important } : todo))

export const deleteTodo = (todos, id) => todos.filter((todo) => todo.id !== id)

export const clearDone = (todos) => todos.filter((todo) => !todo.done)

// Reads saved items and drops anything that does not look like a to-do.
export const loadTodos = (storage = window.localStorage) => {
  try {
    const saved = JSON.parse(storage.getItem(STORAGE_KEY))
    if (!Array.isArray(saved)) return []
    return saved
      .filter((todo) => todo && typeof todo.text === 'string' && todo.text.trim())
      .map((todo) => ({
        id: typeof todo.id === 'string' ? todo.id : createId(),
        text: todo.text,
        important: Boolean(todo.important),
        done: Boolean(todo.done),
      }))
  } catch {
    return []
  }
}

export const saveTodos = (todos, storage = window.localStorage) => {
  try {
    storage.setItem(STORAGE_KEY, JSON.stringify(todos))
  } catch {
    // Storage may be full or disabled; the list still works for this session.
  }
}
