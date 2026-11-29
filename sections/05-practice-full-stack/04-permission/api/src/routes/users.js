import express from 'express'
import { User } from '../models/index.js'

const router = express.Router()

// 画面で「誰として操作するか」を選ぶための一覧
router.get('/', async (req, res) => {
  const list = await User.findAll({ order: [['id', 'ASC']] })
  res.json(list)
})

export default router
