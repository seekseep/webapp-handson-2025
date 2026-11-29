import { Hono } from 'hono'
import { requireAdmin } from '../auth.js'
import { Customer, Note, Team } from '../models/index.js'

const customers = new Hono()

// リクエストの本文から、保存してよい値だけを取り出す
function readCustomer(body) {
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

customers.get('/', async (c) => {
  // include で、所属する組織（team）も一緒に取り出す（SQL の JOIN）
  const list = await Customer.findAll({
    include: 'team',
    order: [['id', 'ASC']],
  })
  return c.json(list)
})

customers.get('/:id', async (c) => {
  const customer = await Customer.findByPk(c.req.param('id'), { include: 'team' })

  if (!customer) {
    return c.json({ message: '顧客が見つかりません' }, 404)
  }

  return c.json(customer)
})

customers.post('/', async (c) => {
  const values = readCustomer(await c.req.json())

  const message = await validateCustomer(values)
  if (message) {
    return c.json({ message }, 400)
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

  const message = await validateCustomer(values)
  if (message) {
    return c.json({ message }, 400)
  }

  await customer.update(values)
  return c.json(customer)
})

// 顧客の削除は管理者だけができる
customers.delete('/:id', requireAdmin, async (c) => {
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
    // 書いた人の名前を表示するために、利用者も一緒に取り出す
    include: { association: 'user', attributes: ['id', 'name'] },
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
    // 書いた人は、リクエストの本文ではなく、currentUser が決めた利用者にする
    userId: c.get('user').id,
  })
  return c.json(note, 201)
})

export default customers
