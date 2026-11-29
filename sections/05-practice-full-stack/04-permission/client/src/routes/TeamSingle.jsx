import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { deleteTeam, getTeam, updateTeam } from '../api'
import { getCurrentUser, isAdmin } from '../currentUser'

function TeamSingle() {
  const params = useParams()
  const navigate = useNavigate()
  const user = getCurrentUser()
  const [team, setTeam] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  async function load(id) {
    setLoading(true)
    setError(null)
    try {
      const team = await getTeam(id)
      setTeam(team)
    } catch (error) {
      setError(error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load(params.teamId)
  }, [params.teamId])

  async function handleSubmit(event) {
    event.preventDefault()
    setLoading(true)
    setError(null)
    try {
      const updated = await updateTeam(team)
      // 更新の結果には所属する顧客が入っていないので、名前だけを置き換える
      setTeam({ ...team, name: updated.name })
      alert('保存しました')
    } catch (error) {
      setError(error)
    } finally {
      setLoading(false)
    }
  }

  async function handleDelete() {
    if (!confirm('削除しますか？（所属している顧客は「所属なし」になります）')) return
    setLoading(true)
    setError(null)
    try {
      await deleteTeam(team.id)
      navigate('/teams')
    } catch (error) {
      setError(error)
      setLoading(false)
    }
  }

  return (
    <div>
      <h1>組織詳細</h1>
      {loading && <p>読み込み中...</p>}
      {error && <p>エラーが発生しました: {error.message}</p>}
      {team && (
        <>
          <form onSubmit={handleSubmit}>
            <p>ID: {team.id}</p>
            <div>
              <label>
                名前:
                <input
                  type="text" name="name" value={team.name}
                  onChange={(event) => setTeam({ ...team, name: event.target.value })} />
              </label>
            </div>
            <button type="submit" disabled={loading}>保存</button>
            {isAdmin(user) && (
              <button type="button" onClick={handleDelete} disabled={loading}>削除</button>
            )}
          </form>
          <h2>所属している顧客</h2>
          {team.customers.length < 1 && <p>所属している顧客はいません</p>}
          <ul>
            {team.customers.map((customer) => (
              <li key={customer.id}>
                <Link to={`/customers/${customer.id}`}>{customer.name}</Link>
              </li>
            ))}
          </ul>
        </>
      )}
      <hr />
      <Link to="/teams">組織一覧に戻る</Link>
    </div>
  )
}

export default TeamSingle
