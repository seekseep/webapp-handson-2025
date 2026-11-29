---
docs: true
title: クライアントからのWebAPIの呼び出し
---

# クライアントからのWebAPIの呼び出し

![クライアントからのWebAPIの呼び出し](./images/00-thumbnail.svg)

この節では、Web API（`api`）とクライアント（`client`）の 2 つのプロジェクトを作り、クライアントから `fetch` で Web API を呼び出します。

途中で、ブラウザが通信を止める「CORS のエラー」に出会います。なぜ止められるのか、どうすれば通るのかを確かめます。

```mermaid
flowchart LR
  subgraph todo-app
    Client["client<br>React<br>:5173"]
    API["api<br>Hono<br>:3000"]
  end
  Client -->|"fetch('http://localhost:3000/tasks')"| API
  API -->|"JSON"| Client
```

## 作業用のフォルダを作る

`todo-app` というフォルダを作り、その中で作業します。

```powershell
> mkdir todo-app
> cd todo-app
```

この節を終えると、`todo-app` の中は次のようになります。

```
todo-app
├── api
└── client
```

## Web API を作る

まずは Web API のプロジェクトを作ります。[Hono のプロジェクトのセットアップ](../../02-express-basic/01-setup-project/LECTURE.md) では `npm create hono` を使いましたが、ここでは中身が分かるように、空のプロジェクトに Hono を入れていきます。

### プロジェクトを作る

```powershell
> mkdir api
> cd api
> npm init -y
> npm pkg set type=module
> npm pkg set "scripts.dev=node --watch src/index.js"
> npm pkg set "scripts.start=node src/index.js"
> npm pkg delete scripts.test
> npm install hono @hono/node-server
```

| コマンド | 内容 |
| --- | --- |
| `npm init -y` | `package.json` を作る |
| `npm pkg set type=module` | `import` / `export` の書き方（ES Modules）を使えるようにする |
| `npm pkg set scripts.dev=...` | `npm run dev` で、ファイルを変えるたびに自動で再起動する `node --watch` を動かす |
| `npm pkg set scripts.start=...` | `npm run start` で、そのまま起動する |
| `npm pkg delete scripts.test` | 使わない `test` のスクリプトを消す |
| `npm install hono @hono/node-server` | Hono と、Hono を Node.js で動かすためのパッケージを入れる |

::diff{file="api/package.json" by="command"}

:::notice
02 章の Hono の節は TypeScript（`index.ts`）でしたが、この章からは JavaScript（`index.js`）で書きます。書き方は型の注釈が無いだけで、ほとんど同じです。
:::

### タスクの一覧を返す

`api/src/index.js` を作り、次のように書きます。まだデータベースは使わず、プログラムの中に書いた配列を返します。

```js
import { serve } from '@hono/node-server'
import { Hono } from 'hono'

const app = new Hono()

const tasks = [
  { id: 1, title: '牛乳を買う', done: false },
  { id: 2, title: '部屋を掃除する', done: true },
  { id: 3, title: 'レポートを書く', done: false },
]

app.get('/', (c) => {
  return c.text('Hello Hono!')
})

app.get('/tasks', (c) => {
  return c.json(tasks)
})

serve({
  fetch: app.fetch,
  port: 3000,
}, (info) => {
  console.log(`Server is running on http://localhost:${info.port}`)
})
```

- `app.get('/tasks', ...)` で、`GET /tasks` のリクエストが来たときの処理を書きます
- `c.json(tasks)` で、配列を JSON にして返します

### 動作確認

```powershell
> npm run dev
Server is running on http://localhost:3000
```

ブラウザで <http://localhost:3000/tasks> を開き、JSON が表示されることを確かめます。

```json
[{"id":1,"title":"牛乳を買う","done":false},{"id":2,"title":"部屋を掃除する","done":true},{"id":3,"title":"レポートを書く","done":false}]
```

Web API は起動したままにしておきます。

## クライアントを作る

**新しいターミナル** を開き、`todo-app` のフォルダに移動してからクライアントのプロジェクトを作ります。Web API とクライアントは別々に起動したままにするので、ターミナルを 2 つ使います。

```mermaid
flowchart LR
  T1["ターミナル 1<br>todo-app/api<br>npm run dev"] --> API["http://localhost:3000"]
  T2["ターミナル 2<br>todo-app/client<br>npm run dev"] --> Client["http://localhost:5173"]
