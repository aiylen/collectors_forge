import { useState, useEffect } from "react";
import api from "../api/client";
import { useAuth } from "../context/AuthContext";
import LoginToast from "../components/LoginToast";
import Toast from "../components/Toast";

// ── DATA ──────────────────────────────────────────────────────────────────────
// Used as an offline fallback if the backend isn't reachable
const DEMO_PRODUCTS = [
  {
    id: 1,
    name: "Harry Potter – Hogwarts Legacy GITD",
    series: "Harry Potter",
    price: 4200,
    edition: "1 of 50 Worldwide",
    condition: "Mint in Box",
    img: "",
    badge: "Grail",
    description: "Extremely rare glow-in-the-dark chase variant. Factory sealed, double-boxed. Certificate of authenticity included. PSA graded 9.8.",
  },
  {
    id: 2,
    name: "Frodo Baggins – One Ring Glow Chase",
    series: "Lord of the Rings",
    price: 3750,
    edition: "1 of 75 Worldwide",
    condition: "Mint in Box",
    badge: "Ultra Rare",
    description: "Limited SDCC 2019 exclusive. Glowing One Ring effect. Original SDCC sticker intact. Never removed from box.",
  },
  {
    id: 3,
    name: "Gandalf the White – Metallic LE",
    series: "Lord of the Rings",
    price: 2890,
    edition: "1 of 100",
    condition: "Near Mint",
    badge: "Exclusive",
    description: "Metallic finish limited edition from Fan Expo 2021. Minor shelf wear on outer protector only. Figure and inner box perfect.",
  },
  {
    id: 4,
    name: "Hermione Granger – Flocked Chase",
    series: "Harry Potter",
    price: 1650,
    edition: "Convention Exclusive",
    condition: "Mint in Box",
    badge: "Chase",
    description: "Flocked texture chase variant. WonderCon 2020 sticker. Protective case included. One of the cleanest copies available.",
  },
  {
    id: 5,
    name: "Aragorn – GITD Diamond Edition",
    series: "Lord of the Rings",
    price: 5200,
    edition: "1 of 25 Worldwide",
    condition: "Mint in Box",
    badge: "Grail",
    description: "Diamond glitter + glow-in-dark dual-effect. Rarest LOTR pop in existence. Comes with custom acrylic display case and COA.",
  },
  {
    id: 6,
    name: "Dobby – Chrome Silver Variant",
    series: "Harry Potter",
    price: 980,
    edition: "Amazon Exclusive",
    condition: "Mint in Box",
    badge: "Exclusive",
    description: "Amazon exclusive chrome finish. Still sealed in Amazon mailer. Original order receipt included.",
  },
];

const BADGE_COLORS = {
  Grail: "#ff2d78",
  "Ultra Rare": "#a855f7",
  Exclusive: "#00d4ff",
  Chase: "#ff9900",
  Rare: "#a855f7",
  Vintage: "#f5e642",
  Limited: "#39ff14",
};
const badgeColor = (b) => BADGE_COLORS[b] || "#00d4ff";

const fmt = (n) =>
    new Intl.NumberFormat("en-US", {
        style: "currency",
        currency: "USD",
        maximumFractionDigits: 0
      }).format(n);


// ── STYLES ────────────────────────────────────────────────────────────────────

