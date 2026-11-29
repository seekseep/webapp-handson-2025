import cors from 'cors'
import express from 'express'
import customers from './routes/customers.js'
import notes from './routes/notes.js'
import teams from './routes/teams.js'

const app = express()

app.use(cors({
  origin: 'http://localhost:5173',
}))
// リクエストの本文の JSON を読み、req.body に入れる
app.use(express.json())

app.get('/', (req, res) => {
  res.send('my-crm API')
})

app.use('/customers', customers)
app.use('/notes', notes)
app.use('/teams', teams)

// どのルートにも当てはまらなかったリクエスト
app.use((req, res) => {
  res.status(404).json({ message: '見つかりません' })
})

// ルートやミドルウェアの中で起きたエラー（データベースのエラーなど）は、ここに届く
app.use((err, req, res, next) => {
  // express.json() が本文を読めなかったとき（JSON の書き方の誤りなど）は、err.status に 400 番台が入っている
  if (err.status >= 400 && err.status < 500) {
    return res.status(err.status).json({ message: 'リクエストの本文を読めませんでした' })
  }

  console.error(err)
  res.status(500).json({ message: 'サーバーでエラーが発生しました' })
})

app.listen(3000, (error) => {
  if (error) {
    throw error
  }
  console.log('Server is running on http://localhost:3000')
})
