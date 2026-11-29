import express from 'express'
import { requireAdmin } from '../auth.js'
import { Customer, Note, Team } from '../models/index.js'

const router = express.Router()

// リクエストの本文から、保存してよい値だけを取り出す。
// 本文が JSON でないときは req.body が undefined なので、body = {} として扱う
function readCustomer(body = {}) {
  return {
    name: String(body.name ?? '').trim(),
    email: String(body.email ?? ''),
    tel: String(body.tel ?? ''),
    address: String(body.address ?? ''),
    // 空欄（'' や null）は「所属なし」として null にする
    teamId: body.teamId ? Number(body.teamId) : null,
  }
}

// 入力の確認。問題があればメッセージを返し、無ければ null を返す
async function validateCustomer(values) {
  if (values.name === '') {
    return '名前を入力してください'
  }
  if (values.teamId !== null && !(await Team.findByPk(values.teamId))) {
    return '組織が見つかりません'
  }
  return null
}

router.get('/', async (req, res) => {
  // include で、所属する組織（team）も一緒に取り出す（SQL の JOIN）
  const list = await Customer.findAll({
    include: 'team',
    order: [['id', 'ASC']],
  })
  res.json(list)
})

router.get('/:id', async (req, res) => {
  const customer = await Customer.findByPk(req.params.id, { include: 'team' })

  if (!customer) {
    return res.status(404).json({ message: '顧客が見つかりません' })
  }

  res.json(customer)
})

router.post('/', async (req, res) => {
  const values = readCustomer(req.body)

  const message = await validateCustomer(values)
  if (message) {
    return res.status(400).json({ message })
  }

  const customer = await Customer.create(values)
  res.status(201).json(customer)
})

router.put('/:id', async (req, res) => {
  const customer = await Customer.findByPk(req.params.id)

  if (!customer) {
    return res.status(404).json({ message: '顧客が見つかりません' })
  }

  const values = readCustomer(req.body)

  const message = await validateCustomer(values)
  if (message) {
    return res.status(400).json({ message })
  }

  await customer.update(values)
  res.json(customer)
})

// 顧客の削除は管理者だけができる
router.delete('/:id', requireAdmin, async (req, res) => {
  const customer = await Customer.findByPk(req.params.id)

  if (!customer) {
    return res.status(404).json({ message: '顧客が見つかりません' })
  }

  await customer.destroy()
  res.status(204).end()
})

router.get('/:id/notes', async (req, res) => {
  const customer = await Customer.findByPk(req.params.id)

  if (!customer) {
    return res.status(404).json({ message: '顧客が見つかりません' })
  }

  const notes = await Note.findAll({
    where: { customerId: customer.id },
    // 書いた人の名前を表示するために、利用者も一緒に取り出す
    include: { association: 'user', attributes: ['id', 'name'] },
    order: [['createdAt', 'DESC']],
  })
  res.json(notes)
})

router.post('/:id/notes', async (req, res) => {
  const customer = await Customer.findByPk(req.params.id)

  if (!customer) {
    return res.status(404).json({ message: '顧客が見つかりません' })
  }

  const body = req.body ?? {}
  const text = String(body.body ?? '').trim()

  if (text === '') {
    return res.status(400).json({ message: 'ノートの本文を入力してください' })
  }

  const note = await Note.create({
    body: text,
    createdAt: new Date().toISOString(),
    customerId: customer.id,
    // 書いた人は、リクエストの本文ではなく、currentUser が決めた利用者にする
    userId: req.user.id,
  })
  res.status(201).json(note)
})

export default router
