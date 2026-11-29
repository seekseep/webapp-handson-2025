import { useParams, Link } from "react-router-dom"
import { getSaleProduct } from "../data"

function Product () {
  const { saleName, productId } = useParams()
  const product = getSaleProduct(saleName, productId)

  return (
    <div>
      <h1>商品ページ</h1>

      <h2>商品名: {product.name}</h2>
      <p>価格: {product.price}円</p>
      <p>商品説明: {product.description}</p>
      <button>購入する</button>

      <hr />
      <Link to={`/sales/${saleName}`}>セールページ</Link>
      <br />
      <Link to="/">トップに戻る</Link>
    </div>
  )
}

export default Product
