# ZYFROST — Frozen Division

Interactive digital fashion campaign website for **ZYFROST** (`@zyfrost.dxb` — Streetwear Mfg. Est. 2000, Frozen Division, Dubai).

## Tech Stack
- **Next.js 15** (App Router, Static Export) + **React 19** + **TypeScript**
- **Tailwind CSS v4**
- **Three.js** + **React Three Fiber** + **Custom GLSL Shaders** (5-layer isometric craft architecture & diamond-glint atmosphere)
- **GSAP + ScrollTrigger** & **Lenis** smooth scrolling
- **Framer Motion** interactive transitions, drawers, and modals
- **Cloudflare Workers Static Assets** deployment (`wrangler.jsonc`)

## Development
```bash
npm install
npm run dev
```

## Production Build & Cloudflare Workers Deployment
```bash
npm run build
npx wrangler deploy
```
