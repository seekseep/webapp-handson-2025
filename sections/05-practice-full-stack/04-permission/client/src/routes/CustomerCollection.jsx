import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { getCustomers } from '../api'

function CustomerCollection() {
  const [customers, setCustomers] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  async function load() {
    setLoading(true)
    setError(null)
    try {
      const customers = await getCustomers()
      setCustomers(customers)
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
      <h1>顧客一覧</h1>
      <p>
        <Link to="/customers/new">新規作成</Link>
      </p>
      {loading && <p>読み込み中...</p>}
      {error && <p>エラーが発生しました: {error.message}</p>}
      {!loading && !error && customers.length < 1 && <p>顧客が登録されていません</p>}
      <ul>
        {customers.map((customer) => (
          <li key={customer.id}>
            <Link to={`/customers/${customer.id}`}>{customer.name}</Link>
            （{customer.team ? customer.team.name : '所属なし'}）
          </li>
        ))}
      </ul>
    </div>
  )
}

export default CustomerCollection
