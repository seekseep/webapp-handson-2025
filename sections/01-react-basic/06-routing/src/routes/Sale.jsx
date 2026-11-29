import { useParams, Link } from "react-router-dom"
import { getSaleProducts } from "../data"

function Sale () {
  const { saleName } = useParams()
  const products = getSaleProducts(saleName)
  return (
    <div>
      <h1>セール: {saleName}</h1>
      <ul>
        {products.map(product => (
          <li key={product.id}>
            <Link to={`/sales/${saleName}/products/${product.id}`}>{product.name}</Link>
          </li>
        ))}
      </ul>
      <hr />
      <Link to="/">トップに戻る</Link>
    </div>
  )
}

export default Sale
