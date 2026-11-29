import { serve } from '@hono/node-server'
import { Hono } from 'hono'
import { cors } from 'hono/cors'
import customers from './routes/customers.js'
import notes from './routes/notes.js'
import teams from './routes/teams.js'

const app = new Hono()

app.use('/*', cors({
  origin: 'http://localhost:5173',
}))

app.get('/', (c) => {
  return c.text('my-crm API')
})

app.route('/customers', customers)
app.route('/notes', notes)
app.route('/teams', teams)

serve({
  fetch: app.fetch,
  port: 3000,
}, (info) => {
  console.log(`Server is running on http://localhost:${info.port}`)
})
