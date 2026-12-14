import { useState, type FormEvent } from 'react'
import TodoItem, { type TodoItemProps } from './components/TodoItem'
import useTodos from './hooks/useTodos'
import { FILTERS, FILTER_KEYS, type FilterKey, type Todo } from './todos'
import './App.css'

type Handlers = Omit<TodoItemProps, 'todo'>

interface TodoSectionProps {
  id: string
  title: string
  emptyText: string
  todos: Todo[]
  handlers: Handlers
}

function TodoSection({ id, title, emptyText, todos, handlers }: TodoSectionProps) {
  return (
    <section className="mb-4" aria-labelledby={id}>
      <h2 id={id} className="h5 section-title">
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
  const [todos, actions] = useTodos()
  const [inputText, setInputText] = useState('')
  const [filter, setFilter] = useState<FilterKey>('all')

  // Enter (or the first button) adds a normal item; the second button adds an important one.
  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const submitter = (event.nativeEvent as SubmitEvent).submitter as HTMLButtonElement | null
    if (!inputText.trim()) return
    actions.add(inputText, submitter?.value === 'important')
    setInputText('')
  }

  const handlers: Handlers = {
    onToggle: actions.toggle,
    onToggleImportant: actions.toggleImportant,
    onRename: actions.rename,
    onDelete: actions.remove,
  }

  const visible = todos.filter(FILTERS[filter].test)
  const remaining = todos.filter((todo) => !todo.done).length
  const doneCount = todos.length - remaining
  const emptyText = filter === 'all' ? '目前沒有項目' : `沒有${FILTERS[filter].label}的項目`
  const canAdd = inputText.trim() !== ''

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
          maxLength={500}
          placeholder="輸入待辦事項，按 Enter 加入一般事項"
          onChange={(event) => setInputText(event.target.value)}
          autoComplete="off"
        />
        <div className="d-flex flex-wrap gap-2">
          <button type="submit" value="normal" className="btn btn-primary" disabled={!canAdd}>
            加入「一般事項」
          </button>
          <button type="submit" value="important" className="btn btn-danger" disabled={!canAdd}>
            加入「重要事項」
          </button>
        </div>
      </form>

      <div className="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-3">
        <div className="btn-group" role="group" aria-label="篩選">
          {FILTER_KEYS.map((key) => (
            <button
              key={key}
              type="button"
              className={`btn btn-sm ${filter === key ? 'btn-light' : 'btn-outline-light'}`}
              aria-pressed={filter === key}
              onClick={() => setFilter(key)}
            >
              {FILTERS[key].label}
            </button>
          ))}
        </div>
        <p className="small summary mb-0" aria-live="polite">
          剩餘 {remaining} 項未完成
          {doneCount > 0 && (
            <button
              type="button"
              className="btn btn-link btn-sm clear-done"
              onClick={actions.clearDone}
            >
              清除已完成（{doneCount}）
            </button>
          )}
        </p>
      </div>

      <TodoSection
        id="important-heading"
        title="重要事項"
        emptyText={emptyText}
        todos={visible.filter((todo) => todo.important)}
        handlers={handlers}
      />
      <TodoSection
        id="normal-heading"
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
