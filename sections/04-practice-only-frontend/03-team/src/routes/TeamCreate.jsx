import { useState } from "react";
import { Link } from "react-router-dom";
import { createTeam } from "../storage";

function TeamCreate () {
  const [values, setValues] = useState({
    name: ''
  })
  const [error, setError] = useState(null)
  const [loading, setLoading] = useState(false)

  const handleChange = async (event) => {
    event.preventDefault()
    setLoading(true)
    try {
      await createTeam(values)
      setValues({
        name: ''
      })
      setLoading(false)
    } catch (error) {
      setError(error)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div>
      <h1>組織の作成</h1>
      {loading && <p>ロード中...</p>}
      {error && <p>エラー: {error.message}</p>}
      <form onSubmit={handleChange}>
        <div>
          <label>名前</label>
          <input
            type="text"
            name="name"
            value={values.name}
            onChange={e => setValues({ ...values, name: e.target.value })} />
        </div>
        <button type="submit">作成</button>
      </form>
      <hr />
      <Link to="/">組織一覧に戻る</Link>
    </div>
  )
}

export default TeamCreate;
