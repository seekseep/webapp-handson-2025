import { User } from './models/index.js'

// 学習用の簡易な仕組み。X-User-Id ヘッダーは誰でも好きな値にできるので、本番では使えない。
// 本番では、パスワードなどでログインした結果（セッションやトークン）から利用者を決める。
export async function currentUser(req, res, next) {
  const id = req.get('X-User-Id')
  const user = id ? await User.findByPk(id) : null

  if (!user) {
    return res.status(401).json({ message: '利用者を選んでください' })
  }

  // このあとのルートで req.user として使えるようにする
  req.user = user
  next()
}

export function isAdmin(user) {
  return user.role === 'admin'
}

// 管理者だけが通れるルートに付ける
export function requireAdmin(req, res, next) {
  if (!isAdmin(req.user)) {
    return res.status(403).json({ message: 'この操作は管理者だけができます' })
  }

  next()
}
