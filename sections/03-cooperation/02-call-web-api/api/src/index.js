import cors from 'cors'
import express from 'express'

const app = express()

app.use(cors({
  origin: 'http://localhost:5173',
}))

const tasks = [
  { id: 1, title: '牛乳を買う', done: false },
  { id: 2, title: '部屋を掃除する', done: true },
  { id: 3, title: 'レポートを書く', done: false },
]

app.get('/', (req, res) => {
  res.send('Hello Express!')
})

app.get('/tasks', (req, res) => {
  res.json(tasks)
})

app.listen(3000, (error) => {
  if (error) {
    throw error
  }
  console.log('Server is running on http://localhost:3000')
})
