const API_URL = 'http://localhost:3000'

async function request(path) {
  const response = await fetch(`${API_URL}${path}`)

  // 404 や 500 でも fetch はエラーにならないので、ok（200 番台か）を自分で確かめる
  if (!response.ok) {
    const body = await response.json().catch(() => null)
    throw new Error(body?.message ?? `${response.status} ${response.statusText}`)
  }

  return response.json()
}

export async function getTasks() {
  return request('/tasks')
}

export async function getTask(id) {
  return request(`/tasks/${id}`)
}
