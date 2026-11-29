import { User } from './models/index.js'

// 学習用の簡易な仕組み。X-User-Id ヘッダーは誰でも好きな値にできるので、本番では使えない。
// 本番では、パスワードなどでログインした結果（セッションやトークン）から利用者を決める。
export async function currentUser(c, next) {
  const id = c.req.header('X-User-Id')
  const user = id ? await User.findByPk(id) : null

  if (!user) {
    return c.json({ message: '利用者を選んでください' }, 401)
  }

  // このあとのルートで c.get('user') として使えるようにする
  c.set('user', user)
  await next()
}

export function isAdmin(user) {
  return user.role === 'admin'
}

// 管理者だけが通れるルートに付ける
export async function requireAdmin(c, next) {
  if (!isAdmin(c.get('user'))) {
    return c.json({ message: 'この操作は管理者だけができます' }, 403)
  }

  await next()
}
