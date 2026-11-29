import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { deleteTask, getTask, updateTask } from '../api'

function TaskSingle() {
  const params = useParams()
  const navigate = useNavigate()
  const [task, setTask] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  async function load(id) {
    setLoading(true)
    setError(null)
    try {
      const task = await getTask(id)
      setTask(task)
    } catch (error) {
      setError(error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load(params.taskId)
  }, [params.taskId])

  async function handleSubmit(event) {
    event.preventDefault()
    setLoading(true)
    setError(null)
    try {
      const updated = await updateTask(task)
      setTask(updated)
      alert('保存しました')
    } catch (error) {
      setError(error)
    } finally {
      setLoading(false)
    }
  }

  async function handleDelete() {
    if (!confirm('削除しますか？')) return
    setLoading(true)
    setError(null)
    try {
      await deleteTask(task.id)
      navigate('/')
    } catch (error) {
      setError(error)
      setLoading(false)
    }
  }

  return (
    <div>
      <h1>タスク詳細</h1>
      {loading && <p>読み込み中...</p>}
      {error && <p>エラーが発生しました: {error.message}</p>}
      {task && (
        <form onSubmit={handleSubmit}>
          <p>ID: {task.id}</p>
          <div>
            <label>
              タイトル:
              <input
                type="text" name="title" value={task.title}
                onChange={(event) => setTask({ ...task, title: event.target.value })} />
            </label>
          </div>
          <div>
            <label>
              メモ:
              <textarea
                name="description" value={task.description}
                onChange={(event) => setTask({ ...task, description: event.target.value })} />
            </label>
          </div>
          <div>
            <label>
              <input
                type="checkbox" name="done" checked={task.done}
                onChange={(event) => setTask({ ...task, done: event.target.checked })} />
              完了
            </label>
          </div>
          <button type="submit" disabled={loading}>保存</button>
          <button type="button" onClick={handleDelete} disabled={loading}>削除</button>
        </form>
      )}
      <hr />
      <Link to="/">タスク一覧に戻る</Link>
    </div>
  )
}

export default TaskSingle
