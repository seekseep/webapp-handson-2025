import { useState } from 'react'
import { Link } from 'react-router-dom'
import { createCustomer } from '../storage'

function CustomerCreate () {
  const [values, setValues] = useState({
    name: '',
    email: '',
    tel: '',
    address: '',
  })

  const handleSubmit = async (event) => {
    event.preventDefault()
    await createCustomer(values)
    setValues({
      name: '',
      email: '',
      tel: '',
      address: '',
    })
    alert('作成しました')
  }

  return (
    <div>
      <h1>顧客作成</h1>
      <form onSubmit={handleSubmit}>
        <div>
          <label>
            名前:
            <input
              type="text" name="name" value={values.name}
              onChange={event => setValues({
                ...values,
                name: event.target.value,
              })} />
          </label>
        </div>
        <div>
          <label>
            メールアドレス:
            <input
              type="email" name="email" value={values.email}
              onChange={event => setValues({
                ...values,
                email: event.target.value,
              })} />
          </label>
        </div>
        <div>
          <label>
            電話番号:
            <input
              type="tel" name="tel" value={values.tel}
              onChange={event => setValues({
                ...values,
                tel: event.target.value,
              })} />
          </label>
        </div>
        <div>
          <label>
            住所:
            <textarea
              name="address" value={values.address}
              onChange={event => setValues({
                ...values,
                address: event.target.value,
              })} />
          </label>
        </div>
        <button type="submit">作成</button>
      </form>
      <hr />
      <Link to="/">顧客一覧に戻る</Link>
    </div>
  )
}

export default CustomerCreate
