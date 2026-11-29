import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getTeams } from "../storage";

function TeamCollection () {
  const [teams, setTeams] = useState([])
  const [error, setError] = useState(null)
  const [loading, setLoading] = useState(false)

  const load = async () => {
    setLoading(true)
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
      <h1>組織の一覧</h1>
      <p>
        <Link to="/new">新規作成</Link>
      </p>
      {loading && <p>ロード中...</p>}
      {error && <p>エラー: {error.message}</p>}
      <ul>
        {teams.map(team => (
          <li key={team.id}>
            <Link to={`/${team.id}`}>{team.name}</Link>
          </li>
        ))}
      </ul>
    </div>
  )
}

export default TeamCollection;
