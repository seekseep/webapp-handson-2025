const API_URL = 'http://localhost:3000'

async function request(path, options = {}) {
  const response = await fetch(`${API_URL}${path}`, options)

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

export async function getTasks() {
  return request('/tasks')
}

export async function getTask(id) {
  return request(`/tasks/${id}`)
}

export async function createTask(task) {
  return request('/tasks', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(task),
  })
}

export async function updateTask(task) {
  return request(`/tasks/${task.id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(task),
  })
}

export async function deleteTask(id) {
  return request(`/tasks/${id}`, {
    method: 'DELETE',
  })
}
