import { serve } from '@hono/node-server'
import { Hono } from 'hono'

const app = new Hono()

app.get('/', (c) => {
  return c.text('こんにちは Hono!')
})

app.get('/user', (c) => {
  return c.json({
    name: '田中太郎',
    age: 18
  })
})

app.get('/user/:id', (c) => {
  const id = c.req.param('id')

  if (id == '1') {
    return c.json({
      name: '田中太郎', age: 18,
      address: '東京都',
      hobbies: ['サッカー', 'バスケットボール']
    })
  }

  if (id == '2') {
    return c.json({
      name: '山田花子', age: 20,
      address: '大阪府',
      hobbies: ['バレーボール', 'テニス']
    })
  }

  if (id == '3') {
    return c.json({
      name: '佐藤次郎', age: 22,
      address: '北海道',
      hobbies: ['野球', 'サッカー']
    })
  }

  return c.json({
      message: 'User not found'
  }, 404)
})

const users = [
  {
    id: 1,
    name: '田中太郎',
    age: 18,
    address: '東京都',
    hobbies: ['サッカー', 'バスケットボール']
  },
  {
    id: 2,
    name: '山田花子',
    age: 20,
    address: '大阪府',
    hobbies: ['バレーボール', 'テニス']
  },
  {
    id: 3,
    name: '佐藤次郎',
    age: 22,
    address: '北海道',
    hobbies: ['野球', 'サッカー']
  }
]

app.get('/users', (c) => {
  return c.json(users)
})

serve({
  fetch: app.fetch,
  port: 3000
}, (info) => {
  console.log(`Server is running on http://localhost:${info.port}`)
})
