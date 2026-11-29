import { useState, useEffect } from 'react'
import { Link, useParams } from 'react-router-dom'
import { getCustomersByTeamId } from '../storage';

function CustomerCollection () {
  const params = useParams()
  const [customers, setCustomers] = useState([])
  const [error, setError] = useState(null)
  const [loading, setLoading] = useState(false)

  async function load (teamId) {
    setLoading(true);
    try {
      const customers = await getCustomersByTeamId(teamId);
      setCustomers(customers);
    } catch (error) {
      setError(error);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load(params.teamId)
  }, [params.teamId])

  return (
    <div>
      <h1>顧客一覧</h1>
      <p>
        <Link to={`/${params.teamId}/customers/new`}>新規作成</Link>
      </p>
      {loading && <p>読み込み中...</p>}
      {error && <p>エラーが発生しました: {error.message}</p>}
      {customers.length < 1 && <p>顧客が作成されていません</p>}
      <ul>
        {customers.map((customer) => (
          <li key={customer.id}>
            <Link to={`/${params.teamId}/customers/${customer.id}`}>{customer.name}</Link>
          </li>
        ))}
      </ul>
    </div>
  )
}

export default CustomerCollection
