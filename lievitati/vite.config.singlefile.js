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
          let src = file.source;
          // Remove apple-touch-icon (points to missing file in standalone HTML)
          src = src.replace(/\s*<link rel="apple-touch-icon"[^>]*>\s*/g, '\n');
          // Extract the inlined script from <head>, strip module attrs
          const scriptRe = /<script type="module"[^>]*>([\s\S]*?)<\/script>/;
          const scriptMatch = src.match(scriptRe);
          if (scriptMatch) {
            // Remove script from its current position (in <head>)
            src = src.replace(scriptRe, '');
            // Remove modulepreload polyfill — calls fetch() which crashes on file://
            let code = scriptMatch[1].replace(/\(function\(\)\{const \w+=document\.createElement\("link"\)\.relList[\s\S]*?\}\)\(\);/, '');
            // Insert script right before </body> so DOM is ready
            src = src.replace('</body>', '<script>' + code + '<\/script>\n</body>');
          }
          file.source = src;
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
