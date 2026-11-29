import express from 'express';
import cors from 'cors';
import { Company } from './models/index.js';

const app = express();

app.use(cors());

app.get('/', (req, res) => {
  res.send('Hello World!');
});

app.get('/companies', async (req, res) => {
  const companies = await Company.findAll();
  res.json(companies);
})

app.get('/companies/:id', async (req, res) => {
  const id = req.params.id;
  const company = await Company.findByPk(id, { include: 'teams' });

  if (company) {
    res.json(company);
  } else {
    res.status(404).json({ message: "Not Found" });
  }
})

app.post('/companies', express.json(), async (req, res) => {
  const name = req.body.name;
  const address = req.body.address;

  const company = await Company.create({ name, address });

  res.json({ id: company.id });
})

app.put('/companies/:id', express.json(), async (req, res) => {
  const id = req.params.id;
  const name = req.body.name;
  const address = req.body.address;

  const result = await Company.update({ name, address }, { where: { id } });

  if (result[0] === 1) {
    res.json({ id });
  } else {
    res.status(404).json({ message: "Not Found" });
  }
})

app.delete('/companies/:id', async (req, res) => {
  const id = req.params.id;

  const result = await Company.destroy({ where: { id } });

  if (result === 1) {
    res.json({ id });
  } else {
    res.status(404).json({ message: "Not Found" });
  }
})

app.listen(3000, () => {
  console.log("Server is running on http://localhost:3000");
})
