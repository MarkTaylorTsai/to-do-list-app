import { useEffect, useRef, useState, type FormEvent } from 'react'
import type { Todo } from '../todos'

export interface TodoItemProps {
  todo: Todo
  onToggle: (id: string) => void
  onToggleImportant: (id: string) => void
  onRename: (id: string, text: string) => void
  onDelete: (id: string) => void
}

function TodoItem({ todo, onToggle, onToggleImportant, onRename, onDelete }: TodoItemProps) {
  const [isEditing, setIsEditing] = useState(false)
  const [draft, setDraft] = useState(todo.text)
  const editInput = useRef<HTMLInputElement>(null)
  const editButton = useRef<HTMLButtonElement>(null)
  // Where focus goes when editing ends: back to the edit button, so keyboard
  // users do not lose their place.
  const returnFocus = useRef(false)

  useEffect(() => {
    if (isEditing) {
      editInput.current?.focus()
      editInput.current?.select()
    } else if (returnFocus.current) {
      returnFocus.current = false
      editButton.current?.focus()
    }
  }, [isEditing])

  const startEditing = () => {
    setDraft(todo.text)
    setIsEditing(true)
  }

  const stopEditing = () => {
    returnFocus.current = true
    setIsEditing(false)
  }

  const saveEdit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    onRename(todo.id, draft)
    stopEditing()
  }

  const checkboxId = `todo-${todo.id}`

  return (
    <li className={`list-group-item todo-item${todo.done ? ' is-done' : ''}`}>
      <input
        id={checkboxId}
        type="checkbox"
        className="form-check-input me-2 flex-shrink-0"
        checked={todo.done}
        onChange={() => onToggle(todo.id)}
        aria-label={`標記「${todo.text}」為${todo.done ? '未完成' : '已完成'}`}
      />

      {isEditing ? (
        <form className="d-flex flex-grow-1 gap-2" onSubmit={saveEdit}>
          <input
            ref={editInput}
            className="form-control form-control-sm"
            value={draft}
            maxLength={500}
            onChange={(event) => setDraft(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === 'Escape') stopEditing()
            }}
            aria-label={`編輯「${todo.text}」`}
          />
          <button type="submit" className="btn btn-sm btn-success">
            儲存
          </button>
          <button type="button" className="btn btn-sm btn-outline-secondary" onClick={stopEditing}>
            取消
          </button>
        </form>
      ) : (
        <>
          {/* Double-click is a mouse shortcut; the 編輯 button does the same for keyboards. */}
          <span className="todo-text flex-grow-1" onDoubleClick={startEditing}>
            {todo.text}
          </span>
          <div
            className="btn-group btn-group-sm flex-shrink-0"
            role="group"
            aria-label={`「${todo.text}」的操作`}
          >
            <button
              type="button"
              className="btn btn-outline-dark"
              onClick={() => onToggleImportant(todo.id)}
              title={todo.important ? '移到一般事項' : '移到重要事項'}
            >
              {todo.important ? '改為一般' : '改為重要'}
            </button>
            <button
              ref={editButton}
              type="button"
              className="btn btn-outline-secondary"
              onClick={startEditing}
            >
              編輯
            </button>
            <button
              type="button"
              className="btn btn-outline-danger"
              onClick={() => onDelete(todo.id)}
            >
              刪除
            </button>
          </div>
        </>
      )}
    </li>
  )
}

export default TodoItem
