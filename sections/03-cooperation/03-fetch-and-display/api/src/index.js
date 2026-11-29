import { serve } from '@hono/node-server'
import { Hono } from 'hono'
import { cors } from 'hono/cors'
import Task from './models/Task.js'

const app = new Hono()

app.use('/*', cors({
  origin: 'http://localhost:5173',
}))

app.get('/', (c) => {
  return c.text('Hello Hono!')
})

app.get('/tasks', async (c) => {
  const tasks = await Task.findAll({ order: [['id', 'ASC']] })
  return c.json(tasks)
})

app.get('/tasks/:id', async (c) => {
  const id = c.req.param('id')
  const task = await Task.findByPk(id)

  if (!task) {
    return c.json({ message: 'タスクが見つかりません' }, 404)
  }

  return c.json(task)
})

serve({
  fetch: app.fetch,
  port: 3000,
}, (info) => {
  console.log(`Server is running on http://localhost:${info.port}`)
})
