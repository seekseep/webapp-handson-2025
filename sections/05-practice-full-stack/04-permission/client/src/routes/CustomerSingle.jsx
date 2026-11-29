import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { deleteCustomer, getCustomer, updateCustomer } from '../api'
import CustomerNotes from '../components/CustomerNotes'
import TeamSelect from '../components/TeamSelect'
import { getCurrentUser, isAdmin } from '../currentUser'

function CustomerSingle() {
  const params = useParams()
  const navigate = useNavigate()
  const user = getCurrentUser()
  const [customer, setCustomer] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  async function load(id) {
    setLoading(true)
    setError(null)
    try {
      const customer = await getCustomer(id)
      setCustomer(customer)
    } catch (error) {
      setError(error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load(params.customerId)
  }, [params.customerId])

  async function handleSubmit(event) {
    event.preventDefault()
    setLoading(true)
    setError(null)
    try {
      const updated = await updateCustomer(customer)
      setCustomer(updated)
      alert('保存しました')
    } catch (error) {
      setError(error)
    } finally {
      setLoading(false)
    }
  }

  async function handleDelete() {
    if (!confirm('削除しますか？')) return
    setLoading(true)
    setError(null)
    try {
      await deleteCustomer(customer.id)
      navigate('/')
    } catch (error) {
      setError(error)
      setLoading(false)
    }
  }

  return (
    <div>
      <h1>顧客詳細</h1>
      {loading && <p>読み込み中...</p>}
      {error && <p>エラーが発生しました: {error.message}</p>}
      {customer && (
        <form onSubmit={handleSubmit}>
          <p>ID: {customer.id}</p>
          <div>
            <label>
              名前:
              <input
                type="text" name="name" value={customer.name}
                onChange={(event) => setCustomer({ ...customer, name: event.target.value })} />
            </label>
          </div>
          <div>
            <label>
              メールアドレス:
              <input
                type="email" name="email" value={customer.email}
                onChange={(event) => setCustomer({ ...customer, email: event.target.value })} />
            </label>
          </div>
          <div>
            <label>
              電話番号:
              <input
                type="tel" name="tel" value={customer.tel}
                onChange={(event) => setCustomer({ ...customer, tel: event.target.value })} />
            </label>
          </div>
          <div>
            <label>
              住所:
              <textarea
                name="address" value={customer.address}
                onChange={(event) => setCustomer({ ...customer, address: event.target.value })} />
            </label>
          </div>
          <div>
            <label>
              組織:
              <TeamSelect
                value={customer.teamId}
                onChange={(teamId) => setCustomer({ ...customer, teamId })} />
            </label>
          </div>
          <button type="submit" disabled={loading}>保存</button>
          {/* 削除のボタンは管理者にだけ見せる（守っているのは Web API の requireAdmin） */}
          {isAdmin(user) && (
            <button type="button" onClick={handleDelete} disabled={loading}>削除</button>
          )}
        </form>
      )}
      {customer && <CustomerNotes customerId={customer.id} />}
      <hr />
      <Link to="/">顧客一覧に戻る</Link>
    </div>
  )
}

export default CustomerSingle
