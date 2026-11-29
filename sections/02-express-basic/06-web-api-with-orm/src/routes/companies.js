import express from 'express'
import { Company } from '../models/index.js'

const router = express.Router()

router.get('/', async (req, res) => {
  const companies = await Company.findAll()
  res.json(companies)
})

router.get('/:id', async (req, res) => {
  const id = req.params.id
  const company = await Company.findByPk(id, { include: 'teams' })

  if (!company) {
    return res.status(404).json({ message: 'Not Found' })
  }

  res.json(company)
})

router.post('/', async (req, res) => {
  const name = req.body.name
  const address = req.body.address

  const company = await Company.create({ name, address })

  res.status(201).json({ id: company.id })
})

router.put('/:id', async (req, res) => {
  const id = req.params.id
  const name = req.body.name
  const address = req.body.address

  const [changes] = await Company.update({ name, address }, { where: { id } })

  if (changes === 0) {
    return res.status(404).json({ message: 'Not Found' })
  }

  res.json({ id })
})

router.delete('/:id', async (req, res) => {
  const id = req.params.id

  const changes = await Company.destroy({ where: { id } })

  if (changes === 0) {
    return res.status(404).json({ message: 'Not Found' })
  }

  res.json({ id })
})

export default router
