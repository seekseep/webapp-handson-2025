import { Hono } from 'hono'
import { Customer, Note } from '../models/index.js'

const customers = new Hono()

// リクエストの本文から、保存してよい値だけを取り出す
function readCustomer(body) {
  return {
    name: String(body.name ?? '').trim(),
    email: String(body.email ?? ''),
    tel: String(body.tel ?? ''),
    address: String(body.address ?? ''),
  }
}

customers.get('/', async (c) => {
  const list = await Customer.findAll({ order: [['id', 'ASC']] })
  return c.json(list)
})

customers.get('/:id', async (c) => {
  const customer = await Customer.findByPk(c.req.param('id'))

  if (!customer) {
    return c.json({ message: '顧客が見つかりません' }, 404)
  }

  return c.json(customer)
})

customers.post('/', async (c) => {
  const values = readCustomer(await c.req.json())

  if (values.name === '') {
    return c.json({ message: '名前を入力してください' }, 400)
  }

  const customer = await Customer.create(values)
  return c.json(customer, 201)
})

customers.put('/:id', async (c) => {
  const customer = await Customer.findByPk(c.req.param('id'))

  if (!customer) {
    return c.json({ message: '顧客が見つかりません' }, 404)
  }

  const values = readCustomer(await c.req.json())

  if (values.name === '') {
    return c.json({ message: '名前を入力してください' }, 400)
  }

  await customer.update(values)
  return c.json(customer)
})

customers.delete('/:id', async (c) => {
  const customer = await Customer.findByPk(c.req.param('id'))

  if (!customer) {
    return c.json({ message: '顧客が見つかりません' }, 404)
  }

  await customer.destroy()
  return c.body(null, 204)
})

customers.get('/:id/notes', async (c) => {
  const customer = await Customer.findByPk(c.req.param('id'))

  if (!customer) {
    return c.json({ message: '顧客が見つかりません' }, 404)
  }

  const notes = await Note.findAll({
    where: { customerId: customer.id },
    order: [['createdAt', 'DESC']],
  })
  return c.json(notes)
})

customers.post('/:id/notes', async (c) => {
  const customer = await Customer.findByPk(c.req.param('id'))

  if (!customer) {
    return c.json({ message: '顧客が見つかりません' }, 404)
  }

  const body = await c.req.json()
  const text = String(body.body ?? '').trim()

  if (text === '') {
    return c.json({ message: 'ノートの本文を入力してください' }, 400)
  }

  const note = await Note.create({
    body: text,
    createdAt: new Date().toISOString(),
    customerId: customer.id,
  })
  return c.json(note, 201)
})

export default customers
