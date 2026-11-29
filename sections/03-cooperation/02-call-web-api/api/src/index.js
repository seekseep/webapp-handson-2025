import { serve } from '@hono/node-server'
import { Hono } from 'hono'
import { cors } from 'hono/cors'

const app = new Hono()

app.use('/*', cors({
  origin: 'http://localhost:5173',
}))

const tasks = [
  { id: 1, title: '牛乳を買う', done: false },
  { id: 2, title: '部屋を掃除する', done: true },
  { id: 3, title: 'レポートを書く', done: false },
]

app.get('/', (c) => {
  return c.text('Hello Hono!')
})

app.get('/tasks', (c) => {
  return c.json(tasks)
})

serve({
  fetch: app.fetch,
  port: 3000,
}, (info) => {
  console.log(`Server is running on http://localhost:${info.port}`)
})
