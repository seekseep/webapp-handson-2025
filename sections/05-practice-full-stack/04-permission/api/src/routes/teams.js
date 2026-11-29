import express from 'express'
import { requireAdmin } from '../auth.js'
import { Customer, Team } from '../models/index.js'

const router = express.Router()

function readTeam(body = {}) {
  return {
    name: String(body.name ?? '').trim(),
  }
}

router.get('/', async (req, res) => {
  const list = await Team.findAll({ order: [['id', 'ASC']] })
  res.json(list)
})

router.get('/:id', async (req, res) => {
  // 組織に所属する顧客も一緒に返す
  const team = await Team.findByPk(req.params.id, {
    include: 'customers',
    order: [[{ model: Customer, as: 'customers' }, 'id', 'ASC']],
  })

  if (!team) {
    return res.status(404).json({ message: '組織が見つかりません' })
  }

  res.json(team)
})

router.post('/', async (req, res) => {
  const values = readTeam(req.body)

  if (values.name === '') {
    return res.status(400).json({ message: '組織の名前を入力してください' })
  }

  const team = await Team.create(values)
  res.status(201).json(team)
})

router.put('/:id', async (req, res) => {
  const team = await Team.findByPk(req.params.id)

  if (!team) {
    return res.status(404).json({ message: '組織が見つかりません' })
  }

  const values = readTeam(req.body)

  if (values.name === '') {
    return res.status(400).json({ message: '組織の名前を入力してください' })
  }

  await team.update(values)
  res.json(team)
})

// 組織の削除は管理者だけができる
router.delete('/:id', requireAdmin, async (req, res) => {
  const team = await Team.findByPk(req.params.id)

  if (!team) {
    return res.status(404).json({ message: '組織が見つかりません' })
  }

  // 所属していた顧客は消さずに「所属なし」になる（init.sql の ON DELETE SET NULL）
  await team.destroy()
  res.status(204).end()
})

export default router
