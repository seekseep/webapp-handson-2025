const STORAGE_KEY = 'customers'

const customers = {}

function save () {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(customers))
}

export function load() {
  const data = localStorage.getItem(STORAGE_KEY)
  if (data) {
    Object.assign(customers, JSON.parse(data))
  }
}

function createCustomerId () {
  const now = new Date()
  const time = now.getTime()
  return `customer-${time}`
}

export async function createCustomer (customer) {
  customer.id = createCustomerId()
  customers[customer.id] = customer
  save()
}

export async function getCustomers () {
  return Object.values(customers)
}

export async function getCustomer (id) {
  const customer = customers[id]
  if (!customer) throw new Error('顧客が見つかりません')
  return customer
}

export async function updateCustomer (customer) {
  if (!customers[customer.id]) throw new Error('顧客が見つかりません')
  customers[customer.id] = customer
  save()
}

export async function deleteCustomer (id) {
  if (!customers[id]) throw new Error('顧客が見つかりません')
  delete customers[id]
  save()
}
