import { BrowserRouter, Link, Route, Routes } from 'react-router-dom'
import CustomerCollection from './routes/CustomerCollection'
import CustomerCreate from './routes/CustomerCreate'
import UserSwitcher from './components/UserSwitcher'
import CustomerSingle from './routes/CustomerSingle'
import TeamCollection from './routes/TeamCollection'
import TeamCreate from './routes/TeamCreate'
import TeamSingle from './routes/TeamSingle'

function App() {
  return (
    <BrowserRouter>
      <nav>
        <Link to="/">顧客一覧</Link>
        {' | '}
        <Link to="/teams">組織一覧</Link>
        {' | '}
        <UserSwitcher />
      </nav>
      <hr />
      <Routes>
        <Route path="/" element={<CustomerCollection />} />
        <Route path="/customers/new" element={<CustomerCreate />} />
        <Route path="/customers/:customerId" element={<CustomerSingle />} />
        <Route path="/teams" element={<TeamCollection />} />
        <Route path="/teams/new" element={<TeamCreate />} />
        <Route path="/teams/:teamId" element={<TeamSingle />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App
