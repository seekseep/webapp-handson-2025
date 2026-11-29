import { BrowserRouter, Route, Routes } from "react-router-dom"
import Top from "./routes/Top"
import Sale from "./routes/Sale"
import Product from "./routes/Product"

function App () {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Top />} />
        <Route path="/sales/:saleName" element={<Sale />} />
        <Route path="/sales/:saleName/products/:productId" element={<Product />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App
