import { Hono } from 'hono'
import { User } from '../models/index.js'

const users = new Hono()

// 画面で「誰として操作するか」を選ぶための一覧
users.get('/', async (c) => {
  const list = await User.findAll({ order: [['id', 'ASC']] })
  return c.json(list)
})

export default users
