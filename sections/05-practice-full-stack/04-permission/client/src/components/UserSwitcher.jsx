import { useEffect, useState } from 'react'
import { getUsers } from '../api'
import { getCurrentUser, setCurrentUser } from '../currentUser'

const ROLE_LABELS = {
  admin: '管理者',
  member: '一般',
}

function UserSwitcher() {
  const [users, setUsers] = useState([])
  const [error, setError] = useState(null)
  const currentUser = getCurrentUser()

  async function load() {
    try {
      const users = await getUsers()
      setUsers(users)
    } catch (error) {
      setError(error)
    }
  }

  useEffect(() => {
    load()
  }, [])

  function handleChange(event) {
    const user = users.find((user) => String(user.id) === event.target.value)
    setCurrentUser(user ?? null)
    // 選んだ利用者で、画面のデータを読み込み直す
    window.location.reload()
  }

  return (
    <label>
      操作する人:
      <select value={currentUser ? String(currentUser.id) : ''} onChange={handleChange}>
        <option value="">選んでください</option>
        {users.map((user) => (
          <option key={user.id} value={user.id}>
            {user.name}（{ROLE_LABELS[user.role]}）
          </option>
        ))}
      </select>
      {error && <span>利用者を読み込めませんでした: {error.message}</span>}
    </label>
  )
}

export default UserSwitcher
