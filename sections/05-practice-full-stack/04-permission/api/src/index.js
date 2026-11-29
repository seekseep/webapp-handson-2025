import { serve } from '@hono/node-server'
import { Hono } from 'hono'
import { cors } from 'hono/cors'
import { currentUser } from './auth.js'
import customers from './routes/customers.js'
import notes from './routes/notes.js'
import teams from './routes/teams.js'
import users from './routes/users.js'

const app = new Hono()

app.use('/*', cors({
  origin: 'http://localhost:5173',
  // クライアントが送ってよいヘッダー。X-User-Id は自分で決めたヘッダーなので、許可しておく
  allowHeaders: ['Content-Type', 'X-User-Id'],
}))

app.get('/', (c) => {
  return c.text('my-crm API')
})

// 利用者の一覧は、誰として操作するかを選ぶ前に使うので、利用者を確かめない
app.route('/users', users)

// ここから下のルートは、利用者を確かめてから処理する
app.use('/customers/*', currentUser)
app.use('/notes/*', currentUser)
app.use('/teams/*', currentUser)

app.route('/customers', customers)
app.route('/notes', notes)
app.route('/teams', teams)

serve({
  fetch: app.fetch,
  port: 3000,
}, (info) => {
  console.log(`Server is running on http://localhost:${info.port}`)
})
