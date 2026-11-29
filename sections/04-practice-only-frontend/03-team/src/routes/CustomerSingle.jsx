import { useState, useEffect } from 'react'
import { Link, useNavigate, useParams } from "react-router-dom"
import { deleteCustomer, getCustomer, updateCustomer } from "../storage"

function CustomerSingle () {
  const params = useParams()
  const navigate = useNavigate()

  const [customer, setCustomer] = useState(null)
  const [error, setError] = useState(null)
  const [loading, setLoading] = useState(false)

  async function load (id) {
    setLoading(true)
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

  const handleSubmit = async (event) => {
    event.preventDefault()
    setLoading(true)
    try {
      await updateCustomer(customer)
      alert("変更しました")
    } catch (error) {
      setError(error)
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async () => {
    await deleteCustomer(params.customerId)
    alert("削除しました")
    navigate("/")
  }

  return (
    <div>
      <h1>顧客詳細</h1>
      {error && <p>エラーが発生しました: {error.message}</p>}
      {loading && <p>読み込み中...</p>}
      {customer && (
        <form onSubmit={handleSubmit}>
          <div>
            <label>
              名前:
              <input
                type="text" name="name" value={customer.name}
                onChange={event => setCustomer({ ...customer, name: event.target.value })} />
            </label>
          </div>
          <div>
            <label>
              メールアドレス:
              <input
                type="email" name="email" value={customer.email}
                onChange={event => setCustomer({ ...customer, email: event.target.value })} />
            </label>
          </div>
          <div>
            <label>
              電話番号:
              <input
                type="tel" name="tel" value={customer.tel}
                onChange={event => setCustomer({ ...customer, tel: event.target.value })} />
            </label>
          </div>
          <div>
            <label>
              住所:
              <textarea name="address" value={customer.address}
                onChange={event => setCustomer({ ...customer, address: event.target.value })} />
            </label>
          </div>
          <button type="submit">変更</button>
          <button type="button" onClick={handleDelete}>削除</button>
        </form>
      )}
      <hr />
      <Link to={`/${params.teamId}/customers`}>顧客一覧に戻る</Link>
    </div>
  )
}

export default CustomerSingle
