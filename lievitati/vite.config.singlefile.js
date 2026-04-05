import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { viteSingleFile } from 'vite-plugin-singlefile'

// Post-build: convert <script type="module" crossorigin> to plain <script>
// so the single HTML file works on file:// URLs (Chrome blocks ES modules on file://)
function stripModuleScript() {
  return {
    name: 'strip-module-script',
    enforce: 'post',
    generateBundle(_, bundle) {
      for (const file of Object.values(bundle)) {
        if (file.type === 'asset' && file.fileName.endsWith('.html')) {
          file.source = file.source
            .replace(/<script type="module" crossorigin>/g, '<script>')
            .replace(/<script type="module">/g, '<script>')
            // Remove modulepreload polyfill — calls fetch() which crashes on file://
            .replace(/\(function\(\)\{const \w+=document\.createElement\("link"\)\.relList[\s\S]*?\}\)\(\);/, '')
            // Remove apple-touch-icon (points to missing file in standalone HTML)
            .replace(/\s*<link rel="apple-touch-icon"[^>]*>\s*/g, '\n');
        }
      }
    },
  }
}

export default defineConfig({
  plugins: [react(), viteSingleFile(), stripModuleScript()],
  build: {
    outDir: 'dist-single',
    assetsInlineLimit: 100000,
  },
})
