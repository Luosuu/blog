import { defineConfig } from 'astro/config';
import { unified } from '@astrojs/markdown-remark';
import astroExpressiveCode from 'astro-expressive-code';
import mdx from '@astrojs/mdx';
import react from '@astrojs/react';
import sitemap from '@astrojs/sitemap';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';
import { remarkMermaid } from './src/plugins/remark-mermaid.mjs';

export default defineConfig({
  site: 'https://luosuu.github.io',
  base: '/blog',
  trailingSlash: 'always',
  integrations: [
    astroExpressiveCode({
      themes: ['github-light', 'github-dark'],
      useDarkModeMediaQuery: true,
      themeCssSelector: (theme) =>
        `:has(> head > meta[name="color-scheme"][content="${theme.type}"])`,
      styleOverrides: {
        borderRadius: '0.45rem',
        borderWidth: '1px',
        codeFontFamily: "'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, monospace",
        codeFontSize: '13px',
        codeLineHeight: '1.5',
        codePaddingBlock: '1rem',
        codePaddingInline: '1.15rem',
        uiFontFamily: "'Inter', -apple-system, BlinkMacSystemFont, sans-serif",
        uiFontSize: '12px',
        frames: {
          shadowColor: 'transparent',
          frameBoxShadowCssValue: 'none',
        },
      },
    }),
    mdx(),
    react(),
    sitemap(),
  ],
  markdown: {
    processor: unified({
      remarkPlugins: [remarkMermaid, remarkMath],
      rehypePlugins: [rehypeKatex],
    }),
  },
});