const CSS = `

.sort-select:focus{
    color:#00f7ff !important;
    border-color:#00f7ff;
    outline:none;
}

.shop-controls{
    display:flex;
    justify-content:flex-end;
    padding:20px;
}

.sort-select{
    background:#111;
    color:#fff;
    border:1px solid #00f7ff;
    border-radius:2px;
    padding:10px 15px;
    cursor:pointer;
}
    
// .shop-controls{

// display:flex;

// justify-content:flex-end;

// padding:20px;
// }

// .sort-select{

// background:#111;

// color:white;

// border:1px solid cyan;

// padding:10px 16px;

// border-radius:8px;
// }
/* ===========================
   SHOP TOP TOOLBAR
=========================== */

.nav{
    display: flex;
    align-items: center;
    justify-content: space-between;

    width: 100%;
    padding: 15px 25px;

    box-sizing: border-box;

    border-bottom: 2px solid #00f7ff;
    background: rgba(0,0,0,.45);

    backdrop-filter: blur(10px);
}

.nav-logo{
    display: flex;
    align-items: center;
}

.nav-right{
    display: flex;
    align-items: center;
    gap: 15px;

    flex-wrap: nowrap;
}

.cart-btn,
.wishlist-nav-btn{

    display: flex;
    align-items: center;
    justify-content: center;

    height: 42px;
    padding: 0 18px;

    border: 1px solid #00f7ff;
    border-radius: 8px;

    background: transparent;
    color: white;

    cursor: pointer;

    transition: .25s;
}

.cart-btn:hover,
.wishlist-nav-btn:hover{

    background: rgba(0,247,255,.15);
    transform: translateY(-2px);
}

.cart-count,
.wishlist-count{

    margin-left: 8px;

    min-width: 20px;
    height: 20px;

    border-radius: 50%;

    display: flex;
    align-items: center;
    justify-content: center;

    font-size: 12px;

    background: #ff0080;
    color: white;
}

.form-input{

    width: 420px;
    max-width: 100%;

    height: 44px;

    padding: 0 15px;

    border-radius: 8px;

    border: 1px solid #00f7ff;

    background: rgba(255,255,255,.06);

    color: white;
}

.form-input:focus{

    outline: none;

    border-color: #00f7ff;

    box-shadow: 0 0 10px rgba(0,247,255,.4);
}

  .shop-page {
    --bg: #050810;
    --surface: #0d1117;
    --card: #111827;
    --border: #1e2d40;
    --cyan: #00d4ff;
    --pink: #ff2d78;
    --purple: #a855f7;
    --gold: #ff9900;
    --text: #e2e8f0;
    --muted: #64748b;
    --font-display: 'Orbitron', monospace;
    --font-body: 'Rajdhani', sans-serif;
    --font-ui: 'Inter', sans-serif;
  }

  .shop-page { background: var(--bg); color: var(--text); font-family: var(--font-body); min-height: 100vh; }

  .cart-btn {
    position: relative; background: none; border: 1px solid var(--cyan);
    color: var(--cyan); padding: 0.4rem 1rem; cursor: pointer;
    font-family: var(--font-display); font-size: 0.75rem; letter-spacing: 1px;
    transition: all 0.2s; border-radius: 2px;
  }
  .cart-btn:hover { background: var(--cyan); color: var(--bg); box-shadow: 0 0 16px var(--cyan); }
  .cart-count {
    position: absolute; top: -8px; right: -8px;
    background: var(--pink); color: #fff; border-radius: 50%;
    width: 18px; height: 18px; font-size: 0.65rem; font-family: var(--font-ui);
    display: flex; align-items: center; justify-content: center; font-weight: 700;
  }

  /* HERO */
  .hero {
    padding: 4rem 2rem 3rem;
    text-align: center;
    background: radial-gradient(ellipse 80% 60% at 50% 0%, rgba(0,212,255,0.06) 0%, transparent 70%);
    border-bottom: 1px solid var(--border);
  }
  .hero-eyebrow {
    font-family: var(--font-display); font-size: 0.65rem; letter-spacing: 4px;
    color: var(--pink); text-transform: uppercase; margin-bottom: 0.75rem;
  }
  .hero-title {
    font-family: var(--font-display); font-size: clamp(1.8rem, 5vw, 3.5rem); font-weight: 900;
    line-height: 1.1; color: var(--text);
    text-shadow: 0 0 40px rgba(0,212,255,0.3);
    margin-bottom: 0.75rem;
  }
  .hero-title .glow { color: var(--cyan); text-shadow: 0 0 30px var(--cyan); }
  .hero-sub { font-size: 1rem; color: var(--muted); max-width: 500px; margin: 0 auto; }

  /* FILTERS */
  .filters {
    display: flex; align-items: center; gap: 0.75rem; padding: 1.25rem 2rem;
    border-bottom: 1px solid var(--border); flex-wrap: wrap;
  }
  .filter-btn {
    background: none; border: 1px solid var(--border); color: var(--muted);
    padding: 0.3rem 0.9rem; cursor: pointer; font-family: var(--font-body);
    font-size: 0.85rem; letter-spacing: 0.5px; border-radius: 2px; transition: all 0.2s;
  }
  .filter-btn:hover { border-color: var(--cyan); color: var(--cyan); }
  .filter-btn.active { border-color: var(--cyan); color: var(--cyan); background: rgba(0,212,255,0.08); }

  /* GRID */
  .shop-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
    gap: 1.5rem; padding: 2rem;
  }

  /* CARD */
  .product-card {
    background: var(--card); border: 1px solid var(--border);
    border-radius: 4px; overflow: hidden; cursor: pointer;
    transition: transform 0.25s, border-color 0.25s, box-shadow 0.25s;
    position: relative;
  }
    /* WISHLIST HEART */
  .heart-btn {
  padding: 0;
  display: grid;
  place-items: center;
  line-height: 9;
  position: absolute;
  top: 7%;
  right: 10%;
  transform: translate(50%, -50%);
  width: 38px;
  height: 38px;
  border: 1px solid var(--border);
  border-radius: 50%;
  background: rgba(5, 8, 16, 0.88);
  color: var(--muted);
  font-size: 1.35rem;
  line-height: 1;
  cursor: pointer;
  z-index: 5;
  display: grid;
  place-items: center;
  transition: transform 0.2s, color 0.2s, border-color 0.2s;
}

  .heart-btn:hover {
  transform: translate(50%, -50%) scale(1.12);
  color: var(--cyan);
  border-color: var(--cyan);
}

.heart-btn.active {
  color: #ff3b6b;
  border-color: #ff3b6b;
}
  .wishlist-nav-btn {
  position: relative;
  width: 42px;
  height: 42px;
  border: 1px solid var(--border);
  background: transparent;
  color: #ff3b6b;
  font-size: 1.25rem;
  cursor: pointer;
}

.wishlist-count {
  position: absolute;
  top: -8px;
  right: -8px;
  min-width: 18px;
  height: 18px;
  border-radius: 50%;
  display: grid;
  place-items: center;
  background: #ff3b6b;
  color: white;
  font-size: 0.7rem;
}

.wishlist-panel {
  position: fixed;
  top: 80px;
  right: 20px;
  width: 340px;
  max-height: 70vh;
  overflow-y: auto;
  padding: 18px;
  z-index: 100;
  background: rgba(5, 8, 16, 0.97);
  border: 1px solid var(--cyan);
  box-shadow: 0 0 30px rgba(0, 212, 255, 0.2);
}

.wishlist-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  border-bottom: 1px solid var(--border);
  padding-bottom: 12px;
  margin-bottom: 12px;
}

.wishlist-header button,
.wishlist-remove {
  background: transparent;
  border: 0;
  color: #ff3b6b;
  cursor: pointer;
  font-size: 1.1rem;
}

.wishlist-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 10px 0;
  border-bottom: 1px solid var(--border);
}

.wishlist-item img {
  width: 52px;
  height: 52px;
  object-fit: cover;
}

  .wishlist-item div {
    flex: 1;
  }

  .wishlist-item p {
    margin: 4px 0 0;
    color: var(--cyan);
  }

  .wishlist-empty {
    color: var(--muted);
    text-align: center;
    padding: 20px 0;
  }

  .product-card:hover {
    transform: translateY(-4px);
    border-color: var(--cyan);
    box-shadow: 0 0 24px rgba(0,212,255,0.15), 0 8px 32px rgba(0,0,0,0.4);
  }
  .card-img-wrap { position: relative; overflow: hidden; aspect-ratio: 1; background: #0a0f1a; }
  .card-img { width: 100%; height: 100%; object-fit: cover; transition: transform 0.4s; }
  .product-card:hover .card-img { transform: scale(1.06); }
  .card-badge {
    position: absolute; top: 10px; left: 10px;
    font-family: var(--font-display); font-size: 0.6rem; letter-spacing: 1px;
    padding: 3px 8px; border-radius: 2px; font-weight: 700; text-transform: uppercase;
  }
  .card-edition {
    position: absolute; bottom: 8px; right: 8px;
    font-family: var(--font-ui); font-size: 0.65rem; color: var(--muted);
    background: rgba(5,8,16,0.8); padding: 2px 6px; border-radius: 2px;
  }
  .card-body { padding: 1rem; }
  .card-series { font-size: 0.7rem; letter-spacing: 2px; text-transform: uppercase; color: var(--purple); margin-bottom: 0.3rem; font-family: var(--font-display); }
  .card-name { font-size: 1rem; font-weight: 600; line-height: 1.3; margin-bottom: 0.5rem; color: var(--text); }
  .card-condition { font-size: 0.75rem; color: var(--muted); margin-bottom: 0.75rem; }
  .card-footer { display: flex; align-items: center; justify-content: space-between; }
  .card-price { font-family: var(--font-display); font-size: 1.1rem; font-weight: 700; color: var(--gold); }
  .card-atc {
    background: none; border: 1px solid var(--cyan); color: var(--cyan);
    padding: 0.35rem 0.75rem; cursor: pointer; font-family: var(--font-display);
    font-size: 0.65rem; letter-spacing: 1px; border-radius: 2px; transition: all 0.2s;
  }
  .card-atc:hover { background: var(--cyan); color: var(--bg); box-shadow: 0 0 12px var(--cyan); }

  /* PRODUCT DETAIL OVERLAY */
  .overlay-bg {
    position: fixed; inset: 0; z-index: 200;
    background: rgba(5,8,16,0.85); backdrop-filter: blur(6px);
    display: flex; align-items: center; justify-content: center; padding: 1rem;
    animation: fadeIn 0.2s ease;
  }
  @keyframes fadeIn { from { opacity: 0 } to { opacity: 1 } }
  @keyframes slideUp { from { opacity: 0; transform: translateY(24px) } to { opacity: 1; transform: translateY(0) } }
  .detail-panel {
    background: var(--surface); border: 1px solid var(--cyan);
    box-shadow: 0 0 60px rgba(0,212,255,0.12);
    border-radius: 4px; max-width: 820px; width: 100%;
    max-height: 90vh; overflow-y: auto; animation: slideUp 0.3s ease;
    display: grid; grid-template-columns: 1fr 1fr;
  }
  @media (max-width: 640px) { .detail-panel { grid-template-columns: 1fr; } }
  .detail-img { width: 100%; aspect-ratio: 1; object-fit: cover; }
  .detail-body { padding: 2rem; display: flex; flex-direction: column; gap: 1rem; }

  /* Compact single-column modal — used for Message Seller, not the 2-col detail-panel grid */
  .compact-modal-panel {
    background: var(--surface); border: 1px solid var(--cyan);
    box-shadow: 0 0 60px rgba(0,212,255,0.12);
    border-radius: 4px; width: 100%; max-width: 440px;
    max-height: 90vh; overflow-y: auto; animation: slideUp 0.3s ease;
    padding: 2rem;
  }
  .detail-series { font-family: var(--font-display); font-size: 0.65rem; color: var(--purple); letter-spacing: 2px; text-transform: uppercase; }
  .detail-name { font-size: 1.4rem; font-weight: 700; line-height: 1.2; }
  .detail-price { font-family: var(--font-display); font-size: 1.8rem; color: var(--gold); }
  .detail-meta { font-size: 0.8rem; color: var(--muted); line-height: 1.8; }
  .detail-desc { font-size: 0.9rem; color: var(--text); line-height: 1.6; }
  .detail-qty { display: flex; align-items: center; gap: 0.75rem; }
  .qty-btn {
    background: var(--border); border: none; color: var(--text);
    width: 32px; height: 32px; cursor: pointer; font-size: 1.1rem;
    display: flex; align-items: center; justify-content: center; border-radius: 2px;
    transition: background 0.2s;
  }
  .qty-btn:hover { background: var(--cyan); color: var(--bg); }
  .qty-num { font-family: var(--font-display); font-size: 1rem; min-width: 24px; text-align: center; }
  .detail-atc {
    background: var(--cyan); color: var(--bg); border: none;
    padding: 0.75rem 1.5rem; cursor: pointer; font-family: var(--font-display);
    font-size: 0.8rem; letter-spacing: 2px; border-radius: 2px; font-weight: 700;
    transition: all 0.2s; box-shadow: 0 0 20px rgba(0,212,255,0.3);
  }
  .detail-atc:hover { box-shadow: 0 0 36px rgba(0,212,255,0.6); transform: translateY(-1px); }
  .close-btn {
    position: absolute; top: 1rem; right: 1rem;
    background: none; border: 1px solid var(--border); color: var(--muted);
    width: 32px; height: 32px; cursor: pointer; font-size: 1.2rem;
    display: flex; align-items: center; justify-content: center; border-radius: 2px;
    transition: all 0.2s; z-index: 10;
  }
  .close-btn:hover { border-color: var(--pink); color: var(--pink); }

  /* CART DRAWER */
  .cart-overlay { position: fixed; inset: 0; z-index: 300; display: flex; justify-content: flex-end; }
  .cart-backdrop { position: absolute; inset: 0; background: rgba(5,8,16,0.6); }
  .cart-drawer {
    position: relative; width: min(420px, 100vw);
    background: var(--surface); border-left: 1px solid var(--cyan);
    display: flex; flex-direction: column; height: 100vh;
    animation: slideRight 0.3s ease;
  }
  @keyframes slideRight { from { transform: translateX(100%) } to { transform: translateX(0) } }
  .cart-header {
    padding: 1.25rem 1.5rem; border-bottom: 1px solid var(--border);
    display: flex; align-items: center; justify-content: space-between;
  }
  .cart-title { font-family: var(--font-display); font-size: 0.9rem; color: var(--cyan); letter-spacing: 2px; }
  .cart-items { flex: 1; overflow-y: auto; padding: 1rem 1.5rem; display: flex; flex-direction: column; gap: 1rem; }
  .cart-empty { text-align: center; padding: 3rem 1rem; color: var(--muted); font-size: 0.9rem; }
  .cart-item {
    display: grid; grid-template-columns: 64px 1fr auto;
    gap: 0.75rem; align-items: start;
    padding-bottom: 1rem; border-bottom: 1px solid var(--border);
  }
  .ci-img { width: 64px; height: 64px; object-fit: cover; border-radius: 2px; border: 1px solid var(--border); }
  .ci-name { font-size: 0.85rem; font-weight: 600; line-height: 1.3; margin-bottom: 0.25rem; }
  .ci-price { font-family: var(--font-display); font-size: 0.8rem; color: var(--gold); }
  .ci-qty { display: flex; align-items: center; gap: 0.4rem; margin-top: 0.4rem; }
  .ci-qty-btn {
    background: var(--border); border: none; color: var(--text);
    width: 22px; height: 22px; cursor: pointer; font-size: 0.85rem;
    display: flex; align-items: center; justify-content: center; border-radius: 2px;
  }
  .ci-qty-btn:hover { background: var(--cyan); color: var(--bg); }
  .ci-qty-num { font-size: 0.8rem; min-width: 20px; text-align: center; }
  .ci-remove { background: none; border: none; color: var(--muted); cursor: pointer; font-size: 1rem; padding: 2px; transition: color 0.2s; line-height: 1; }
  .ci-remove:hover { color: var(--pink); }
  .cart-footer { padding: 1.25rem 1.5rem; border-top: 1px solid var(--border); display: flex; flex-direction: column; gap: 0.75rem; }
  .cart-row { display: flex; justify-content: space-between; font-size: 0.85rem; color: var(--muted); }
  .cart-row.total { font-family: var(--font-display); font-size: 1rem; color: var(--text); }
  .checkout-btn {
    background: var(--pink); color: #fff; border: none;
    padding: 0.85rem; cursor: pointer; font-family: var(--font-display);
    font-size: 0.8rem; letter-spacing: 2px; border-radius: 2px; font-weight: 700;
    transition: all 0.2s; box-shadow: 0 0 20px rgba(255,45,120,0.3);
  }
  .checkout-btn:hover { box-shadow: 0 0 36px rgba(255,45,120,0.6); transform: translateY(-1px); }

  /* CHECKOUT */

  /* Responsive: cart drawer & wishlist on small screens */
  @media (max-width: 700px) {
    .cart-overlay { justify-content: center; }
    .cart-drawer {
      width: 100vw; max-width: 100%; height: 100vh; border-left: none; border-top: 1px solid var(--border);
      position: fixed; right: 0; top: 0; box-shadow: none; border-radius: 0;
      animation: slideRight 0.18s ease;
    }
    .cart-backdrop { background: rgba(5,8,16,0.7); }
    .cart-items { padding: 1rem; }

    .wishlist-panel {
      left: 10px; right: 10px; top: 90px; width: auto; max-width: calc(100% - 20px);
      max-height: 55vh; padding: 12px; border-radius: 6px;
    }
    .wishlist-panel .wishlist-header { padding-bottom: 8px; }
  }
  .checkout-page {
    max-width: 1200px; margin: 0 auto; padding: 2rem;
    display: grid; grid-template-columns: 1fr 320px; gap: 1rem; align-items: start;
  }
  /* Left column stacks sections; right column holds order summary */
  .checkout-page > div:first-child { display: flex; flex-direction: column; gap: 1.25rem; }
  /* Limit left column section width so contact form isn't too wide */
  .checkout-page > div:first-child .checkout-section { max-width: 900px; margin-right: 0; }
  @media (max-width: 1100px) {
    .checkout-page { grid-template-columns: 1fr 360px; padding: 1.5rem; gap: 1.25rem; }
  }
  @media (max-width: 900px) {
    .checkout-page { grid-template-columns: 1fr; padding: 1.25rem; gap: 1.25rem; }
    .order-summary { position: static; }
  }
  @media (max-width: 640px) {
    .checkout-page { padding: 1rem; }
    .checkout-section { padding: 1rem; }
    .form-grid { grid-template-columns: 1fr; }
    .coupon-row { flex-direction: column; }
    .coupon-apply { width: 100%; }
    .delivery-opt { align-items: flex-start; }
    .delivery-label { line-height: 1.35; }
    .order-summary { padding: 1rem; }
    .order-item { flex-wrap: wrap; }
    .order-item-price { margin-left: auto; }
  }
  .checkout-section { background: var(--card); border: 1px solid var(--border); border-radius: 4px; padding: 1.5rem; margin-bottom: 1.5rem; }
  .section-title { font-family: var(--font-display); font-size: 0.75rem; color: var(--cyan); letter-spacing: 3px; text-transform: uppercase; margin-bottom: 1.25rem; }
  .form-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 0.75rem; }
  .form-full { grid-column: 1 / -1; }
  .form-group { display: flex; flex-direction: column; gap: 0.3rem; }
  .form-label { font-size: 0.75rem; color: var(--muted); letter-spacing: 0.5px; font-family: var(--font-ui); }
  .form-input {
    background: var(--surface); border: 1px solid var(--border); color: var(--text);
    padding: 0.6rem 0.75rem; font-family: var(--font-body); font-size: 0.9rem;
    border-radius: 2px; outline: none; transition: border-color 0.2s;
    width: 100%; box-sizing: border-box; min-width: 0;
  }
  .form-input:focus { border-color: var(--cyan); box-shadow: 0 0 8px rgba(0,212,255,0.15); }
  .delivery-options { display: flex; flex-direction: column; gap: 0.5rem; }
  .delivery-opt {
    display: flex; align-items: center; gap: 0.75rem; padding: 0.75rem;
    border: 1px solid var(--border); border-radius: 2px; cursor: pointer;
    transition: border-color 0.2s;
  }
  .delivery-opt.selected { border-color: var(--cyan); background: rgba(0,212,255,0.05); }
  .delivery-opt input { accent-color: var(--cyan); }
  .delivery-label { font-size: 0.9rem; }
  .delivery-price { margin-left: auto; font-family: var(--font-display); font-size: 0.8rem; color: var(--gold); }
  .coupon-row { display: flex; gap: 0.5rem; }
  .coupon-apply {
    background: none; border: 1px solid var(--purple); color: var(--purple);
    padding: 0.6rem 1rem; cursor: pointer; font-family: var(--font-display);
    font-size: 0.65rem; letter-spacing: 1px; border-radius: 2px; white-space: nowrap;
    transition: all 0.2s;
  }
  .coupon-apply:hover { background: var(--purple); color: var(--bg); }
  .coupon-msg { font-size: 0.75rem; margin-top: 0.3rem; }
  .coupon-msg.ok { color: #22c55e; }
  .coupon-msg.err { color: var(--pink); }

  /* ORDER SUMMARY PANEL */
  .order-summary { background: var(--card); border: 1px solid var(--border); border-radius: 4px; padding: 1.5rem; position: static; height: fit-content; width: 100%; box-sizing: border-box; }

  @media (min-width: 901px) {
    .order-summary { position: sticky; top: 120px; z-index: 5; }
  }
  .order-items { display: flex; flex-direction: column; gap: 0.75rem; margin-bottom: 1rem; }
  .order-item { display: flex; gap: 0.75rem; align-items: start; font-size: 0.82rem; }
  .order-item-img { width: 44px; height: 44px; object-fit: cover; border-radius: 2px; flex-shrink: 0; border: 1px solid var(--border); }
  .order-item-name { flex: 1; line-height: 1.3; }
  .order-item-price { font-family: var(--font-display); font-size: 0.78rem; color: var(--gold); white-space: nowrap; }
  .divider { border: none; border-top: 1px solid var(--border); margin: 0.75rem 0; }
  .summary-row { display: flex; justify-content: space-between; font-size: 0.83rem; margin-bottom: 0.4rem; }
  .summary-row.total { font-family: var(--font-display); font-size: 1rem; color: var(--cyan); margin-top: 0.5rem; }
  .summary-row .label { color: var(--muted); }
  .place-order-btn {
    width: 100%; background: linear-gradient(135deg, var(--cyan), var(--purple));
    color: var(--bg); border: none; padding: 0.9rem; cursor: pointer;
    font-family: var(--font-display); font-size: 0.8rem; letter-spacing: 2px;
    border-radius: 2px; font-weight: 700; margin-top: 1rem;
    transition: all 0.2s; box-shadow: 0 0 24px rgba(0,212,255,0.25);
  }
  .place-order-btn:hover { box-shadow: 0 0 40px rgba(0,212,255,0.5); transform: translateY(-1px); }
  .back-btn {
    background: none; border: none; color: var(--muted); cursor: pointer;
    font-family: var(--font-body); font-size: 0.85rem; display: flex; align-items: center; gap: 0.4rem;
    padding: 0.5rem 0; transition: color 0.2s; margin-bottom: 1.5rem;
  }
  .back-btn:hover { color: var(--cyan); }

  /* THANK YOU MODAL */
  .ty-backdrop { position: fixed; inset: 0; z-index: 400; background: rgba(5,8,16,0.9); display: flex; align-items: center; justify-content: center; padding: 1rem; }
  .ty-modal {
    background: var(--surface); border: 1px solid var(--cyan);
    box-shadow: 0 0 80px rgba(0,212,255,0.2); border-radius: 4px;
    padding: 2.5rem; max-width: 480px; width: 100%; text-align: center;
    animation: slideUp 0.4s ease;
  }
  .ty-icon { font-size: 3rem; margin-bottom: 1rem; }
  .ty-title { font-family: var(--font-display); font-size: 1.4rem; color: var(--cyan); margin-bottom: 0.5rem; letter-spacing: 2px; }
  .ty-sub { color: var(--muted); font-size: 0.9rem; margin-bottom: 1.5rem; }
  .ty-detail { background: var(--card); border: 1px solid var(--border); border-radius: 4px; padding: 1rem; text-align: left; margin-bottom: 1.5rem; font-size: 0.82rem; display: flex; flex-direction: column; gap: 0.4rem; }
  .ty-row { display: flex; justify-content: space-between; }
  .ty-row .label { color: var(--muted); }
  .ty-continue {
    background: var(--cyan); color: var(--bg); border: none;
    padding: 0.75rem 2rem; cursor: pointer; font-family: var(--font-display);
    font-size: 0.75rem; letter-spacing: 2px; border-radius: 2px; font-weight: 700;
    transition: all 0.2s;
  }
  .ty-continue:hover { box-shadow: 0 0 24px rgba(0,212,255,0.5); }

  .wishlist-nav-btn {
  display: inline-grid !important;
  place-items: center;
  position: relative;
  width: 42px;
  height: 42px;
  flex-shrink: 0;
  border: 1px solid #ff3b6b;
  background: rgba(5, 8, 16, 0.9);
  color: #ff3b6b;
  font-size: 22px;
  cursor: pointer;
  z-index: 999;
}
`;

