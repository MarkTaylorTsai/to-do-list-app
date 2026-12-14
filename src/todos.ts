// Pure helpers for the to-do list. Kept free of React so they are easy to test.

export interface Todo {
  id: string
  text: string
  important: boolean
  done: boolean
}

export type FilterKey = 'all' | 'active' | 'done'

/** Minimal storage interface, so tests can pass an in-memory store. */
export type TodoStorage = Pick<Storage, 'getItem' | 'setItem'>

export const STORAGE_KEY = 'todolist:items'

export const FILTERS: Record<FilterKey, { label: string; test: (todo: Todo) => boolean }> = {
  all: { label: '全部', test: () => true },
  active: { label: '未完成', test: (todo) => !todo.done },
  done: { label: '已完成', test: (todo) => todo.done },
}

export const FILTER_KEYS = Object.keys(FILTERS) as FilterKey[]

export const createId = (): string =>
  typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
    ? crypto.randomUUID()
    : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`

export const addTodo = (todos: Todo[], text: string, important: boolean): Todo[] => {
  const trimmed = text.trim()
  if (!trimmed) return todos
  return [...todos, { id: createId(), text: trimmed, important, done: false }]
}

export const updateTodo = (todos: Todo[], id: string, changes: Partial<Omit<Todo, 'id'>>): Todo[] =>
  todos.map((todo) => (todo.id === id ? { ...todo, ...changes } : todo))

export const renameTodo = (todos: Todo[], id: string, text: string): Todo[] => {
  const trimmed = text.trim()
  // An empty edit keeps the old text instead of leaving a blank item.
  return trimmed ? updateTodo(todos, id, { text: trimmed }) : todos
}

export const toggleTodo = (todos: Todo[], id: string): Todo[] =>
  todos.map((todo) => (todo.id === id ? { ...todo, done: !todo.done } : todo))

export const toggleImportant = (todos: Todo[], id: string): Todo[] =>
  todos.map((todo) => (todo.id === id ? { ...todo, important: !todo.important } : todo))

export const deleteTodo = (todos: Todo[], id: string): Todo[] =>
  todos.filter((todo) => todo.id !== id)

export const clearDone = (todos: Todo[]): Todo[] => todos.filter((todo) => !todo.done)

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null

/** Turns parsed JSON into a clean list, dropping anything that is not a to-do. */
export const parseTodos = (data: unknown): Todo[] => {
  if (!Array.isArray(data)) return []
  const seen = new Set<string>()
  return data.filter(isRecord).flatMap((item) => {
    if (typeof item.text !== 'string' || !item.text.trim()) return []
    // Duplicate or missing ids would break React keys and edits, so replace them.
    let id = typeof item.id === 'string' && item.id ? item.id : createId()
    if (seen.has(id)) id = createId()
    seen.add(id)
    return [{ id, text: item.text, important: Boolean(item.important), done: Boolean(item.done) }]
  })
}

/** Parses a saved JSON string; invalid JSON gives an empty list. */
export const parseSaved = (raw: string | null): Todo[] => {
  if (raw === null) return []
  try {
    return parseTodos(JSON.parse(raw))
  } catch {
    return []
  }
}

const defaultStorage = (): TodoStorage | undefined => {
  try {
    return window.localStorage
  } catch {
    // Some browsers throw when storage is disabled.
    return undefined
  }
}

/** Reads saved items and drops anything that does not look like a to-do. */
export const loadTodos = (storage: TodoStorage | undefined = defaultStorage()): Todo[] => {
  try {
    return parseSaved(storage?.getItem(STORAGE_KEY) ?? null)
  } catch {
    return []
  }
}

export const saveTodos = (
  todos: Todo[],
  storage: TodoStorage | undefined = defaultStorage(),
): void => {
  try {
    storage?.setItem(STORAGE_KEY, JSON.stringify(todos))
  } catch {
    // Storage may be full or disabled; the list still works for this session.
  }
}
