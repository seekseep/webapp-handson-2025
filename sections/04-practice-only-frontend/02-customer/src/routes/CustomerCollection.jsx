import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { getCustomers } from '../storage'

function CustomerCollection () {
  const [customers, setCustomers] = useState([])
  const [error, setError] = useState(null)
  const [loading, setLoading] = useState(false)

  async function load () {
    setLoading(true)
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
        <Link to="/new">新規作成</Link>
      </p>
      {loading && <p>読み込み中...</p>}
      {error && <p>エラーが発生しました: {error.message}</p>}
      {customers.length < 1 && <p>顧客が作成されていません</p>}
      <ul>
        {customers.map((customer) => (
          <li key={customer.id}>
            <Link to={`/${customer.id}`}>
              {customer.name}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  )
}

export default CustomerCollection
