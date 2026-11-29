import { getCurrentUser } from './currentUser'

const API_URL = 'http://localhost:3000'

async function request(path, options = {}) {
  // 選んでいる利用者を、すべてのリクエストのヘッダーで Web API に伝える
  const headers = { ...options.headers }
  const user = getCurrentUser()
  if (user) {
    headers['X-User-Id'] = String(user.id)
  }

  const response = await fetch(`${API_URL}${path}`, { ...options, headers })

  // 404 や 500 でも fetch はエラーにならないので、ok（200 番台か）を自分で確かめる
  if (!response.ok) {
    const body = await response.json().catch(() => null)
    throw new Error(body?.message ?? `${response.status} ${response.statusText}`)
  }

  // 204 No Content は本文が無いので、JSON として読まない
  if (response.status === 204) {
    return null
  }

  return response.json()
}

function sendJson(method, path, data) {
  return request(path, {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  })
}

export async function getCustomers() {
  return request('/customers')
}

export async function getCustomer(id) {
  return request(`/customers/${id}`)
}

export async function createCustomer(customer) {
  return sendJson('POST', '/customers', customer)
}

export async function updateCustomer(customer) {
  return sendJson('PUT', `/customers/${customer.id}`, customer)
}

export async function deleteCustomer(id) {
  return request(`/customers/${id}`, { method: 'DELETE' })
}

export async function getNotes(customerId) {
  return request(`/customers/${customerId}/notes`)
}

export async function createNote(customerId, note) {
  return sendJson('POST', `/customers/${customerId}/notes`, note)
}

export async function deleteNote(id) {
  return request(`/notes/${id}`, { method: 'DELETE' })
}

export async function getTeams() {
  return request('/teams')
}

export async function getTeam(id) {
  return request(`/teams/${id}`)
}

export async function createTeam(team) {
  return sendJson('POST', '/teams', team)
}

export async function updateTeam(team) {
  return sendJson('PUT', `/teams/${team.id}`, team)
}

export async function deleteTeam(id) {
  return request(`/teams/${id}`, { method: 'DELETE' })
}

export async function getUsers() {
  return request('/users')
}
