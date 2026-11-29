import cors from 'cors'
import express from 'express'
import tasks from './routes/tasks.js'

const app = express()

app.use(cors({
  origin: 'http://localhost:5173',
}))

app.get('/', (req, res) => {
  res.send('Hello Express!')
})

app.use('/tasks', tasks)

// どのルートにも当てはまらなかったリクエスト
app.use((req, res) => {
  res.status(404).json({ message: '見つかりません' })
})

// ルートの中で起きたエラー（データベースのエラーなど）は、ここに届く
app.use((err, req, res, next) => {
  console.error(err)
  res.status(500).json({ message: 'サーバーでエラーが発生しました' })
})

app.listen(3000, (error) => {
  if (error) {
    throw error
  }
  console.log('Server is running on http://localhost:3000')
})
