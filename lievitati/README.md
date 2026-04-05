# Lievitati — Calcolatore Impasti

PWA per il calcolo di impasti lievitati: 24 ricette con lievitazione dinamica, temperature, cottura e formatura.

## Setup

```bash
npm install
npm run dev       # dev server su localhost:5173
npm run build     # output in dist/
npm run preview   # anteprima produzione
```

## Icone PWA

Servono `icon-192.png` e `icon-512.png` in `public/`. Per generarle dal SVG:

```bash
# con sharp-cli
npx sharp-cli -i public/icon.svg -o public/icon-192.png resize 192 192
npx sharp-cli -i public/icon.svg -o public/icon-512.png resize 512 512

# oppure con ImageMagick
convert public/icon.svg -resize 192x192 public/icon-192.png
convert public/icon.svg -resize 512x512 public/icon-512.png

# oppure usa https://realfavicongenerator.net con il SVG
```

## Deploy

### Vercel (zero config)
```bash
npm i -g vercel
vercel          # segui il wizard, seleziona Vite come framework
```

### Cloudflare Pages
```bash
npx wrangler pages deploy dist/
```

### Self-hosted (Nginx)
```bash
npm run build

# copia dist/ sul server, poi in nginx:
server {
    listen 443 ssl http2;
    server_name lievitati.tuodominio.it;
    root /var/www/lievitati;
    index index.html;

    # SPA fallback
    location / {
        try_files $uri $uri/ /index.html;
    }

    # cache aggressiva per assets con hash
    location /assets/ {
        expires 1y;
        add_header Cache-Control "public, immutable";
    }

    # service worker: no cache
    location /sw.js {
        add_header Cache-Control "no-cache";
    }
}
```

**Nota**: la PWA richiede HTTPS per il service worker. Su self-hosted usa certbot.

### GitHub Pages
```bash
# In vite.config.js aggiungi: base: '/lievitati/'
# Poi:
npm run build
npx gh-pages -d dist
```

## Struttura

```
├── index.html          # entry con meta PWA, viewport, safe-area
├── vite.config.js      # Vite + vite-plugin-pwa (manifest + workbox)
├── public/
│   ├── icon.svg        # sorgente icona
│   ├── icon-192.png    # genera da SVG
│   └── icon-512.png    # genera da SVG
└── src/
    ├── main.jsx        # entry React
    └── App.jsx         # app completa (24 ricette + engine)
```

## PWA features

- **Installabile**: banner "Aggiungi a Home" su tutti i browser moderni
- **Offline**: service worker Workbox cachea tutto (inclusi Google Fonts)
- **Standalone**: niente barra browser, si comporta come app nativa
- **Safe-area**: supporto notch (iPhone) e barra navigazione Android
- **Responsive**: layout 520px max con scroll orizzontale prodotti
