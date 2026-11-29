import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { createTask } from '../api'

function TaskCreate() {
  const navigate = useNavigate()
  const [values, setValues] = useState({
    title: '',
    description: '',
  })
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState(null)

  async function handleSubmit(event) {
    event.preventDefault()
    setSaving(true)
    setError(null)
    try {
      const task = await createTask(values)
      navigate(`/tasks/${task.id}`)
    } catch (error) {
      setError(error)
    } finally {
      setSaving(false)
    }
  }

  return (
    <div>
      <h1>タスク作成</h1>
      {error && <p>エラーが発生しました: {error.message}</p>}
      <form onSubmit={handleSubmit}>
        <div>
          <label>
            タイトル:
            <input
              type="text" name="title" value={values.title}
              onChange={(event) => setValues({ ...values, title: event.target.value })} />
          </label>
        </div>
        <div>
          <label>
            メモ:
            <textarea
              name="description" value={values.description}
              onChange={(event) => setValues({ ...values, description: event.target.value })} />
          </label>
        </div>
        <button type="submit" disabled={saving}>作成</button>
      </form>
      <hr />
      <Link to="/">タスク一覧に戻る</Link>
    </div>
  )
}

export default TaskCreate