// ── HELPERS ───────────────────────────────────────────────────────────────────

// ── MAIN APP ──────────────────────────────────────────────────────────────────
export default function Shop() {
  const { isAuthenticated } = useAuth();
  const [showLoginToast, setShowLoginToast] = useState(false);
  const [page, setPage] = useState("shop"); // shop | checkout
  const [filter, setFilter] = useState("All");
  const [stockTab, setStockTab] = useState("official"); // official | community
  const [cart, setCart] = useState([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [detail, setDetail] = useState(null);
  const [detailQty, setDetailQty] = useState(1);
  const [showTY, setShowTY] = useState(false);
  const [orderNum, setOrderNum] = useState("");
  const [form, setForm] = useState({ first: "", last: "", email: "", phone: "", address: "", city: "", postal: "", coupon: "" });
  const [delivery, setDelivery] = useState(5);
  const [placingOrder, setPlacingOrder] = useState(false);
  const [orderError, setOrderError] = useState("");
  const [couponStatus, setCouponStatus] = useState(null); // null | ok | err
  const [discount, setDiscount] = useState(0);
  const [search, setSearch] = useState("");
  const [sortBy, setSortBy] = useState("default");
  const [wishlist, setWishlist] = useState([]);
  const [wishlistOpen, setWishlistOpen] = useState(false);
  const [products, setProducts] = useState(DEMO_PRODUCTS);
  const [productsLoading, setProductsLoading] = useState(true);
  const [usingDemoData, setUsingDemoData] = useState(false);

  // Sell your collectible
  const [showSellForm, setShowSellForm] = useState(false);
  const [sellForm, setSellForm] = useState({ name: "", series: "", price: "", edition: "", condition: "Good", image: "", badge: "", description: "" });
  const [sellSubmitting, setSellSubmitting] = useState(false);
  const [sellError, setSellError] = useState("");
  const [infoToast, setInfoToast] = useState({ show: false, message: "" });

  // Message seller
  const [msgTarget, setMsgTarget] = useState(null); // { sellerId, sellerName, productId, productName }
  const [msgText, setMsgText] = useState("");
  const [msgSending, setMsgSending] = useState(false);
  const [msgError, setMsgError] = useState("");

  useEffect(() => {
    let cancelled = false;

    api.get("/products")
      .then((res) => {
        if (cancelled) return;
        if (Array.isArray(res.data) && res.data.length > 0) {
          const mapped = res.data.map((p) => ({
            id: p._id,
            name: p.name,
            series: p.series,
            price: p.price,
            edition: p.edition,
            condition: p.condition,
            img: p.image,
            badge: p.badge,
            description: p.description,
            isOfficial: p.isOfficial !== false,
            seller: p.seller || null,
            sellerName: p.sellerName || "",
          }));
          setProducts(mapped);
          setUsingDemoData(false);
        } else {
          setProducts(DEMO_PRODUCTS);
          setUsingDemoData(true);
        }
      })
      .catch(() => {
        if (cancelled) return;
        setProducts(DEMO_PRODUCTS);
        setUsingDemoData(true);
      })
      .finally(() => {
        if (!cancelled) setProductsLoading(false);
      });

    return () => { cancelled = true; };
  }, []);

useEffect(() => {
    const savedCart = localStorage.getItem("cf_cart");
  
    if (savedCart) {
      setCart(JSON.parse(savedCart));
    }
  }, []);
  
  useEffect(() => {
    localStorage.setItem("cf_cart", JSON.stringify(cart));
  }, [cart]);

  useEffect(() => {
    const savedWishlist = localStorage.getItem("cf_wishlist");
  
    if (savedWishlist) {
      setWishlist(JSON.parse(savedWishlist));
    }
  }, []);
  
  useEffect(() => {
    localStorage.setItem("cf_wishlist", JSON.stringify(wishlist));
  }, [wishlist]);

  function toggleWishlist(product) {
    if (!isAuthenticated) {
      setShowLoginToast(true);
      return;
    }
    setWishlist(prev =>
      prev.find(item => item.id === product.id)
        ? prev.filter(item => item.id !== product.id)
        : [...prev, product]
    );
  }

  const COUPONS = { "APE10": 0.10, "FORGE20": 0.20, "COLLECTOR": 0.15 };


  const filters = [
    "All",
    ...new Set(products.map(p => p.series))
  ];
  
 const displayed = products.filter(p => {
  const matchesFilter =
    filter === "All" || p.series === filter;

  const matchesSearch =
    p.name.toLowerCase().includes(search.toLowerCase());

  return matchesFilter && matchesSearch;
});
 const sortedProducts = [...displayed];

 if (sortBy === "low") {
  sortedProducts.sort((a, b) => a.price - b.price);
}

if (sortBy === "high") {
  sortedProducts.sort((a, b) => b.price - a.price);
}

  const officialProducts = sortedProducts.filter(p => p.isOfficial !== false);
  const communityProducts = sortedProducts.filter(p => p.isOfficial === false);


  const cartTotal = cart.reduce((s, i) => s + i.price * i.qty, 0);
  const cartCount = cart.reduce((s, i) => s + i.qty, 0);
  const subtotal = cartTotal * (1 - discount);
  const gst = subtotal * 0.09;
  const grandTotal = subtotal + gst + delivery;

  function addToCart(product, qty = 1) {
    if (!isAuthenticated) {
      setShowLoginToast(true);
      return;
    }
    setCart(prev => {
      const ex = prev.find(i => i.id === product.id);
      if (ex) return prev.map(i => i.id === product.id ? { ...i, qty: i.qty + qty } : i);
      return [...prev, { ...product, qty }];
    });
    setCartOpen(true);
    setDetail(null);
  }

  function updateQty(id, delta) {
    setCart(prev => prev.map(i => i.id === id ? { ...i, qty: Math.max(1, i.qty + delta) } : i));
  }

  function openSellForm() {
    if (!isAuthenticated) {
      setShowLoginToast(true);
      return;
    }
    setShowSellForm(true);
  }

  async function handleSellSubmit(e) {
    e.preventDefault();
    setSellError("");

    if (!sellForm.name || !sellForm.price) {
      setSellError("Please fill in at least the name and price.");
      return;
    }

    setSellSubmitting(true);
    try {
      await api.post("/products/sell", { ...sellForm, price: Number(sellForm.price) });
      setSellForm({ name: "", series: "", price: "", edition: "", condition: "Good", image: "", badge: "", description: "" });
      setShowSellForm(false);
      setInfoToast({ show: true, message: "Submitted! Please wait for our approval — we'll let you know by email." });
    } catch (err) {
      setSellError(err.response?.data?.message || "Could not submit your listing.");
    } finally {
      setSellSubmitting(false);
    }
  }

  function openMessageModal(product) {
    if (!isAuthenticated) {
      setShowLoginToast(true);
      return;
    }
    setMsgError("");
    setMsgText("");
    setMsgTarget({ sellerId: product.seller, sellerName: product.sellerName, productId: product.id, productName: product.name });
  }

  async function handleSendMessage(e) {
    e.preventDefault();
    setMsgError("");

    if (!msgText.trim()) {
      setMsgError("Type a message first.");
      return;
    }

    setMsgSending(true);
    try {
      await api.post("/messages", {
        recipientId: msgTarget.sellerId,
        productId: msgTarget.productId,
        text: msgText,
      });
      setMsgTarget(null);
      setMsgText("");
      setInfoToast({ show: true, message: `Message sent to ${msgTarget.sellerName}.` });
    } catch (err) {
      setMsgError(err.response?.data?.message || "Could not send message.");
    } finally {
      setMsgSending(false);
    }
  }

  function removeItem(id) {
    setCart(prev => prev.filter(i => i.id !== id));
  }

  function applyCoupon() {
    const code = form.coupon.trim().toUpperCase();
    if (COUPONS[code]) {
      setDiscount(COUPONS[code]);
      setCouponStatus("ok");
    } else {
      setDiscount(0);
      setCouponStatus("err");
    }
  }

  async function placeOrder() {
    setOrderError("");

    if (cart.length === 0) return;

    const required = { first: "First name", last: "Last name", email: "Email", phone: "Phone", address: "Street address", city: "City" };
    for (const key in required) {
      if (!form[key] || !form[key].trim()) {
        setOrderError(`${required[key]} is required.`);
        return;
      }
    }

    const deliveryLabel = delivery === 10 ? "Express Shipping (1–2 days)" : "Standard Shipping (5–7 days)";

    setPlacingOrder(true);
    try {
      const res = await api.post("/orders", {
        items: cart.map((i) => ({ product: i.id, name: i.name, image: i.img, price: i.price, qty: i.qty })),
        shipping: {
          firstName: form.first, lastName: form.last, email: form.email, phone: form.phone,
          address: form.address, city: form.city, postal: form.postal,
        },
        deliveryMethod: deliveryLabel,
        deliveryPrice: delivery,
        subtotal,
        discount: cartTotal * discount,
        tax: gst,
        total: grandTotal,
      });

      setOrderNum(res.data.order.orderNumber);
      setCart([]);
      setShowTY(true);
      setPage("shop");
    } catch (err) {
      setOrderError(err.response?.data?.message || "Could not place your order. Please try again.");
    } finally {
      setPlacingOrder(false);
    }
  }

  const openDetail = (p) => { setDetail(p); setDetailQty(1); };

  return (
    <div className="shop-page">
      <style>{CSS}</style>

      {/* SHOP TOOLBAR — sits under the site Navbar, not a second nav */}
      <div className="shop-toolbar">
        <input
          type="text"
          placeholder="Search collectibles..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="form-input"
        />
        <button className="wishlist-nav-btn" onClick={() => setWishlistOpen(true)}>
          ♥ {wishlist.length > 0 && <span className="wishlist-count">{wishlist.length}</span>}
        </button>
        <button className="cart-btn" onClick={() => setCartOpen(true)}>
          🛒 CART {cartCount > 0 && <span className="cart-count">{cartCount}</span>}
        </button>

        {wishlistOpen && (
          <div className="wishlist-panel">
            <div className="wishlist-header">
              <h3>Wishlist</h3>
              <button onClick={() => setWishlistOpen(false)}> ✕ </button>
            </div>

            {wishlist.length === 0 ? (
              <p className="wishlist-empty">Your wishlist is empty.</p>
            ) : (
              wishlist.map((item) => (
                <div className="wishlist-item" key={item.id}>
                  <img src={item.img} alt={item.name} />
                  <div>
                    <strong>{item.name}</strong>
                    <p>{fmt(item.price)}</p>
                  </div>
                  <button onClick={() => toggleWishlist(item)} className="wishlist-remove"> ✕ </button>
                </div>
              ))
            )}
          </div>
        )}
      </div>

      {page === "shop" && (<>
          {productsLoading && (
            <div style={{ textAlign: "center", padding: "0.6rem", fontFamily: "var(--font-mono)", fontSize: "0.75rem", color: "rgba(224,224,240,0.5)" }}>
              Loading products…
            </div>
          )}
          {!productsLoading && usingDemoData && (
            <div style={{ textAlign: "center", padding: "0.5rem", fontFamily: "var(--font-mono)", fontSize: "0.7rem", color: "var(--neon-yellow, #f5e642)" }}>
              ⚠ Showing demo catalogue — backend not reachable
            </div>
          )}
          <div className="shop-controls" style={{ display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: "0.75rem" }}>
            <button className="btn-primary-neon" style={{ clipPath: "none" }} onClick={openSellForm}>
              <i className="fas fa-tag me-2"></i> Sell Your Collectible
            </button>
            <select
              className="sort-select"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
            >
              <option value="default">Featured</option>
              <option value="low">Price: Low → High</option>
              <option value="high">Price: High → Low</option>
            </select>
          </div>

          {showSellForm && (
            <form className="blog-add-form" onSubmit={handleSellSubmit} style={{ marginTop: "1rem" }}>
              <h3 style={{ fontFamily: "var(--font-display)", color: "var(--neon-cyan)", marginBottom: "1.2rem", fontSize: "1.1rem" }}>
                List A Collectible For Sale
              </h3>
              {sellError && <div className="alert alert-danger py-2" style={{ fontSize: "0.85rem" }}>{sellError}</div>}
              <div className="row g-2">
                <div className="col-md-6 mb-2">
                  <label className="form-label-neon">Name</label>
                  <input className="form-control form-control-neon w-100" value={sellForm.name} onChange={(e) => setSellForm({ ...sellForm, name: e.target.value })} />
                </div>
                <div className="col-md-3 mb-2">
                  <label className="form-label-neon">Series</label>
                  <input className="form-control form-control-neon w-100" value={sellForm.series} onChange={(e) => setSellForm({ ...sellForm, series: e.target.value })} />
                </div>
                <div className="col-md-3 mb-2">
                  <label className="form-label-neon">Price (USD)</label>
                  <input type="number" className="form-control form-control-neon w-100" value={sellForm.price} onChange={(e) => setSellForm({ ...sellForm, price: e.target.value })} />
                </div>
                <div className="col-md-4 mb-2">
                  <label className="form-label-neon">Edition</label>
                  <input className="form-control form-control-neon w-100" value={sellForm.edition} onChange={(e) => setSellForm({ ...sellForm, edition: e.target.value })} />
                </div>
                <div className="col-md-4 mb-2">
                  <label className="form-label-neon">Condition</label>
                  <input className="form-control form-control-neon w-100" value={sellForm.condition} onChange={(e) => setSellForm({ ...sellForm, condition: e.target.value })} />
                </div>
                <div className="col-md-4 mb-2">
                  <label className="form-label-neon">Badge</label>
                  <input className="form-control form-control-neon w-100" placeholder="Rare / Vintage / Chase" value={sellForm.badge} onChange={(e) => setSellForm({ ...sellForm, badge: e.target.value })} />
                </div>
                <div className="col-md-12 mb-2">
                  <label className="form-label-neon">Image URL</label>
                  <input className="form-control form-control-neon w-100" value={sellForm.image} onChange={(e) => setSellForm({ ...sellForm, image: e.target.value })} />
                </div>
                <div className="col-12 mb-2">
                  <label className="form-label-neon">Description</label>
                  <textarea className="form-control form-control-neon w-100" rows={2} value={sellForm.description} onChange={(e) => setSellForm({ ...sellForm, description: e.target.value })} />
                </div>
              </div>
              <div className="d-flex gap-2 mt-2">
                <button type="submit" className="btn-primary-neon" style={{ clipPath: "none" }} disabled={sellSubmitting}>
                  {sellSubmitting ? "Submitting..." : "Submit For Approval"}
                </button>
                <button type="button" className="btn-outline-neon" style={{ clipPath: "none" }} onClick={() => { setShowSellForm(false); setSellError(""); }}>
                  Cancel
                </button>
              </div>
            </form>
          )}

          {/* FILTERS */}
          <div className="filters">
            {filters.map(f => (
              <button key={f} className={`filter-btn${filter === f ? " active" : ""}`} onClick={() => setFilter(f)}>{f}</button>
            ))}
          </div>

          {/* STOCK TAB SWITCHER — avoids a long scroll to reach community listings */}
          <div className="stock-tabs" style={{ marginTop: "1rem" }}>
            <button
              type="button"
              className={`stock-tab-btn ${stockTab === "official" ? "active" : ""}`}
              onClick={() => setStockTab("official")}
            >
              🛡 Official ({officialProducts.length})
            </button>
            <button
              type="button"
              className={`stock-tab-btn ${stockTab === "community" ? "active" : ""}`}
              onClick={() => setStockTab("community")}
            >
              ✍️ Community ({communityProducts.length})
            </button>
          </div>

          {/* OFFICIAL GRID */}
          {stockTab === "official" && (
            <>
              <div className="section-header" style={{ marginTop: "1rem" }}>
                <span className="section-tag blog-official-tag">🛡 Official</span>
                <h2 className="section-title" style={{ fontSize: "1.6rem" }}>Collectors Forge Stock</h2>
              </div>
              {officialProducts.length === 0 ? (
                <p style={{ textAlign: "center", color: "rgba(224,224,240,0.4)", fontFamily: "var(--font-mono)", fontSize: "0.85rem", marginBottom: "2rem" }}>
                  No official items match your filters.
                </p>
              ) : (
                <div className="shop-grid" style={{ marginBottom: "1rem" }}>
                  {officialProducts.map(p => (
                    <div key={p.id} className="product-card" onClick={() => openDetail(p)}>
                      <button className={`heart-btn ${wishlist.some((item) => item.id === p.id) ? "active" : ""}`} onClick={(e) => {e.stopPropagation();toggleWishlist(p);}} aria-label={wishlist.some((item) => item.id === p.id)? "Remove from wishlist" : "Add to wishlist"}>
                      {wishlist.some((item) => item.id === p.id) ? "♥" : "♡"}
                      </button>
                      <div className="card-img-wrap">
                        <img className="card-img" src={p.img} alt={p.name} />
                        <span className="card-badge" style={{ background: badgeColor(p.badge) + "22", color: badgeColor(p.badge), border: `1px solid ${badgeColor(p.badge)}` }}>{p.badge}</span>
                        <span className="card-edition">{p.edition}</span>
                      </div>
                      <div className="card-body">
                        <div className="card-series">{p.series}</div>
                        <div className="card-name">{p.name}</div>
                        <div className="card-condition">{p.condition}</div>
                        <div className="card-footer">
                          <span className="card-price">{fmt(p.price)}</span>
                          <button className="card-atc" onClick={e => { e.stopPropagation(); addToCart(p); }}>+ CART</button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </>
          )}

          {/* COMMUNITY MARKETPLACE GRID */}
          {stockTab === "community" && (
            <>
              <div className="section-header" style={{ marginTop: "1rem" }}>
                <span className="section-tag">✍️ Community</span>
                <h2 className="section-title" style={{ fontSize: "1.6rem" }}>Collector Marketplace</h2>
              </div>
              {communityProducts.length === 0 ? (
                <p style={{ textAlign: "center", color: "rgba(224,224,240,0.4)", fontFamily: "var(--font-mono)", fontSize: "0.85rem" }}>
                  No community listings yet — be the first to sell one!
                </p>
              ) : (
                <div className="shop-grid">
                  {communityProducts.map(p => (
                    <div key={p.id} className="product-card" onClick={() => openDetail(p)}>
                      <button className={`heart-btn ${wishlist.some((item) => item.id === p.id) ? "active" : ""}`} onClick={(e) => {e.stopPropagation();toggleWishlist(p);}} aria-label={wishlist.some((item) => item.id === p.id)? "Remove from wishlist" : "Add to wishlist"}>
                      {wishlist.some((item) => item.id === p.id) ? "♥" : "♡"}
                      </button>
                      <div className="card-img-wrap">
                        <img className="card-img" src={p.img} alt={p.name} />
                        <span className="card-badge" style={{ background: badgeColor(p.badge) + "22", color: badgeColor(p.badge), border: `1px solid ${badgeColor(p.badge)}` }}>{p.badge}</span>
                        <span className="card-edition">{p.edition}</span>
                      </div>
                      <div className="card-body">
                        <div className="card-series">{p.series}</div>
                        <div className="card-name">{p.name}</div>
                        <div className="card-condition">{p.condition}</div>
                        <div className="blog-author">Sold by {p.sellerName || "a collector"}</div>
                        <div className="card-footer">
                          <span className="card-price">{fmt(p.price)}</span>
                          <button className="card-atc" onClick={e => { e.stopPropagation(); addToCart(p); }}>+ CART</button>
                        </div>
                        <button
                          className="btn-outline-neon"
                          style={{ clipPath: "none", width: "100%", marginTop: "0.6rem", fontSize: "0.7rem", padding: "0.4rem" }}
                          onClick={(e) => { e.stopPropagation(); openMessageModal(p); }}
                        >
                          <i className="fas fa-envelope me-1"></i> Message Seller
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </>
          )}
        </>
      )}

      {page === "checkout" && (
        <div style={{ padding: "1.5rem 1rem" }}>
          <div style={{ maxWidth: 860, margin: "0 auto" }}>
            <button className="back-btn" onClick={() => setPage("shop")}>← Back to Shop</button>
          </div>
          <div className="checkout-page">
            {/* LEFT COLUMN */}
            <div>
              {/* Contact */}
              <div className="checkout-section">
                <div className="section-title">Contact Information</div>
                <div className="form-grid">
                  <div className="form-group">
                    <label className="form-label">First Name</label>
                    <input className="form-input" value={form.first} onChange={e => setForm(f => ({...f, first: e.target.value}))} placeholder="Asad" />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Last Name</label>
                    <input className="form-input" value={form.last} onChange={e => setForm(f => ({...f, last: e.target.value}))} placeholder="Bilal" />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Email</label>
                    <input className="form-input" type="email" value={form.email} onChange={e => setForm(f => ({...f, email: e.target.value}))} placeholder="forger4356@email.com" />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Phone</label>
                    <input className="form-input" type="tel" value={form.phone} onChange={e => setForm(f => ({...f, phone: e.target.value}))} placeholder="+92 (316) 000-0000" />
                  </div>
                </div>
              </div>

              {/* Shipping */}
              <div className="checkout-section">
                <div className="section-title">Shipping Address</div>
                <div className="form-grid">
                  <div className="form-group form-full">
                    <label className="form-label">Street Address</label>
                    <input className="form-input" value={form.address} onChange={e => setForm(f => ({...f, address: e.target.value}))} placeholder="Street No 1, House No 3," />
                  </div>
                  <div className="form-group">
                    <label className="form-label">City</label>
                    <input className="form-input" value={form.city} onChange={e => setForm(f => ({...f, city: e.target.value}))} placeholder="Lahore" />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Postal Code</label>
                    <input className="form-input" value={form.postal} onChange={e => setForm(f => ({...f, postal: e.target.value}))} placeholder="54000" />
                  </div>
                </div>
              </div>

              {/* Delivery */}
              <div className="checkout-section">
                <div className="section-title">Delivery Method</div>
                <div className="delivery-options">
                  {[{ label: "Standard Shipping (5–7 days)", price: 5 }, { label: "Express Shipping (1–2 days)", price: 10 }].map(opt => (
                    <label key={opt.price} className={`delivery-opt${delivery === opt.price ? " selected" : ""}`}>
                      <input type="radio" name="delivery" checked={delivery === opt.price} onChange={() => setDelivery(opt.price)} />
                      <span className="delivery-label">{opt.label}</span>
                      <span className="delivery-price">{fmt(opt.price)}</span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Coupon */}
              <div className="checkout-section">
                <div className="section-title">Coupon Code</div>
                <div className="coupon-row">
                  <input className="form-input" style={{flex:1}} value={form.coupon} onChange={e => { setForm(f => ({...f, coupon: e.target.value})); setCouponStatus(null); }} placeholder="Enter code (try APE10)" />
                  <button className="coupon-apply" onClick={applyCoupon}>APPLY</button>
                </div>
                {couponStatus === "ok" && <p className="coupon-msg ok">✓ Coupon applied — {(discount * 100).toFixed(0)}% off!</p>}
                {couponStatus === "err" && <p className="coupon-msg err">✗ Invalid coupon code.</p>}
              </div>

              {/* Payment */}
              <div className="checkout-section">
                <div className="section-title">Payment Method</div>
                <div className="delivery-opt selected" style={{ cursor: "default" }}>
                  <span style={{ fontSize: "1.1rem" }}>💵</span>
                  <span className="delivery-label">Cash on Delivery — pay when your order arrives</span>
                </div>
              </div>
            </div>

            {/* RIGHT: ORDER SUMMARY */}
            <div className="order-summary">
              <div className="section-title">Order Summary</div>
              <div className="order-items">
                {cart.map(item => (
                  <div key={item.id} className="order-item">
                    <img className="order-item-img" src={item.img} alt={item.name} />
                    <span className="order-item-name">{item.name} × {item.qty}</span>
                    <span className="order-item-price">{fmt(item.price * item.qty)}</span>
                  </div>
                ))}
              </div>
              <hr className="divider" />
              <div className="summary-row"><span className="label">Subtotal</span><span>{fmt(cartTotal)}</span></div>
              {discount > 0 && <div className="summary-row" style={{color:"#22c55e"}}><span>Coupon ({(discount*100).toFixed(0)}% off)</span><span>−{fmt(cartTotal * discount)}</span></div>}
              <div className="summary-row"><span className="label">Shipping</span><span>{fmt(delivery)}</span></div>
              <div className="summary-row"><span className="label">GST (9%)</span><span>{fmt(gst)}</span></div>
              <hr className="divider" />
              <div className="summary-row total"><span>Total</span><span style={{color:"var(--gold)"}}>{fmt(grandTotal)}</span></div>
              {orderError && <p className="coupon-msg err">✗ {orderError}</p>}
              <button className="place-order-btn" onClick={placeOrder} disabled={cart.length === 0 || placingOrder}>
                {placingOrder ? "PLACING ORDER..." : "PLACE ORDER (CASH ON DELIVERY)"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* PRODUCT DETAIL OVERLAY */}
      {detail && (
        <div className="overlay-bg" onClick={() => setDetail(null)}>
          <div className="detail-panel" onClick={e => e.stopPropagation()} style={{position:"relative"}}>
            <button className="close-btn" onClick={() => setDetail(null)}>×</button>
            <img className="detail-img" src={detail.img} alt={detail.name} />
            <div className="detail-body">
              <div className="detail-series">{detail.series}</div>
              <div className="detail-name">{detail.name}</div>
              <div className="detail-price">{fmt(detail.price)}</div>
              <div className="detail-meta">
                <span style={{color:"var(--muted)"}}>Edition: </span>{detail.edition}<br />
                <span style={{color:"var(--muted)"}}>Condition: </span>{detail.condition}
              </div>
              <div className="detail-desc">{detail.description}</div>
              {detail.isOfficial === false && (
                <div className="blog-author" style={{ marginBottom: "0.6rem" }}>Sold by {detail.sellerName || "a collector"}</div>
              )}
              <div className="detail-qty">
                <span style={{fontSize:"0.8rem",color:"var(--muted)"}}>QTY</span>
                <button className="qty-btn" onClick={() => setDetailQty(q => Math.max(1, q - 1))}>−</button>
                <span className="qty-num">{detailQty}</span>
                <button className="qty-btn" onClick={() => setDetailQty(q => q + 1)}>+</button>
              </div>
              <button className="detail-atc" onClick={() => addToCart(detail, detailQty)}>ADD TO CART</button>
              {detail.isOfficial === false && (
                <button
                  className="btn-outline-neon"
                  style={{ clipPath: "none", width: "100%", marginTop: "0.6rem" }}
                  onClick={() => openMessageModal(detail)}
                >
                  <i className="fas fa-envelope me-1"></i> Message Seller
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* CART DRAWER */}
      {cartOpen && (
        <div className="cart-overlay">
          <div className="cart-backdrop" onClick={() => setCartOpen(false)} />
          <div className="cart-drawer">
            <div className="cart-header">
              <span className="cart-title">YOUR CART</span>
              <button className="close-btn" style={{position:"static"}} onClick={() => setCartOpen(false)}>×</button>
            </div>
            <div className="cart-items">
              {cart.length === 0 && <div className="cart-empty">Your cart is empty.<br />Add some grails!</div>}
              {cart.map(item => (
                <div key={item.id} className="cart-item">
                  <img className="ci-img" src={item.img} alt={item.name} />
                  <div>
                    <div className="ci-name">{item.name}</div>
                    <div className="ci-price">{fmt(item.price)}</div>
                    <div className="ci-qty">
                      <button className="ci-qty-btn" onClick={() => updateQty(item.id, -1)}>−</button>
                      <span className="ci-qty-num">{item.qty}</span>
                      <button className="ci-qty-btn" onClick={() => updateQty(item.id, +1)}>+</button>
                    </div>
                  </div>
                  <button className="ci-remove" title="Remove" onClick={() => removeItem(item.id)}>×</button>
                </div>
              ))}
            </div>
            <div className="cart-footer">
              <div className="cart-row"><span>Subtotal</span><span>{fmt(cartTotal)}</span></div>
              <div className="cart-row"><span style={{color:"var(--muted)"}}>Shipping & tax at checkout</span></div>
              <div className="cart-row total"><span>Estimated Total</span><span style={{color:"var(--gold)"}}>{fmt(cartTotal)}</span></div>
              <button className="checkout-btn" disabled={cart.length === 0} onClick={() => { setCartOpen(false); setPage("checkout"); }}>CHECKOUT</button>
            </div>
          </div>
        </div>
      )}

      {/* THANK YOU MODAL */}
      {showTY && (
        <div className="ty-backdrop">
          <div className="ty-modal">
            <div className="ty-icon">✦</div>
            <div className="ty-title">ORDER CONFIRMED</div>
            <div className="ty-sub">Thank you for your order! Please keep the cash ready — you&apos;ll pay when it&apos;s delivered.</div>
            <div className="ty-detail">
              <div className="ty-row"><span className="label">Order Number</span><span style={{color:"var(--cyan)",fontFamily:"var(--font-display)"}}>{orderNum}</span></div>
              <div className="ty-row"><span className="label">Email</span><span>{form.email || "on file"}</span></div>
              <div className="ty-row"><span className="label">Ship To</span><span>{form.address || "your address"}</span></div>
              <div className="ty-row"><span className="label">Payment Method</span><span>Cash on Delivery</span></div>
              <div className="ty-row"><span className="label">Amount Due</span><span style={{color:"var(--gold)",fontFamily:"var(--font-display)"}}>{fmt(grandTotal)}</span></div>
            </div>
            <button className="ty-continue" onClick={() => setShowTY(false)}>CONTINUE SHOPPING</button>
          </div>
        </div>
      )}

      {msgTarget && (
        <div className="overlay-bg" onClick={() => setMsgTarget(null)}>
          <div className="compact-modal-panel" onClick={e => e.stopPropagation()} style={{ position: "relative" }}>
            <button className="close-btn" onClick={() => setMsgTarget(null)}>×</button>
            <h3 style={{ fontFamily: "var(--font-display)", color: "var(--neon-cyan)", marginBottom: "0.3rem", fontSize: "1.1rem" }}>
              Message {msgTarget.sellerName}
            </h3>
            <p style={{ fontSize: "0.8rem", color: "rgba(224,224,240,0.5)", marginBottom: "1rem" }}>
              About: {msgTarget.productName}
            </p>
            {msgError && <div className="alert alert-danger py-2" style={{ fontSize: "0.85rem" }}>{msgError}</div>}
            <form onSubmit={handleSendMessage}>
              <textarea
                className="form-control form-control-neon w-100"
                rows={4}
                placeholder="Ask about condition, shipping, negotiable price..."
                style={{ resize: "none", marginBottom: "0.8rem" }}
                value={msgText}
                onChange={(e) => setMsgText(e.target.value)}
              ></textarea>
              <button type="submit" className="detail-atc" disabled={msgSending}>
                {msgSending ? "Sending..." : "Send Message"}
              </button>
            </form>
          </div>
        </div>
      )}

      <LoginToast
        show={showLoginToast}
        message="Please login first to add items to your cart or wishlist."
        onClose={() => setShowLoginToast(false)}
      />
      <Toast
        show={infoToast.show}
        message={infoToast.message}
        icon="⏳"
        tone="info"
        onClose={() => setInfoToast({ show: false, message: "" })}
      />
    </div>
  );
}