```

```powershell
> cd todo-app
> npm create vite@latest client -- --template react
> cd client
> npm install
```

`--template react` で React（JavaScript）のテンプレートを選んでいます。対話で聞かれた場合は、[プロジェクトのセットアップ](../../01-react-basic/01-setup-project/LECTURE.md) と同じく `React` → `JavaScript` を選んでください。

### 使わないファイルを消す

画面の装飾は使わないので、次のファイルを消します。

- `src/App.css`
- `src/index.css`
- `src/assets/`（フォルダごと）

`src/main.jsx` は、`index.css` を読み込んでいる行を消して次のようにします。

```jsx
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
```

### Web API を呼び出す

`src/App.jsx` を次のように書き換えます。まずは、取得した値をコンソールに出すだけにします。

```jsx
import { useEffect } from 'react'

function App() {
  async function load() {
    const response = await fetch('http://localhost:3000/tasks')
    const tasks = await response.json()
    console.log(tasks)
  }

  useEffect(() => {
    load()
  }, [])

  return (
    <div>
      <h1>タスク一覧</h1>
    </div>
  )
}

export default App
```

- `fetch(URL)` で、Web API に `GET` のリクエストを送ります。結果（レスポンス）が返ってくるまで `await` で待ちます
- `response.json()` で、レスポンスの本文の JSON を JavaScript の値に戻します。これも `await` で待ちます
- `useEffect(..., [])` で、画面を表示したときに 1 回だけ `load()` を実行します（[非同期処理](../../01-react-basic/05-async/LECTURE.md)）

### 動作確認

```powershell
> npm run dev
```

ブラウザで <http://localhost:5173/> を開き、開発者ツール（Chrome なら右クリック →「検証」）の「Console」を見ます。

タスクの一覧が表示される……と思いきや、赤いエラーが出ているはずです。

```
Access to fetch at 'http://localhost:3000/tasks' from origin 'http://localhost:5173'
has been blocked by CORS policy: No 'Access-Control-Allow-Origin' header is present
on the requested resource.
```

## CORS

エラーの意味を読んでみましょう。

> `http://localhost:5173` から `http://localhost:3000/tasks` への fetch は、CORS のポリシーによってブロックされました。

Web API はちゃんと動いています（ブラウザで直接開くと JSON が表示されました）。止めたのは **ブラウザ** です。

### オリジン

ブラウザは、URL の「スキーム（`http`）・ホスト（`localhost`）・ポート番号（`5173`）」の組み合わせを **オリジン** と呼び、オリジンが同じかどうかでサイトを区別します。

| URL | オリジン |
| --- | --- |
| `http://localhost:5173/` | `http://localhost:5173` |
| `http://localhost:3000/tasks` | `http://localhost:3000` |

ポート番号が違うので、この 2 つは **別のオリジン** です。

### 同一オリジンポリシー

ブラウザは、あるオリジンのページで動く JavaScript が、**別のオリジン** から受け取ったレスポンスを読むことを、基本的に禁止しています。これを同一オリジンポリシーと呼びます。

もしこの決まりが無いと、たとえば悪意のあるサイトを開いただけで、そのページの JavaScript があなたのログイン中の別のサイト（ネットバンクなど）にリクエストを送り、結果を読み取れてしまいます。

### CORS で許可する

それでも、別のオリジンの Web API を使いたいことはよくあります。そのための仕組みが **CORS**（Cross-Origin Resource Sharing、オリジン間リソース共有）です。

Web API が、レスポンスのヘッダーで「このオリジンからなら読んでよい」と伝えると、ブラウザはレスポンスを JavaScript に渡します。

```mermaid
sequenceDiagram
  participant JS as クライアントの JavaScript<br>（http://localhost:5173）
  participant Browser as ブラウザ
  participant API as Web API<br>（http://localhost:3000）

  JS->>Browser: fetch('http://localhost:3000/tasks')
  Browser->>API: GET /tasks<br>Origin: http://localhost:5173
  API-->>Browser: 200 OK<br>Access-Control-Allow-Origin: http://localhost:5173
  Browser->>Browser: 許可されたオリジンか確かめる
  Browser-->>JS: レスポンスを渡す
```

- ブラウザは、リクエストに `Origin`（どのオリジンのページから送ったか）のヘッダーを自動で付けます
- Web API は、`Access-Control-Allow-Origin` のヘッダーで、読んでよいオリジンを答えます
- このヘッダーが無い、またはオリジンが一致しないと、ブラウザはレスポンスを JavaScript に渡さず、エラーにします

CORS は **ブラウザが守る決まり** です。`curl` やブラウザのアドレスバーから直接開いたときにエラーにならないのはこのためです。

### Hono で CORS を許可する

Hono には CORS のヘッダーを付けるミドルウェア（すべてのリクエストの前後に挟む処理）が用意されています。`api/src/index.js` を次のように変更します。

