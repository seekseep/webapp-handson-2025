import { useEffect, useState } from 'react'
import { getTeams } from '../api'

function TeamSelect({ value, onChange }) {
  const [teams, setTeams] = useState([])
  const [error, setError] = useState(null)

  async function load() {
    try {
      const teams = await getTeams()
      setTeams(teams)
    } catch (error) {
      setError(error)
    }
  }

  useEffect(() => {
    load()
  }, [])

  return (
    <>
      <select name="teamId" value={value ?? ''} onChange={(event) => onChange(event.target.value)}>
        <option value="">所属なし</option>
        {teams.map((team) => (
          <option key={team.id} value={team.id}>{team.name}</option>
        ))}
      </select>
      {error && <span>組織を読み込めませんでした: {error.message}</span>}
    </>
  )
}

export default TeamSelect
