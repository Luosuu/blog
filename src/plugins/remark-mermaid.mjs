function walk(node, visitor) {
  visitor(node);
  if (Array.isArray(node.children)) {
    for (const child of node.children) {
      walk(child, visitor);
    }
  }
}

/**
 * Converts fenced ```mermaid code blocks into <pre class="mermaid"> elements
 * before rehype-expressive-code runs. Works in both .md and .mdx files.
 */
export function remarkMermaid() {
  return (tree) => {
    walk(tree, (node) => {
      if (node.type === 'code' && node.lang === 'mermaid') {
        const source = node.value;
        node.type = 'mermaid';
        delete node.lang;
        delete node.meta;
        node.data = {
          hName: 'pre',
          hProperties: { className: ['mermaid'] },
          hChildren: [{ type: 'text', value: source }],
        };
      }
    });
  };
}
