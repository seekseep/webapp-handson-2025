import { Link } from "react-router-dom"
import { getSales } from "../data"

function Top () {
  const sales = getSales()
  return (
    <div>
      <h1>トップ</h1>
      <ul>
        {sales.map(sale => (
          <li key={sale}>
            <Link to={`/sales/${sale}`}>{sale}</Link>
          </li>
        ))}
      </ul>
    </div>
  )
}

export default Top
