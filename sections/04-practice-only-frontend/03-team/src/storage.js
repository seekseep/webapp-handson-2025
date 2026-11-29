const STORAGE_KEY_CUSTOMERS = 'customers'
const STORAGE_KEY_TEAMS = 'teams'
const customers = {}
const teams = {}

function save () {
  localStorage.setItem(STORAGE_KEY_TEAMS, JSON.stringify(teams))
  localStorage.setItem(STORAGE_KEY_CUSTOMERS, JSON.stringify(customers))
}

export function load() {
  const customersJson = localStorage.getItem(STORAGE_KEY_CUSTOMERS)
  if (customersJson) {
    Object.assign(customers, JSON.parse(customersJson))
  }
  const teamsJson = localStorage.getItem(STORAGE_KEY_TEAMS)
  if (teamsJson) {
    Object.assign(teams, JSON.parse(teamsJson))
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

export async function getCustomersByTeamId (teamId) {
  const allCustomers = Object.values(customers)
  const teamCustomers = allCustomers.filter(customer => customer.teamId === teamId)
  return teamCustomers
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

function createTeamId () {
  const now = new Date()
  const time = now.getTime()
  return `team-${time}`
}

export async function createTeam (team) {
  team.id = createTeamId()
  teams[team.id] = team
  save()
}

export async function getTeams () {
  return Object.values(teams)
}

export async function getTeam (id) {
  if (!teams[id]) throw new Error('組織が見つかりません')
  return teams[id]
}

export async function updateTeam (team) {
  if (!teams[team.id]) throw new Error('組織が見つかりません')
  teams[team.id] = team
  save()
}

export async function deleteTeam (id) {
  if (!teams[id]) throw new Error('組織が見つかりません')
  delete teams[id]
  save()
}
