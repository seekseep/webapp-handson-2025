import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { createTeam } from '../api'

function TeamCreate() {
  const navigate = useNavigate()
  const [values, setValues] = useState({
    name: '',
  })
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState(null)

  async function handleSubmit(event) {
    event.preventDefault()
    setSaving(true)
    setError(null)
    try {
      const team = await createTeam(values)
      navigate(`/teams/${team.id}`)
    } catch (error) {
      setError(error)
    } finally {
      setSaving(false)
    }
  }

  return (
    <div>
      <h1>組織作成</h1>
      {error && <p>エラーが発生しました: {error.message}</p>}
      <form onSubmit={handleSubmit}>
        <div>
          <label>
            名前:
            <input
              type="text" name="name" value={values.name}
              onChange={(event) => setValues({ ...values, name: event.target.value })} />
          </label>
        </div>
        <button type="submit" disabled={saving}>作成</button>
      </form>
      <hr />
      <Link to="/teams">組織一覧に戻る</Link>
    </div>
  )
}

export default TeamCreate
