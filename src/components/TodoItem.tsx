import React, { useEffect, useRef, useState } from 'react'

function TodoItem({ todo, onToggle, onToggleImportant, onRename, onDelete }) {
  const [isEditing, setIsEditing] = useState(false)
  const [draft, setDraft] = useState(todo.text)
  const editInput = useRef(null)

  useEffect(() => {
    if (isEditing) editInput.current?.focus()
  }, [isEditing])

  const startEditing = () => {
    setDraft(todo.text)
    setIsEditing(true)
  }

  const saveEdit = (e) => {
    e?.preventDefault()
    onRename(todo.id, draft)
    setIsEditing(false)
  }

  const cancelEdit = () => {
    setDraft(todo.text)
    setIsEditing(false)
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
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => e.key === 'Escape' && cancelEdit()}
            aria-label="編輯待辦事項"
          />
          <button type="submit" className="btn btn-sm btn-success">
            儲存
          </button>
          <button type="button" className="btn btn-sm btn-outline-secondary" onClick={cancelEdit}>
            取消
          </button>
        </form>
      ) : (
        <>
          <span className="todo-text flex-grow-1" onDoubleClick={startEditing}>
            {todo.text}
          </span>
          <div className="btn-group btn-group-sm flex-shrink-0" role="group" aria-label="操作">
            <button
              type="button"
              className="btn btn-outline-warning"
              onClick={() => onToggleImportant(todo.id)}
              title={todo.important ? '移到一般事項' : '移到重要事項'}
            >
              {todo.important ? '改為一般' : '改為重要'}
            </button>
            <button type="button" className="btn btn-outline-secondary" onClick={startEditing}>
              編輯
            </button>
            <button type="button" className="btn btn-outline-danger" onClick={() => onDelete(todo.id)}>
              刪除
            </button>
          </div>
        </>
      )}
    </li>
  )
}

export default TodoItem
