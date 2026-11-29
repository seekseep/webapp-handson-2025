import cors from 'cors'
import express from 'express'
import companies from './routes/companies.js'

const app = express()

app.use(cors())
// リクエストの本文の JSON を読み、req.body に入れる
app.use(express.json())

app.get('/', (req, res) => {
  res.send('Hello World!')
})

app.use('/companies', companies)

// どのルートにも当てはまらなかったリクエスト
app.use((req, res) => {
  res.status(404).json({ message: 'Not Found' })
})

// ルートの中で起きたエラーは、ここに届く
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
