import { useEffect, useState } from 'react'

function App() {
  const [tasks, setTasks] = useState([])

  async function load() {
    const response = await fetch('http://localhost:3000/tasks')
    const tasks = await response.json()
    setTasks(tasks)
  }

  useEffect(() => {
    load()
  }, [])

  return (
    <div>
      <h1>タスク一覧</h1>
      <ul>
        {tasks.map((task) => (
          <li key={task.id}>
            {task.done ? '✅' : '⬜'} {task.title}
          </li>
        ))}
      </ul>
    </div>
  )
}

export default App
