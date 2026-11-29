// `<pre class="mermaid">`（remark-mermaid.mjs が作る）を図にする client。全ページに inline 注入する。
// Mermaid は大きいので、図のあるページでだけ CDN（jsDelivr）から読み込む。
// 明暗のテーマは Starlight の <html data-theme> に合わせ、切り替えたら描き直す。
const MERMAID_URL = 'https://cdn.jsdelivr.net/npm/mermaid@12.3.0/dist/mermaid.esm.min.mjs';

async function renderMermaid() {
  const nodes = [...document.querySelectorAll('pre.mermaid')];
  if (nodes.length === 0) return;
  for (const node of nodes) {
    if (!node.dataset.source) node.dataset.source = node.textContent;
    node.removeAttribute('data-processed');
    node.textContent = node.dataset.source;
  }
  const { default: mermaid } = await import(MERMAID_URL);
  const dark = document.documentElement.dataset.theme === 'dark';
  mermaid.initialize({ startOnLoad: false, theme: dark ? 'dark' : 'default' });
  await mermaid.run({ nodes });
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', renderMermaid);
} else {
  renderMermaid();
}

new MutationObserver(() => renderMermaid()).observe(document.documentElement, {
  attributes: true,
  attributeFilter: ['data-theme'],
});
