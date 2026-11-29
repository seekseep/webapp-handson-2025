import { useEffect, useState } from 'react'
import { createNote, deleteNote, getNotes } from '../api'
import { getCurrentUser, isAdmin } from '../currentUser'

function CustomerNotes({ customerId }) {
  const [notes, setNotes] = useState([])
  const [body, setBody] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const user = getCurrentUser()

  // Web API の notes.delete と同じ条件。画面ではボタンを出すかどうかに使う
  function canDelete(note) {
    return isAdmin(user) || note.userId === user?.id
  }

  async function load(customerId) {
    setLoading(true)
    setError(null)
    try {
      const notes = await getNotes(customerId)
      setNotes(notes)
    } catch (error) {
      setError(error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load(customerId)
  }, [customerId])

  async function handleSubmit(event) {
    event.preventDefault()
    setLoading(true)
    setError(null)
    try {
      await createNote(customerId, { body })
      setBody('')
      // 作成したノートを含めて、Web API から一覧を読み込み直す
      await load(customerId)
    } catch (error) {
      setError(error)
      setLoading(false)
    }
  }

  async function handleDelete(id) {
    if (!confirm('ノートを削除しますか？')) return
    setLoading(true)
    setError(null)
    try {
      await deleteNote(id)
      await load(customerId)
    } catch (error) {
      setError(error)
      setLoading(false)
    }
  }

  return (
    <section>
      <h2>ノート</h2>
      <form onSubmit={handleSubmit}>
        <div>
          <textarea
            name="body" value={body}
            onChange={(event) => setBody(event.target.value)} />
        </div>
        <button type="submit" disabled={loading}>ノートを追加</button>
      </form>
      {loading && <p>読み込み中...</p>}
      {error && <p>エラーが発生しました: {error.message}</p>}
      {!loading && !error && notes.length < 1 && <p>ノートはまだありません</p>}
      <ul>
        {notes.map((note) => (
          <li key={note.id}>
            <p>{note.body}</p>
            <p>
              <small>{note.user.name}・{new Date(note.createdAt).toLocaleString()}</small>
              {' '}
              {canDelete(note) && (
                <button type="button" onClick={() => handleDelete(note.id)} disabled={loading}>削除</button>
              )}
            </p>
          </li>
        ))}
      </ul>
    </section>
  )
}

export default CustomerNotes
