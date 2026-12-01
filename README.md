# Notes & Systems (`luosuu.github.io/blog`)

Interactive technical blog built with **Astro**, **MDX**, **React islands**, **Expressive Code**, **Mermaid**, and **KaTeX**, with an editorial design inspired by Thinking Machines Lab.

## Local Development

```bash
npm install
npm run dev
```

Open `http://localhost:4321/blog/`.

## Writing a Post

Add a `.md` or `.mdx` file in `src/content/posts/`:

- **Code blocks:** Standard fenced code blocks with optional `title="file.py"` and line highlights (`{3-5}`).
- **Mermaid diagrams:** Standard fenced ```` ```mermaid ```` blocks (lazy-loaded on client only when present, synced with light/dark theme).
- **Math:** Inline `$...$` and display `$$...$$` rendered at build time with KaTeX.
- **Sidenotes & Figures (in `.mdx`):** Import `<Sidenote>` or `<Figure>` from `../../components/`.
- **Interactive widgets (in `.mdx`):** Import any React component and hydrate it with `client:visible` or `client:load`.

## First-Time GitHub Pages Setup

1. Create a public repository named **`blog`** under `Luosuu` (`https://github.com/Luosuu/blog`).
2. Commit and push:
   ```bash
   git add .
   git commit -m "Initial Astro blog setup"
   git remote add origin https://github.com/Luosuu/blog.git
   git push -u origin main
   ```
3. In **GitHub → Settings → Pages**, set **Build and deployment → Source** to **GitHub Actions**.
4. Once the workflow completes, the blog is live at `https://luosuu.github.io/blog/`.
