// @ts-check
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'astro/config';
import starlight from '@astrojs/starlight';
import rehypeExternalLinks from 'rehype-external-links';
import remarkCallout from './src/plugins/remark-callout.mjs';
import remarkQuestions from './src/plugins/remark-questions.mjs';
import remarkDownload from './src/plugins/remark-download.mjs';
import remarkEditor from './src/plugins/remark-editor.mjs';
import remarkScript from './src/plugins/remark-script.mjs';
import remarkCode from './src/plugins/remark-code.mjs';
import remarkFaq from './src/plugins/remark-faq.mjs';
import remarkPlatform from './src/plugins/remark-platform.mjs';
import remarkSheetcode from './src/plugins/remark-sheetcode.mjs';
import remarkCards from './src/plugins/remark-cards.mjs';
import remarkMermaid from './src/plugins/remark-mermaid.mjs';
import ecLineNumbers from './src/plugins/ec-line-numbers.mjs';
import lectureSync from './src/integrations/lecture-sync.mjs';

// GitHub リポジトリ URL。sync-lectures.mjs / build-downloads.mjs が
// libs/astro-config.mjs 経由でここ（repoUrl）を読む。リポジトリを変えたらここだけ直す。
const repoUrl = 'https://github.com/seekseep/webapp-handson-2025';

// ◯✕クイズ（`:::questions`）の client スクリプト。全ページの <head> に inline で
// 注入し、`.quiz` が無いページでは何もしない。別ファイル参照だと base の解決や
// バンドルの都合が絡むので、内容をそのまま埋め込む。
const quizClient = readFileSync(
  fileURLToPath(new URL('./src/scripts/quiz-client.js', import.meta.url)),
  'utf8',
);

// 簡易エディタ UI（`.editor`）のファイル切り替え client。全ページに inline 注入。
const editorClient = readFileSync(
  fileURLToPath(new URL('./src/scripts/editor-client.js', import.meta.url)),
  'utf8',
);

// `:::script` の実行 client（<script type="text/plain" class="run-on-load"> を実行）。
const runScripts = readFileSync(
  fileURLToPath(new URL('./src/scripts/run-scripts.js', import.meta.url)),
  'utf8',
);

// `:::::platform`（Office マクロ系の Excel ／ スプレッドシート切り替え）の client。全ページに inline 注入。
// 使わないスタックでも、`.platform` が無いページでは何もしない。
const platformClient = readFileSync(
  fileURLToPath(new URL('./src/scripts/platform-client.js', import.meta.url)),
  'utf8',
);

// `::::sheetdemo` / `::sheetcode` のシート表示（実行・リセット・数式バー）の client。全ページに inline 注入。
const sheetClient = readFileSync(
  fileURLToPath(new URL('./src/scripts/sheet-client.js', import.meta.url)),
  'utf8',
);

// `::::debugdemo` のデバッガーの操作（1 手ずつ進める）の client。全ページに inline 注入。
const debugClient = readFileSync(
  fileURLToPath(new URL('./src/scripts/debug-client.js', import.meta.url)),
  'utf8',
);

// ```mermaid の図（remark-mermaid.mjs が <pre class="mermaid"> にしたもの）を描く client。全ページに inline 注入。
const mermaidClient = readFileSync(
  fileURLToPath(new URL('./src/scripts/mermaid-client.js', import.meta.url)),
  'utf8',
);

// `::preview` のライブプレビュー再読み込みボタンの client。全ページに inline 注入。
const previewClient = readFileSync(
  fileURLToPath(new URL('./src/scripts/preview-client.js', import.meta.url)),
  'utf8',
);

/**
 * カスタム callout（remark-callout.mjs）を Starlight 標準の asides より「前」に
 * 登録するためのインライン統合。Starlight は astro:config:setup で自身の remark
 * プラグインを processor へ push するため、それより先に走るこの統合で push して
 * おくことで、`:::danger` の名前衝突を Starlight に横取りされる前に解消する。
 * （directive のパース拡張は Starlight 側の remark-directive が供給するので、ここでは
 *  変換プラグインだけ登録すればよい。）
 */
