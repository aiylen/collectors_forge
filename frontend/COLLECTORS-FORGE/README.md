# Collectors Forge — React Vite Project

A 90s neon retro cyberpunk collectibles platform, converted from HTML/CSS/Bootstrap to React + Vite.

## Quick Start

```bash
npm install
npm run dev
```

Then open http://localhost:5173

## Build for Production

```bash
npm run build
npm run preview
```

## Project Structure

```
collectors-forge/
├── index.html                  # Vite entry point (CDN links: Bootstrap, AOS, Fonts, FontAwesome)
├── vite.config.js
├── package.json
└── src/
    ├── main.jsx                # React root
    ├── App.jsx                 # BrowserRouter + Routes + Layout shell
    ├── styles/
    │   └── global.css          # All original CSS (variables, animations, components)
    ├── data/
    │   └── collectibles.js     # All collectible data arrays
    ├── components/
    │   ├── Navbar.jsx          # Sticky nav with React Router Links
    │   ├── Footer.jsx          # Footer with nav links
    │   ├── AuthModal.jsx       # Login/Register modal (Bootstrap modal)
    │   ├── CustomCursor.jsx    # Animated custom cursor (useEffect)
    │   ├── ParticleCanvas.jsx  # Canvas particle system (useEffect)
    │   ├── CollectibleCard.jsx # Single collectible card with rarity bar
    │   ├── CollectiblesSection.jsx  # Reusable section wrapper
    │   ├── StatsBand.jsx       # Animated count-up stats
    │   └── Newsletter.jsx      # Newsletter subscribe section
    └── pages/
        ├── Home.jsx            # Full homepage
        ├── Products.jsx        # All collectibles + shop
        ├── About.jsx           # About + community + blog
        └── Contact.jsx         # Contact form + info
```

## Pages & Routes

| Route | Page | Contents |
|-------|------|----------|
| `/` | Home | Hero, ticker, trending, welcome, stats, all 6 collectible sections, leaderboard, collectors, shop, blog, newsletter |
| `/products` | Products | All collectible sections + shop |
| `/about` | About | Story, stats, community spotlight, blog |
| `/contact` | Contact | Contact form + social links |

## Tech Stack

- **React 18** — functional components, hooks
- **Vite 5** — dev server & build
- **React Router v6** — client-side routing
- **Bootstrap 5.3** — via CDN (grid, modal, collapse)
- **AOS 2.3** — scroll animations
- **Font Awesome 6.5** — icons
- **Google Fonts** — Black Ops One, Orbitron, Rajdhani, Share Tech Mono
