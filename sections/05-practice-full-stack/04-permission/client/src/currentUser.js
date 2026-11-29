const STORAGE_KEY = 'currentUser'

// 画面で選んだ利用者を localStorage に覚えておく。
// ここに入っている役割（role）は画面の表示を切り替えるためだけに使い、守るのは Web API の仕事。
export function getCurrentUser() {
  const json = localStorage.getItem(STORAGE_KEY)
  return json ? JSON.parse(json) : null
}

export function setCurrentUser(user) {
  if (user) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(user))
  } else {
    localStorage.removeItem(STORAGE_KEY)
  }
}

export function isAdmin(user) {
  return user?.role === 'admin'
}
