import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { createCustomer } from '../api'
import TeamSelect from '../components/TeamSelect'

function CustomerCreate() {
  const navigate = useNavigate()
  const [values, setValues] = useState({
    name: '',
    email: '',
    tel: '',
    address: '',
    teamId: '',
  })
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState(null)

  async function handleSubmit(event) {
    event.preventDefault()
    setSaving(true)
    setError(null)
    try {
      const customer = await createCustomer(values)
      navigate(`/customers/${customer.id}`)
    } catch (error) {
      setError(error)
    } finally {
      setSaving(false)
    }
  }

  return (
    <div>
      <h1>顧客作成</h1>
      {error && <p>エラーが発生しました: {error.message}</p>}
      <form onSubmit={handleSubmit}>
        <div>
          <label>
            名前:
            <input
              type="text" name="name" value={values.name}
              onChange={(event) => setValues({ ...values, name: event.target.value })} />
          </label>
        </div>
        <div>
          <label>
            メールアドレス:
            <input
              type="email" name="email" value={values.email}
              onChange={(event) => setValues({ ...values, email: event.target.value })} />
          </label>
        </div>
        <div>
          <label>
            電話番号:
            <input
              type="tel" name="tel" value={values.tel}
              onChange={(event) => setValues({ ...values, tel: event.target.value })} />
          </label>
        </div>
        <div>
          <label>
            住所:
            <textarea
              name="address" value={values.address}
              onChange={(event) => setValues({ ...values, address: event.target.value })} />
          </label>
        </div>
        <div>
          <label>
            組織:
            <TeamSelect
              value={values.teamId}
              onChange={(teamId) => setValues({ ...values, teamId })} />
          </label>
        </div>
        <button type="submit" disabled={saving}>作成</button>
      </form>
      <hr />
      <Link to="/">顧客一覧に戻る</Link>
    </div>
  )
}

export default CustomerCreate
