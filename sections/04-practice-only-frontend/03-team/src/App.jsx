import { BrowserRouter, Route, Routes } from 'react-router-dom'
import CustomerCollection from './routes/CustomerCollection'
import CustomerCreate from './routes/CustomerCreate'
import CustomerSingle from './routes/CustomerSingle'
import TeamCollection from './routes/TeamCollection'
import TeamCreate from './routes/TeamCreate'
import TeamSingle from './routes/TeamSingle'

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<TeamCollection />} />
        <Route path="/new" element={<TeamCreate />} />
        <Route path="/:teamId" element={<TeamSingle />} />
        <Route path="/:teamId/customers" element={<CustomerCollection />} />
        <Route path="/:teamId/customers/new" element={<CustomerCreate />} />
        <Route path="/:teamId/customers/:customerId" element={<CustomerSingle />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App
