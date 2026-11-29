import { BrowserRouter, Route, Routes } from 'react-router-dom'
import TaskCollection from './routes/TaskCollection'
import TaskSingle from './routes/TaskSingle'

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<TaskCollection />} />
        <Route path="/tasks/:taskId" element={<TaskSingle />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App