```js
import { serve } from '@hono/node-server'
import { Hono } from 'hono'
import { cors } from 'hono/cors'

const app = new Hono()

app.use('/*', cors({
  origin: 'http://localhost:5173',
}))
```

- `import { cors } from 'hono/cors'` で、CORS のミドルウェアを読み込みます
- `app.use('/*', ...)` で、すべてのパスにミドルウェアを使います。ルート（`app.get` など）より **前** に書きます
- `origin` に、許可するオリジン（クライアントの開発サーバー）を書きます。`origin` を省略すると `*`（すべてのオリジンを許可）になりますが、許可する相手はしぼっておくのが基本です

`npm run dev` で起動していれば、保存すると自動で再起動します。

### 動作確認

ブラウザで <http://localhost:5173/> を再読み込みし、コンソールにタスクの配列が表示されることを確かめます。

開発者ツールの「Network」を開いて再読み込みし、`tasks` のリクエストを選ぶと、次のヘッダーが確かめられます。

| どこ | ヘッダー | 値 |
| --- | --- | --- |
| Request Headers | `Origin` | `http://localhost:5173` |
| Response Headers | `Access-Control-Allow-Origin` | `http://localhost:5173` |

## 取得したタスクを表示する

コンソールに出していたタスクを、画面に表示します。取得したデータは `useState` の状態に入れます。`client/src/App.jsx` を次のようにします。

```jsx
import { useEffect, useState } from 'react'

function App() {
  const [tasks, setTasks] = useState([])

  async function load() {
    const response = await fetch('http://localhost:3000/tasks')
    const tasks = await response.json()
    setTasks(tasks)
  }

  useEffect(() => {
    load()
  }, [])

  return (
    <div>
      <h1>タスク一覧</h1>
      <ul>
        {tasks.map((task) => (
          <li key={task.id}>
            {task.done ? '✅' : '⬜'} {task.title}
          </li>
        ))}
      </ul>
    </div>
  )
}

export default App
```

- 最初は `tasks` が空の配列なので、何も表示されません
- Web API から受け取ると `setTasks(tasks)` で状態が変わり、一覧が表示されます

### 動作確認

<http://localhost:5173/> にタスクが 3 件表示されれば成功です。

`api/src/index.js` の配列のタイトルを変えて保存し、クライアントの画面を再読み込みすると、表示も変わることを確かめましょう。画面に出ている値が Web API から来ていることが分かります。

## まとめ

- Web API とクライアントは、別々のプロジェクトとして別々に起動する
- クライアントからは `fetch` で Web API を呼び出し、`response.json()` で値に戻す
- ポート番号が違うと別のオリジンになり、ブラウザは CORS で許可されていないレスポンスを読ませない
- Web API が `Access-Control-Allow-Origin` を返すと、クライアントから読めるようになる

いまのクライアントは、Web API が止まっているときや、エラーを返したときのことを考えていません。次の節では、データベースからデータを取り出し、読み込み中やエラーも表示します。

## この節を終えたときのディレクトリ

::tree

:::download
[この節を終えたときのファイル](./project.zip)
:::

:::faq

### `npm run dev` を実行したら `Error: listen EADDRINUSE: address already in use :::3000` と出ました

ポート 3000 をほかのプログラム（前に起動した Web API など）が使っています。起動しているターミナルを探して `Ctrl + C` で止めてから、もう一度起動してください。

### CORS のエラーが消えません

次の点を確かめてください。

- `app.use('/*', cors(...))` を `app.get(...)` より前に書いているか
- `origin` の値が、ブラウザのアドレスバーのオリジンと完全に同じか（`http://localhost:5173` と `http://127.0.0.1:5173` は別のオリジンです。末尾に `/` を付けても一致しません）
- Web API を保存したあとに再起動できているか（ターミナルにエラーが出ていないか）

### Vite のプロキシを使う方法もあると聞きました

Vite の設定（`vite.config.js` の `server.proxy`）で、`http://localhost:5173/api/...` へのリクエストを `http://localhost:3000/...` に転送させる方法もあります。ブラウザから見ると同じオリジンへのリクエストになるので、CORS の設定がいりません。

この教材では、クライアントと Web API が別のオリジンにあることと、それをどう許可するのかを理解するために、CORS を設定する方法を使います。本番で別のドメインに Web API を置く場合にも、同じ考え方が必要になります。

### コンソールに同じリクエストが 2 回出ています

開発中は `<StrictMode>` が、問題を見つけやすくするために `useEffect` を 2 回実行します。本番用のビルドでは 1 回だけです。

:::
