/**
 * ```mermaid のコードブロックを `<pre class="mermaid">` に変換する remark プラグイン。
 *
 * このリポジトリの本文は、図を Mermaid で書いている（GitHub ではそのまま図になる）。
 * サイトでは Expressive Code がコードとして描いてしまうので、その手前で生の HTML に置き換え、
 * ブラウザで src/scripts/mermaid-client.js が図にする。中身はエスケープして入れる。
 */

function visit(node, callback) {
  if (!node || !Array.isArray(node.children)) return;
  node.children.forEach((child, i) => {
    callback(child, i, node);
    visit(child, callback);
  });
}

function escapeHtml(s) {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

export default function remarkMermaid() {
  return (tree) => {
    visit(tree, (node, i, parent) => {
      if (node.type !== 'code' || node.lang !== 'mermaid') return;
      parent.children[i] = {
        type: 'html',
        value: `<pre class="mermaid not-content">${escapeHtml(node.value)}</pre>`,
      };
    });
  };
}
