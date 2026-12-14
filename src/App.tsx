import React, { useEffect, useState } from 'react'
import TodoItem from './components/TodoItem'
import {
  FILTERS,
  addTodo,
  clearDone,
  deleteTodo,
  loadTodos,
  renameTodo,
  saveTodos,
  toggleImportant,
  toggleTodo,
} from './todos'
import './App.css'

function TodoSection({ title, emptyText, todos, handlers }) {
  return (
    <section className="mb-4" aria-label={title}>
      <h2 className="h5 section-title">
        {title} <span className="badge bg-secondary">{todos.length}</span>
      </h2>
      {todos.length === 0 ? (
        <p className="text-muted small mb-0">{emptyText}</p>
      ) : (
        <ul className="list-group">
          {todos.map((todo) => (
            <TodoItem key={todo.id} todo={todo} {...handlers} />
          ))}
        </ul>
      )}
    </section>
  )
}

function App() {
  const [todos, setTodos] = useState(() => loadTodos())
  const [inputText, setInputText] = useState('')
  const [filter, setFilter] = useState('all')

  useEffect(() => {
    saveTodos(todos)
  }, [todos])

  // Enter (or the first button) adds a normal item; the second button adds an important one.
  const handleSubmit = (e) => {
    e.preventDefault()
    const important = e.nativeEvent?.submitter?.value === 'important'
    if (!inputText.trim()) return
    setTodos((prev) => addTodo(prev, inputText, important))
    setInputText('')
  }

  const handlers = {
    onToggle: (id) => setTodos((prev) => toggleTodo(prev, id)),
    onToggleImportant: (id) => setTodos((prev) => toggleImportant(prev, id)),
    onRename: (id, text) => setTodos((prev) => renameTodo(prev, id, text)),
    onDelete: (id) => setTodos((prev) => deleteTodo(prev, id)),
  }

  const visible = todos.filter(FILTERS[filter].test)
  const remaining = todos.filter((todo) => !todo.done).length
  const doneCount = todos.length - remaining
  const emptyText = filter === 'all' ? '目前沒有項目' : `沒有${FILTERS[filter].label}的項目`

  return (
    <main className="container todo-app py-4">
      <h1 className="mb-4">待辦清單</h1>

      <form className="card card-body mb-4" onSubmit={handleSubmit}>
        <label htmlFor="new-todo" className="form-label">
          新增待辦事項
        </label>
        <input
          id="new-todo"
          className="form-control mb-3"
          value={inputText}
          placeholder="輸入待辦事項，按 Enter 加入一般事項"
          onChange={(e) => setInputText(e.target.value)}
          autoComplete="off"
        />
        <div className="d-flex flex-wrap gap-2">
          <button type="submit" value="normal" className="btn btn-primary" disabled={!inputText.trim()}>
            加入「一般事項」
          </button>
          <button type="submit" value="important" className="btn btn-danger" disabled={!inputText.trim()}>
            加入「重要事項」
          </button>
        </div>
      </form>

      <div className="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-3">
        <div className="btn-group" role="group" aria-label="篩選">
          {Object.entries(FILTERS).map(([key, { label }]) => (
            <button
              key={key}
              type="button"
              className={`btn btn-sm ${filter === key ? 'btn-light' : 'btn-outline-light'}`}
              aria-pressed={filter === key}
              onClick={() => setFilter(key)}
            >
              {label}
            </button>
          ))}
        </div>
        <span className="small summary">
          剩餘 {remaining} 項未完成
          {doneCount > 0 && (
            <button type="button" className="btn btn-link btn-sm clear-done" onClick={() => setTodos(clearDone)}>
              清除已完成（{doneCount}）
            </button>
          )}
        </span>
      </div>

      <TodoSection
        title="重要事項"
        emptyText={emptyText}
        todos={visible.filter((todo) => todo.important)}
        handlers={handlers}
      />
      <TodoSection
        title="一般事項"
        emptyText={emptyText}
        todos={visible.filter((todo) => !todo.important)}
        handlers={handlers}
      />

      <p className="small hint">提示：雙擊項目文字可直接編輯。清單會自動儲存在這個瀏覽器中。</p>
    </main>
  )
}

export default App
