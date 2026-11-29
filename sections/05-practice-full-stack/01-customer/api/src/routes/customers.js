import { Hono } from 'hono'
import Customer from '../models/Customer.js'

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

export default customers
