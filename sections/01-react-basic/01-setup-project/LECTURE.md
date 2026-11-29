---
docs: true
title: Reactのプロジェクトの作成
---

# Reactのプロジェクトの作成

![Reactのプロジェクトの作成](./images/00-thumbnail.svg)

この節では、React のプロジェクトの作り方について説明します。

## Viteを使ったプロジェクトの作成

Vite というツールを使って React のプロジェクトを作成します。

コマンドを実行した階層にプロジェクトができます。

```powershell
> npm create vite@latest my-react-app -- --template react

Scaffolding project in /path/to/my-react-app...

Done. Now run:

  cd my-react-app
  npm install
  npm run dev
```

### プロジェクトの中身

次のようなプロジェクトが作成されます。

```
./
├── .gitignore
├── .oxlintrc.json
├── README.md
├── index.html
├── package.json
├── public
│   ├── favicon.svg
│   └── icons.svg
├── src
│   ├── App.css
│   ├── App.jsx
│   ├── assets
│   │   ├── hero.png
│   │   ├── react.svg
│   │   └── vite.svg
│   ├── index.css
│   └── main.jsx
└── vite.config.js
```

:::notice
Vite のバージョンによって、作られるファイルは少し変わります。ここでは `create-vite` 9 系で作ったときの中身を示しています。
:::

## 作られたプロジェクトの起動

まずは作成されたプロジェクトを起動してみましょう。

### 依存パッケージのインストール

React を使ったプロジェクトでは自分が書いたコード以外にいくつかのパッケージを使います。

まずは利用するパッケージをインストールします。

作成したプロジェクトに移動して `npm install` を実行します。

```powershell
> cd my-react-app
> npm install
```

利用しているパッケージは言い換えればないと動かない必要なパッケージです。これらのパッケージのことを依存パッケージといいます。
場合によってはこれらのことをライブラリと呼ぶこともあります。様々な呼び方がありますが、混乱しないように気をつけてください。


### 起動

次のコマンドで開発用のサーバーが起動します。

```powershell
> npm run dev

  VITE v6.1.0  ready in 209 ms

  ➜  Local:   http://localhost:5173/
  ➜  Network: use --host to expose
  ➜  press h + enter to show help
```

起動しない場合は依存パッケージがインストールされているか確認してください。

### 動作確認

ブラウザで `http://localhost:5173/` にアクセスしてみましょう。

ページが表示されれば成功です。

## 不要なファイルの削除

最低元の構成にしていきます。

### 不要なファイルの削除

次のファイルを削除します。

- `public/favicon.svg`
- `public/icons.svg`
- `src/assets/hero.png`
- `src/assets/react.svg`
- `src/assets/vite.svg`
- `src/App.css`
- `src/index.css`

中身が空になった `public` と `src/assets` のフォルダも削除します。

削除すると次のような構造になります。

```
./
├── .gitignore
├── .oxlintrc.json
├── README.md
├── index.html
├── package-lock.json
├── package.json
├── src
│   ├── App.jsx
│   └── main.jsx
└── vite.config.js
```

### ファイルの削除に関する修正

削除したファイルを参照している箇所を修正します。

各ファイルを次のように修正します。

::diff{file="src/App.jsx" base="generated"}

::diff{file="src/main.jsx" base="generated"}

::diff[削除したファイル（`favicon.svg`）の読み込みを消し、`lang` を `ja` にします。]{file="index.html" base="generated"}

### 動作確認

開発用のサーバーを起動して動作確認をします。

Hello World と表示されていれば成功です。

## まとめ

この節では、React のプロジェクトの作成方法について説明しました。
空のプロジェクトができたのでここから基礎を学んでいきましょう。

次の節では状態管理を学びます。

## この節を終えたときのディレクトリ

::tree

:::download
[この節を終えたときのファイル](./project.zip)
:::
