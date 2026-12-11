# Portfolio (Vite + React + TypeScript)

npm install
npm run dev      # local preview
npm run build    # outputs dist/ — deploy to Vercel, Netlify or Cloudflare Pages

## Editing content
- Projects: src/content/projects.ts (title, client, role, year, runtime, description, cover, video)
- Name, about, contact, room image, colours: src/content/site.ts
- Media files: drop into public/media/ and reference as "/media/your-file.jpg"

On Vercel/Netlify, add a rewrite of all routes to /index.html so /work/... links work on refresh.
