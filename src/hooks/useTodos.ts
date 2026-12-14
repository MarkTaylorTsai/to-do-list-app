import { useCallback, useEffect, useState } from 'react'
import {
  STORAGE_KEY,
  addTodo,
  clearDone,
  deleteTodo,
  loadTodos,
  parseSaved,
  renameTodo,
  saveTodos,
  toggleImportant,
  toggleTodo,
  type Todo,
} from '../todos'

export interface TodoActions {
  add: (text: string, important: boolean) => void
  toggle: (id: string) => void
  toggleImportant: (id: string) => void
  rename: (id: string, text: string) => void
  remove: (id: string) => void
  clearDone: () => void
}

/**
 * The to-do list state, saved to localStorage on every change and kept in sync
 * when the list is changed in another tab.
 */
export default function useTodos(): [Todo[], TodoActions] {
  const [todos, setTodos] = useState<Todo[]>(() => loadTodos())

  useEffect(() => {
    saveTodos(todos)
  }, [todos])

  useEffect(() => {
    const onStorage = (event: StorageEvent) => {
      if (event.key === STORAGE_KEY) setTodos(parseSaved(event.newValue))
    }
    window.addEventListener('storage', onStorage)
    return () => window.removeEventListener('storage', onStorage)
  }, [])

  const add = useCallback(
    (text: string, important: boolean) => setTodos((prev) => addTodo(prev, text, important)),
    [],
  )
  const toggle = useCallback((id: string) => setTodos((prev) => toggleTodo(prev, id)), [])
  const toggleImp = useCallback((id: string) => setTodos((prev) => toggleImportant(prev, id)), [])
  const rename = useCallback(
    (id: string, text: string) => setTodos((prev) => renameTodo(prev, id, text)),
    [],
  )
  const remove = useCallback((id: string) => setTodos((prev) => deleteTodo(prev, id)), [])
  const clear = useCallback(() => setTodos(clearDone), [])

  return [todos, { add, toggle, toggleImportant: toggleImp, rename, remove, clearDone: clear }]
}