function calloutIntegration() {
  return {
    name: 'handson-callout',
    hooks: {
      'astro:config:setup': ({ config }) => {
        config.markdown.processor?.options.remarkPlugins.push(remarkCallout);
        // `:::questions` の変換。名前衝突は無いので順序は問わない。
        config.markdown.processor?.options.remarkPlugins.push(remarkQuestions);
        // `:::download` を大きなダウンロードボタンに変換。名前衝突なし。
        config.markdown.processor?.options.remarkPlugins.push(remarkDownload);
        // `::::editor` を簡易エディタ UI（<section class="editor">）に変換。
        config.markdown.processor?.options.remarkPlugins.push(remarkEditor);
        // `:::script` を「表示＋このページで実行」に変換。
        config.markdown.processor?.options.remarkPlugins.push(remarkScript);
        // `:::code{filepath=... offset=...}` をファイル名 + 行番号つきコードに変換。
        config.markdown.processor?.options.remarkPlugins.push(remarkCode);
        // `:::faq` を開いて読む「よくある質問」（<details>）に変換。名前衝突なし。
        config.markdown.processor?.options.remarkPlugins.push(remarkFaq);
        // `:::::platform` を Excel ／ スプレッドシートの切り替えタブに変換。名前衝突なし。
        config.markdown.processor?.options.remarkPlugins.push(remarkPlatform);
        // `::::sheetcode`（sync 時に `::sheetcode` から生成）をコードとシートの横並びに変換。
        config.markdown.processor?.options.remarkPlugins.push(remarkSheetcode);
        // `::::cards` / `:::card` を、カード全体が 1 つのリンクのカード一覧に変換（コラムの一覧など）。名前衝突なし。
        config.markdown.processor?.options.remarkPlugins.push(remarkCards);
        // ```mermaid を Expressive Code より先に <pre class="mermaid"> に置き換える（図はブラウザで描く）。
        config.markdown.processor?.options.remarkPlugins.push(remarkMermaid);
      },
    },
  };
}

export default defineConfig({
  site: 'https://seekseep.github.io',
  base: '/webapp-handson-2025',
  trailingSlash: 'always',
  markdown: {
    rehypePlugins: [
      [
        rehypeExternalLinks,
        {
          target: '_blank',
          rel: ['noopener', 'noreferrer'],
          // 外部リンクであることを示すアイコン用のクラス。装飾は external-links.css 側で付ける。
          properties: { class: 'external-link' },
        },
      ],
    ],
  },
  integrations: [
    // dev 中に sections/**・README.md を監視して src/content/docs を再生成（HMR 用）。
    lectureSync(),
    // starlight より前に登録して、callout 変換を asides より先に走らせる。
    calloutIntegration(),
    starlight({
      title: 'Webアプリ開発の基本を学ぶハンズオン',
      description: 'React と Express を使って Web アプリ開発の基本を学ぶ',
      customCss: [
        './src/styles/readability.css',
        './src/styles/external-links.css',
        './src/styles/callouts.css',
        './src/styles/quiz.css',
        './src/styles/download.css',
        './src/styles/editor.css',
        './src/styles/code.css',
        './src/styles/faq.css',
        './src/styles/platform.css',
        './src/styles/sheet.css',
        './src/styles/gbrowser.css',
        './src/styles/debug.css',
        './src/styles/cards.css',
        './src/styles/mermaid.css',
      ],
      // `:::code` が付けた startLineNumber / startNewLineNumber を読んで
      // ガターに行番号を出す自作プラグイン。それ以外のコードブロックには何もしない。
      expressiveCode: {
        plugins: [ecLineNumbers()],
      },
      head: [
        // ◯✕クイズの client スクリプトを全ページに注入する。
        { tag: 'script', content: quizClient },
        // 簡易エディタ UI のファイル切り替え client。
        { tag: 'script', content: editorClient },
        // `:::script` の実行 client。
        { tag: 'script', content: runScripts },
        // `::preview` の再読み込みボタン client。
        { tag: 'script', content: previewClient },
        // Excel ／ スプレッドシート切り替えの client。
        { tag: 'script', content: platformClient },
        // `::::sheetdemo` / `::sheetcode` のシート表示の client。
        { tag: 'script', content: sheetClient },
        // `::::debugdemo` のデバッガーの操作の client。
        { tag: 'script', content: debugClient },
        // Mermaid の図を描く client。
        { tag: 'script', content: mermaidClient },
      ],
      defaultLocale: 'root',
      locales: {
        root: { label: '日本語', lang: 'ja' },
      },
      social: [
        { icon: 'github', label: 'GitHub', href: repoUrl },
      ],
      sidebar: [
        { label: 'はじめに', link: '/' },
        // レクチャーのセクションを追加したらここに足す。
        // Starlight v0.39+ では autogenerate を items 配列に入れる（label と autogenerate を同階層に書けない）。
        { label: '00. 環境構築', items: [{ autogenerate: { directory: '00-setup' } }] },
        { label: '01. React を使ったクライアント開発', items: [{ autogenerate: { directory: '01-react-basic' } }] },
        { label: '02. Express を使った Web API 開発', items: [{ autogenerate: { directory: '02-express-basic' } }] },
        { label: '03. クライアントと Web API の連携', items: [{ autogenerate: { directory: '03-cooperation' } }] },
        { label: '04. 顧客管理アプリの開発（フロントエンド版）', items: [{ autogenerate: { directory: '04-practice-only-frontend' } }] },
        { label: '05. 顧客管理アプリの開発（完全版）', items: [{ autogenerate: { directory: '05-practice-full-stack' } }] },
        // その他のハンズオンの一覧（sections/PAST-HANDSON.md）。セクションを足したら、この上に足す。
        { label: 'その他のハンズオン', link: '/past-handson/' },
      ],
      editLink: {
        baseUrl: `${repoUrl}/edit/main/`,
      },
      lastUpdated: true,
    }),
  ],
});
