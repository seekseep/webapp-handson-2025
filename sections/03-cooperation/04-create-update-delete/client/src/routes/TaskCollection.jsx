import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { getTasks } from '../api'

function TaskCollection() {
  const [tasks, setTasks] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  async function load() {
    setLoading(true)
    setError(null)
    try {
      const tasks = await getTasks()
      setTasks(tasks)
    } catch (error) {
      setError(error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load()
  }, [])

  return (
    <div>
      <h1>タスク一覧</h1>
      <p>
        <Link to="/tasks/new">新規作成</Link>
      </p>
      {loading && <p>読み込み中...</p>}
      {error && <p>エラーが発生しました: {error.message}</p>}
      {!loading && !error && tasks.length < 1 && <p>タスクがありません</p>}
      <ul>
        {tasks.map((task) => (
          <li key={task.id}>
            {task.done ? '✅' : '⬜'} <Link to={`/tasks/${task.id}`}>{task.title}</Link>
          </li>
        ))}
      </ul>
    </div>
  )
}

export default TaskCollection
