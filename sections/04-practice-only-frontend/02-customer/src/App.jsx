import { BrowserRouter, Route, Routes } from 'react-router-dom'
import CustomerCollection from './routes/CustomerCollection'
import CustomerCreate from './routes/CustomerCreate'
import CustomerSingle from './routes/CustomerSingle'

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<CustomerCollection />} />
        <Route path="/:id" element={<CustomerSingle />} />
        <Route path="/new" element={<CustomerCreate />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App
