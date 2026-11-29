import { BrowserRouter, Route, Routes } from 'react-router-dom'
import CustomerCollection from './routes/CustomerCollection'
import CustomerCreate from './routes/CustomerCreate'
import CustomerSingle from './routes/CustomerSingle'

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<CustomerCollection />} />
        <Route path="/customers/new" element={<CustomerCreate />} />
        <Route path="/customers/:customerId" element={<CustomerSingle />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App
