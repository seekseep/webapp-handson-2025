import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { getTask } from '../api'

function TaskSingle() {
  const params = useParams()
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

  return (
    <div>
      <h1>タスク詳細</h1>
      {loading && <p>読み込み中...</p>}
      {error && <p>エラーが発生しました: {error.message}</p>}
      {task && (
        <dl>
          <dt>ID</dt>
          <dd>{task.id}</dd>
          <dt>タイトル</dt>
          <dd>{task.title}</dd>
          <dt>メモ</dt>
          <dd>{task.description || '（なし）'}</dd>
          <dt>状態</dt>
          <dd>{task.done ? '完了' : '未完了'}</dd>
        </dl>
      )}
      <hr />
      <Link to="/">タスク一覧に戻る</Link>
    </div>
  )
}

export default TaskSingle
