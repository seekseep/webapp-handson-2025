import express from 'express'

const app = express()

app.get('/', (req, res) => {
  res.send('こんにちは Express!')
})

app.get('/user', (req, res) => {
  res.json({
    name: '田中太郎',
    age: 18
  })
})

app.get('/user/:id', (req, res) => {
  const id = req.params.id

  if (id === '1') {
    return res.json({
      name: '田中太郎', age: 18,
      address: '東京都',
      hobbies: ['サッカー', 'バスケットボール']
    })
  }

  if (id === '2') {
    return res.json({
      name: '山田花子', age: 20,
      address: '大阪府',
      hobbies: ['バレーボール', 'テニス']
    })
  }

  if (id === '3') {
    return res.json({
      name: '佐藤次郎', age: 22,
      address: '北海道',
      hobbies: ['野球', 'サッカー']
    })
  }

  res.status(404).json({
    message: 'User not found'
  })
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

app.get('/users', (req, res) => {
  res.json(users)
})

app.listen(3000, (error) => {
  if (error) {
    throw error
  }
  console.log('Server is running on http://localhost:3000')
})
