import express from 'express'
import { Customer, Note } from '../models/index.js'

const router = express.Router()

// リクエストの本文から、保存してよい値だけを取り出す。
// 本文が JSON でないときは req.body が undefined なので、body = {} として扱う
function readCustomer(body = {}) {
  return {
    name: String(body.name ?? '').trim(),
    email: String(body.email ?? ''),
    tel: String(body.tel ?? ''),
    address: String(body.address ?? ''),
  }
}

router.get('/', async (req, res) => {
  const list = await Customer.findAll({ order: [['id', 'ASC']] })
  res.json(list)
})

router.get('/:id', async (req, res) => {
  const customer = await Customer.findByPk(req.params.id)

  if (!customer) {
    return res.status(404).json({ message: '顧客が見つかりません' })
  }

  res.json(customer)
})

router.post('/', async (req, res) => {
  const values = readCustomer(req.body)

  if (values.name === '') {
    return res.status(400).json({ message: '名前を入力してください' })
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

  if (values.name === '') {
    return res.status(400).json({ message: '名前を入力してください' })
  }

  await customer.update(values)
  res.json(customer)
})

router.delete('/:id', async (req, res) => {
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
  })
  res.status(201).json(note)
})

export default router
