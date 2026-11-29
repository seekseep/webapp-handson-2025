import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { getTeams } from '../api'

function TeamCollection() {
  const [teams, setTeams] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  async function load() {
    setLoading(true)
    setError(null)
    try {
      const teams = await getTeams()
      setTeams(teams)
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
      <h1>組織一覧</h1>
      <p>
        <Link to="/teams/new">新規作成</Link>
      </p>
      {loading && <p>読み込み中...</p>}
      {error && <p>エラーが発生しました: {error.message}</p>}
      {!loading && !error && teams.length < 1 && <p>組織が登録されていません</p>}
      <ul>
        {teams.map((team) => (
          <li key={team.id}>
            <Link to={`/teams/${team.id}`}>{team.name}</Link>
          </li>
        ))}
      </ul>
    </div>
  )
}

export default TeamCollection
