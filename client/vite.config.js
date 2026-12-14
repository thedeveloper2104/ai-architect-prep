import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { marked } from 'marked';
import path from 'path';

/* Parse the small YAML frontmatter block used by study content. */
function parseFrontmatter(source) {
  const match = source.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?/);
  if (!match) return { data: {}, content: source };

  const data = {};
  for (const line of match[1].split(/\r?\n/)) {
    const idx = line.indexOf(':');
    if (idx === -1) continue;
    const key = line.slice(0, idx).trim();
    let value = line.slice(idx + 1).trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }
    if (/^-?\d+(\.\d+)?$/.test(value)) value = Number(value);
    data[key] = value;
  }

  return { data, content: source.slice(match[0].length) };
}

/* Compile .md imports to { frontmatter, default: html } so pages can
   import markdown eagerly via import.meta.glob. `?raw` imports are skipped. */
function markdownFrontmatter() {
  return {
    name: 'markdown-frontmatter',
    enforce: 'pre',
    transform(code, id) {
      if (!id.endsWith('.md') || id.includes('?')) return null;
      const { data, content } = parseFrontmatter(code);
      const html = marked.parse(content);
      return {
        code: `export const frontmatter = ${JSON.stringify(data)};\nexport default ${JSON.stringify(html)};`,
        map: null
      };
    }
  };
}

export default defineConfig({
  plugins: [markdownFrontmatter(), react()],
  root: path.resolve(__dirname),
  build: {
    outDir: path.resolve(__dirname, 'dist'),
    emptyOutDir: true,
    sourcemap: false
  },
  server: {
    port: 5173,
    open: false
  }
});
