// One-time script to populate the Official Collectors Forge Stock section
// with 50 real, ready-to-sell collectibles.
//
// Run once from the backend folder:
//   node seedOfficialCollectibles.js
//
// Safe to re-run — it skips insertion if official products already exist.

require("dotenv").config();
const mongoose = require("mongoose");
const Product = require("./models/Product");

// NOTE: every item below now points at a real photo under
// frontend/COLLECTORS-FORGE/public/collectibles/ — the old placehold.co
// placeholder generator has been removed.

const BADGES = ["Rare", "Vintage", "Limited", "Exclusive", "Grail", "Chase"];
const CONDITIONS = ["Mint", "Near Mint", "Excellent", "Very Good", "Good"];

const OFFICIAL_COLLECTIBLES = [
  // ── VINTAGE COMICS ──────────────────────────────────────────
  { name: "Monkey D. Luffy — Funko Pop Vinyl Figure", series: "Collectible Figures", price: 22, edition: "Funko Pop! Animation #2052", condition: "Mint (Sealed Box)", badge: "Exclusive", image: "/collectibles/shop/shop-01.jpeg", description: "Officially licensed One Piece Funko Pop vinyl figure, factory sealed in original window box." },
  { name: "Muichiro Tokito — Funko Pop Vinyl Figure", series: "Collectible Figures", price: 28, edition: "Funko Pop! Plus #1858, Funko Shop Exclusive", condition: "Mint (Sealed Box)", badge: "Exclusive", image: "/collectibles/shop/shop-02.jpeg", description: "Demon Slayer exclusive Funko Pop, factory sealed, official Funko Shop release." },
  { name: "Shrek, Donkey & Puss in Boots — Funko Pop Multipack", series: "Collectible Figures", price: 35, edition: "Funko Pop! Multipack", condition: "Mint (Sealed Box)", badge: "Limited", image: "/collectibles/shop/shop-03.jpeg", description: "Officially licensed Shrek multipack Funko Pop set, factory sealed." },
  { name: "Shadow Falcon #144", series: "Vintage Comics", price: 950, edition: "Newsstand Edition", condition: "Good", badge: "Vintage", image: "/collectibles/shop/shop-04.jpeg", description: "Newsstand variant, harder to find than the direct edition. Some spine stress but a solid reading copy." },
  { name: "Starforge Chronicles Vol.1 #1", series: "Vintage Comics", price: 4600, edition: "Founder's Print", condition: "Mint", badge: "Exclusive", image: "/collectibles/shop/shop-05.jpeg", description: "Origin issue of the Starforge Chronicles, factory-fresh with original polybag never opened." },

  // ── RARE COINS & CURRENCY ───────────────────────────────────
  { name: "Geralt of Rivia — Funko Pop Vinyl Figure", series: "Collectible Figures", price: 20, edition: "Funko Pop! — The Witcher: Wild Hunt", condition: "Mint (Sealed Box)", badge: "Rare", image: "/collectibles/shop/shop-06.jpeg", description: "Officially licensed The Witcher Funko Pop, factory sealed in original box." },
  { name: "Colonial Copper Penny — 1793", series: "Rare Coins", price: 15200, edition: "Colonial Era", condition: "Good", badge: "Grail", image: "/collectibles/shop/shop-07.jpeg", description: "One of the earliest coins struck for circulation. Honest wear consistent with age and heavy circulation." },
  { name: "Gold Sovereign — Victorian Era", series: "Rare Coins", price: 22000, edition: "Victorian Mint", condition: "Excellent", badge: "Rare", image: "/collectibles/shop/shop-08.jpeg", description: "Full gold weight sovereign, sharp strike, exceptional eye appeal for the era." },
  { name: "Confederate States Banknote", series: "Rare Coins", price: 3400, edition: "Civil War Era", condition: "Very Good", badge: "Vintage", image: "/collectibles/shop/shop-09.jpeg", description: "Original issue banknote, folds present but no tears. Comes in protective currency sleeve." },
  { name: "1804 Draped Bust Half Dollar", series: "Rare Coins", price: 9600, edition: "Draped Bust Series", condition: "Near Mint", badge: "Rare", image: "/collectibles/shop/shop-10.jpeg", description: "Classic draped bust design with even, attractive toning across both faces." },

  // ── VINYL RECORDS ────────────────────────────────────────────
  { name: "Neon Skyline — Original Pressing", series: "Vinyl Records", price: 640, edition: "1st Pressing", condition: "Near Mint", badge: "Rare", image: "/collectibles/shop/shop-11.jpeg", description: "Original first pressing on colored vinyl. Jacket has light shelf wear, record plays clean with minimal surface noise." },
  { name: "Analog Dreams — Test Pressing", series: "Vinyl Records", price: 1450, edition: "Test Pressing, 1 of 20", condition: "Mint", badge: "Exclusive", image: "/collectibles/shop/shop-12.jpeg", description: "Ultra-rare test pressing used before mass production. Plain white label, hand-numbered sleeve." },
  { name: "Retro Wave Compilation LP", series: "Vinyl Records", price: 380, edition: "Limited Colored Vinyl", condition: "Excellent", badge: "Limited", image: "/collectibles/shop/shop-13.jpeg", description: "Translucent purple vinyl, gatefold sleeve with exclusive liner notes and printed insert." },
  { name: "Pikachu — Quick Attack Trading Card", series: "Trading Cards", price: 12, edition: "Pokémon TCG Single", condition: "Near Mint", badge: "Rare", image: "/collectibles/shop/shop-14.jpeg", description: "Pokémon trading card single featuring Pikachu's Quick Attack. Sleeved and stored since acquisition." },
  { name: "Pikachu — Quick Attack Trading Card (2nd Copy)", series: "Trading Cards", price: 12, edition: "Pokémon TCG Single", condition: "Near Mint", badge: "Rare", image: "/collectibles/shop/shop-15.jpeg", description: "Second copy of the Pikachu Quick Attack single. Sleeved and stored since acquisition." },

  // ── ANTIQUE WATCHES ──────────────────────────────────────────
  { name: "Chrono Voyager — Steel Automatic", series: "Antique Watches", price: 18500, edition: "1960s Production", condition: "Excellent", badge: "Vintage", image: "/collectibles/shop/shop-16.jpeg", description: "Fully serviced automatic movement, original dial with light patina, period-correct steel bracelet." },
  { name: "The Last of Us Part II — Vinyl Figure", series: "Collectible Figures", price: 30, edition: "Licensed Vinyl Figure", condition: "Mint (Sealed Box)", badge: "Exclusive", image: "/collectibles/shop/shop-17.jpeg", description: "Officially licensed The Last of Us Part II vinyl figure, factory sealed." },
  { name: "Gold Dress Watch — Art Deco", series: "Antique Watches", price: 14600, edition: "Art Deco Era", condition: "Excellent", badge: "Grail", image: "/collectibles/shop/shop-18.jpeg", description: "Elegant rectangular case with hand-engraved lugs. Manual wind movement recently serviced." },
  { name: "Diver's Chronograph — Vintage Steel", series: "Antique Watches", price: 11800, edition: "1970s Dive Series", condition: "Near Mint", badge: "Exclusive", image: "/collectibles/shop/shop-19.jpeg", description: "Rotating bezel still crisp, tritium dial with even aging. A standout piece for any collection." },
  { name: "Black Lotus — Magic: The Gathering (Alpha, CGC Near Mint)", series: "Trading Cards", price: 25000, edition: "Limited Edition (Alpha), CGC Graded Near Mint", condition: "Near Mint (CGC Certified)", badge: "Grail", image: "/collectibles/shop/shop-20.jpeg", description: "CGC-graded Alpha Black Lotus. PRICE IS A PLACEHOLDER — real Alpha Black Lotus cards trade far higher when authentic; please verify authenticity/grade and set the real price before publishing." },

  // ── TRADING CARD SINGLES ─────────────────────────────────────
  { name: "Holographic Ace — 1st Edition", series: "Trading Cards", price: 5400, edition: "1st Edition Holo", condition: "Near Mint", badge: "Grail", image: "/collectibles/shop/shop-21.jpeg", description: "Centered holographic print with sharp corners. Professionally sleeved and stored since acquisition." },
  { name: "Rookie Star Signature Card", series: "Trading Cards", price: 2200, edition: "Rookie Autograph", condition: "Mint", badge: "Exclusive", image: "/collectibles/shop/shop-22.jpeg", description: "On-card autograph with certificate of authenticity. Pack-fresh condition, never played with." },
  { name: "Pokémon GX Card — PSA/DNA Graded", series: "Trading Cards", price: 180, edition: "PSA/DNA Certified", condition: "Graded (see slab)", badge: "Rare", image: "/collectibles/shop/shop-23.jpeg", description: "PSA/DNA certified Pokémon GX card. Exact card name was unclear on the photo — please confirm and rename." },
  { name: "Championship Insert Card", series: "Trading Cards", price: 1150, edition: "Championship Insert", condition: "Excellent", badge: "Limited", image: "/collectibles/shop/shop-24.jpeg", description: "Special insert card commemorating a championship run. Vivid colors, no creases." },
  { name: "Prototype Test Print Card", series: "Trading Cards", price: 4800, edition: "Prototype, 1 of 5", condition: "Mint", badge: "Grail", image: "/collectibles/shop/shop-25.jpeg", description: "Extremely rare prototype print used for internal review before final production. Comes with provenance letter." },

  // ── DIE-CAST MODEL CARS ──────────────────────────────────────
  { name: "Classic Roadster 1:18 Scale", series: "Die-Cast Models", price: 890, edition: "Factory Series", condition: "Mint", badge: "Vintage", image: "/collectibles/shop/shop-26.jpeg", description: "Highly detailed die-cast with opening doors and hood. Original box included, never displayed outside case." },
  { name: "Rally Legend Racer — Limited Run", series: "Die-Cast Models", price: 1350, edition: "Limited Run 500pcs", condition: "Mint", badge: "Limited", image: "/collectibles/shop/shop-27.jpeg", description: "Numbered limited edition rally car with authentic livery and rubber tires. Display case included." },
  { name: "Knuckles the Echidna — \"Super\" Vinyl Figure", series: "Collectible Figures", price: 24, edition: "Sonic the Hedgehog Licensed Figure", condition: "Mint (Sealed Box)", badge: "Rare", image: "/collectibles/shop/shop-28.jpeg", description: "Officially licensed Super Knuckles vinyl figure, factory sealed." },
  { name: "Formula Racer — Championship Livery", series: "Die-Cast Models", price: 1600, edition: "Championship Edition", condition: "Mint", badge: "Exclusive", image: "/collectibles/shop/shop-29.jpeg", description: "Replica of a championship-winning race livery, precision decals, display stand included." },
  { name: "Muscle Coupe 1:24 Diecast", series: "Die-Cast Models", price: 720, edition: "Anniversary Edition", condition: "Near Mint", badge: "Rare", image: "/collectibles/shop/shop-30.jpeg", description: "Anniversary release with metallic paint finish and detailed engine bay replica." },

  // ── RETRO GAMING ──────────────────────────────────────────────
  { name: "Ryu — Street Fighter Vinyl Figure", series: "Collectible Figures", price: 24, edition: "Street Fighter Licensed Figure", condition: "Mint (Sealed Box)", badge: "Rare", image: "/collectibles/shop/shop-31.jpeg", description: "Officially licensed Street Fighter Ryu vinyl figure, factory sealed." },
  { name: "8-Bit Console — Complete in Box", series: "Retro Gaming", price: 4200, edition: "Launch Edition", condition: "Excellent", badge: "Vintage", image: "/collectibles/shop/shop-32.jpeg", description: "Complete console bundle with original controllers, cables, and manuals. Fully tested and working." },
  { name: "Arcade Fighter — Collector's Cart", series: "Retro Gaming", price: 1650, edition: "Collector's Print", condition: "Near Mint", badge: "Rare", image: "/collectibles/shop/shop-33.jpeg", description: "Rare regional print with unique cover art. Cartridge tested, saves game data correctly." },
  { name: "Handheld Console — Mint Condition", series: "Retro Gaming", price: 990, edition: "Original Release", condition: "Mint", badge: "Vintage", image: "/collectibles/shop/shop-34.jpeg", description: "Screen free of scratches, all buttons responsive. Battery compartment clean, no corrosion." },
  { name: "Strategy Saga — Signed Box Art", series: "Retro Gaming", price: 3100, edition: "Artist Signed", condition: "Near Mint", badge: "Exclusive", image: "/collectibles/shop/shop-35.jpeg", description: "Box art hand-signed by the original illustrator. Cartridge included and fully functional." },

  // ── VINTAGE CAMERAS ───────────────────────────────────────────
  { name: "Rangefinder Classic — Leather Body", series: "Vintage Cameras", price: 3800, edition: "1950s Production", condition: "Excellent", badge: "Vintage", image: "/collectibles/shop/shop-36.jpeg", description: "Fully functional rangefinder with smooth shutter action. Leather body shows tasteful patina." },
  { name: "Twin-Lens Reflex — Studio Grade", series: "Vintage Cameras", price: 2600, edition: "Studio Edition", condition: "Near Mint", badge: "Rare", image: "/collectibles/shop/shop-37.jpeg", description: "Waist-level viewfinder crystal clear, lens free of fungus or haze. A joy to shoot with." },
  { name: "Instant Film Camera — Retro Pack", series: "Vintage Cameras", price: 480, edition: "Retro Reissue", condition: "Mint", badge: "Limited", image: "/collectibles/shop/shop-38.jpeg", description: "Includes two packs of compatible instant film. Body in like-new condition." },
  { name: "SLR Body — Chrome Finish", series: "Vintage Cameras", price: 1450, edition: "Chrome Series", condition: "Excellent", badge: "Vintage", image: "/collectibles/shop/shop-39.jpeg", description: "Mechanical SLR with manual metering, tested and calibrated. Classic chrome-and-black finish." },
  { name: "Pocket Camera — Traveler's Edition", series: "Vintage Cameras", price: 620, edition: "Traveler's Edition", condition: "Good", badge: "Vintage", image: "/collectibles/shop/shop-40.jpeg", description: "Compact folding camera, perfect for display or light use. Bellows intact with no light leaks." },

  // ── POSTAGE STAMPS ────────────────────────────────────────────
  { name: "Inverted Print Error Stamp", series: "Postage Stamps", price: 6800, edition: "Printing Error", condition: "Mint", badge: "Grail", image: "/collectibles/shop/shop-41.jpeg", description: "Genuine inverted-print error, certified by an independent grading authority. Mounted in archival sleeve." },
  { name: "First-Day Cover Commemorative Set", series: "Postage Stamps", price: 480, edition: "First-Day Issue", condition: "Mint", badge: "Limited", image: "/collectibles/shop/shop-42.jpeg", description: "Complete first-day cover set with original postmark. Stored flat in acid-free album." },
  { name: "Airmail Series — Full Block", series: "Postage Stamps", price: 1250, edition: "Full Block of 4", condition: "Near Mint", badge: "Rare", image: "/collectibles/shop/shop-43.jpeg", description: "Uncancelled block of four, vivid original gum, excellent centering." },
  { name: "Commemorative Gold Foil Stamp", series: "Postage Stamps", price: 320, edition: "Gold Foil Edition", condition: "Mint", badge: "Exclusive", image: "/collectibles/shop/shop-44.jpeg", description: "Special gold foil commemorative issue, limited print run, comes in presentation folder." },
  { name: "Vintage Definitive Series Set", series: "Postage Stamps", price: 210, edition: "Definitive Series", condition: "Excellent", badge: "Vintage", image: "/collectibles/shop/shop-45.jpeg", description: "Complete set spanning the full definitive series, all values present and well preserved." },

  // ── COLLECTIBLE FIGURES (original designs) ────────────────────
  { name: "Cyber Sentinel — Glow Edition", series: "Collectible Figures", price: 1450, edition: "Glow-in-Dark Variant", condition: "Mint", badge: "Chase", image: "/collectibles/shop/shop-46.jpeg", description: "Hand-painted glow-in-dark chase variant. Articulated joints, comes with display stand and box." },
  { name: "Iron Ronin — Battle Damage Ver.", series: "Collectible Figures", price: 1980, edition: "Convention Exclusive", condition: "Mint", badge: "Exclusive", image: "/collectibles/shop/shop-47.jpeg", description: "Convention-exclusive battle-damage paint app. Includes swappable hands and accessory weapons." },
  { name: "Skyward Guardian — Metallic Finish", series: "Collectible Figures", price: 2650, edition: "Metallic Limited Run", condition: "Near Mint", badge: "Rare", image: "/collectibles/shop/shop-48.jpeg", description: "Premium metallic finish over full resin cast. Individually numbered base." },
  { name: "Shadowclaw — First Release Sculpt", series: "Collectible Figures", price: 1200, edition: "First Release", condition: "Mint", badge: "Vintage", image: "/collectibles/shop/shop-49.jpeg", description: "Original sculpt from the very first production run, before the design was later revised." },
  { name: "Solar Knight — Diamond Dust Ver.", series: "Collectible Figures", price: 3400, edition: "1 of 30 Worldwide", condition: "Mint", badge: "Grail", image: "/collectibles/shop/shop-50.jpeg", description: "Extremely limited diamond-dust paint treatment. Individually hand-numbered certificate included." },

  // ── MOST RARE SECTION (legendary tier — badge: Grail) ──────────
  { name: "Rare Collectible — Needs Naming", series: "Rare Collectibles", price: 5000, edition: "Grail Tier", condition: "See Photo", badge: "Grail", image: "/collectibles/rare/rare-01.jpeg", description: "Real photo added from the Most Rare set — please confirm the exact item name and price." },
  { name: "Rare Collectible — Needs Naming", series: "Rare Collectibles", price: 5000, edition: "Grail Tier", condition: "See Photo", badge: "Grail", image: "/collectibles/rare/rare-02.jpeg", description: "Real photo added from the Most Rare set — please confirm the exact item name and price." },
  { name: "Rare Collectible — Needs Naming", series: "Rare Collectibles", price: 5000, edition: "Grail Tier", condition: "See Photo", badge: "Grail", image: "/collectibles/rare/rare-03.jpeg", description: "Real photo added from the Most Rare set — please confirm the exact item name and price." },
  { name: "Rare Collectible — Needs Naming", series: "Rare Collectibles", price: 5000, edition: "Grail Tier", condition: "See Photo", badge: "Grail", image: "/collectibles/rare/rare-04.jpeg", description: "Real photo added from the Most Rare set — please confirm the exact item name and price." },
  { name: "Rare Collectible — Needs Naming", series: "Rare Collectibles", price: 5000, edition: "Grail Tier", condition: "See Photo", badge: "Grail", image: "/collectibles/rare/rare-05.jpeg", description: "Real photo added from the Most Rare set — please confirm the exact item name and price." },
  { name: "Rare Collectible — Needs Naming", series: "Rare Collectibles", price: 5000, edition: "Grail Tier", condition: "See Photo", badge: "Grail", image: "/collectibles/rare/rare-06.jpeg", description: "Real photo added from the Most Rare set — please confirm the exact item name and price." },
  { name: "Honus Wagner — T206 Baseball Card", series: "Trading Cards", price: 45000, edition: "Reprint/Reproduction — VERIFY", condition: "Good", badge: "Grail", image: "/collectibles/rare/rare-07.jpeg", description: "Photographed card reads \"Honus Wagner\". PRICE IS A PLACEHOLDER — the genuine T206 Wagner is one of the most valuable cards in existence, but this may be a reprint/reproduction. Please verify authenticity and set the real price before publishing." },
  { name: "Rare Collectible — Needs Naming", series: "Rare Collectibles", price: 5000, edition: "Grail Tier", condition: "See Photo", badge: "Grail", image: "/collectibles/rare/rare-08.jpeg", description: "Real photo added from the Most Rare set — please confirm the exact item name and price." },
  { name: "1804 Draped Bust Half Dollar", series: "Rare Coins", price: 8500, edition: "1804 Mint Year", condition: "Very Good", badge: "Grail", image: "/collectibles/rare/rare-09.jpeg", description: "Draped Bust design with visible date 1804 and eagle reverse. Price is an estimate — please confirm grade and set the real value." },
  { name: "Pikachu #263 — \"Resolute Heart\" Trading Card", series: "Trading Cards", price: 25, edition: "Pokémon TCG Single #263", condition: "Near Mint", badge: "Grail", image: "/collectibles/rare/rare-10.jpeg", description: "Pokémon single, card text reads \"Resolute Heart\", numbered 263. Price is a starting estimate." },

  // ── MOST ICONIC SECTION (badge: Rare) ───────────────────────────
  { name: "Iconic Collectible — Needs Naming", series: "Iconic Collectibles", price: 60, edition: "Rare Tier", condition: "See Photo", badge: "Rare", image: "/collectibles/iconic/iconic-01.jpeg", description: "Real photo added from the Most Iconic set — please confirm the exact item name and price." },
  { name: "Iconic Collectible — Needs Naming", series: "Iconic Collectibles", price: 60, edition: "Rare Tier", condition: "See Photo", badge: "Rare", image: "/collectibles/iconic/iconic-02.jpeg", description: "Real photo added from the Most Iconic set — please confirm the exact item name and price." },
  { name: "Iconic Collectible — Needs Naming", series: "Iconic Collectibles", price: 60, edition: "Rare Tier", condition: "See Photo", badge: "Rare", image: "/collectibles/iconic/iconic-03.jpeg", description: "Real photo added from the Most Iconic set — please confirm the exact item name and price." },
  { name: "Jason Voorhees — Vinyl Figure", series: "Collectible Figures", price: 32, edition: "Friday the 13th Licensed Figure", condition: "Mint (Sealed Box)", badge: "Rare", image: "/collectibles/iconic/iconic-04.jpeg", description: "Officially licensed Jason Voorhees vinyl figure, factory sealed." },
  { name: "Iconic Collectible — Needs Naming", series: "Iconic Collectibles", price: 60, edition: "Rare Tier", condition: "See Photo", badge: "Rare", image: "/collectibles/iconic/iconic-05.jpeg", description: "Real photo added from the Most Iconic set — please confirm the exact item name and price." },
  { name: "Iconic Collectible — Needs Naming", series: "Iconic Collectibles", price: 60, edition: "Rare Tier", condition: "See Photo", badge: "Rare", image: "/collectibles/iconic/iconic-06.jpeg", description: "Real photo added from the Most Iconic set — please confirm the exact item name and price." },
  { name: "NECA Action Figure", series: "Collectible Figures", price: 40, edition: "NECA Licensed Line", condition: "Mint (Sealed Box)", badge: "Rare", image: "/collectibles/iconic/iconic-07.jpeg", description: "NECA-branded action figure — please confirm the exact character name." },
  { name: "Schleich Collectible Figure", series: "Collectible Figures", price: 18, edition: "Schleich Series", condition: "Mint (Sealed Box)", badge: "Rare", image: "/collectibles/iconic/iconic-08.jpeg", description: "Schleich-branded collectible figure — please confirm exact figure name." },
  { name: "Iconic Collectible — Needs Naming", series: "Iconic Collectibles", price: 60, edition: "Rare Tier", condition: "See Photo", badge: "Rare", image: "/collectibles/iconic/iconic-09.jpeg", description: "Real photo added from the Most Iconic set — please confirm the exact item name and price." },
  { name: "Back to the Future Time Machine — 50's Version (Diecast)", series: "Die-Cast Models", price: 55, edition: "Metal Die-Cast, 50's Version", condition: "Mint (Sealed Box)", badge: "Rare", image: "/collectibles/iconic/iconic-10.jpeg", description: "Officially licensed Back to the Future DeLorean time machine diecast, 50's version." },

  // ── MOST COMMON SECTION (badge: Chase) ──────────────────────────
  { name: "Common Collectible — Needs Naming", series: "Everyday Collectibles", price: 25, edition: "Chase Tier", condition: "See Photo", badge: "Chase", image: "/collectibles/common/common-01.jpeg", description: "Real photo added from the Most Common set — please confirm the exact item name and price." },
  { name: "Common Collectible — Needs Naming", series: "Everyday Collectibles", price: 25, edition: "Chase Tier", condition: "See Photo", badge: "Chase", image: "/collectibles/common/common-02.jpeg", description: "Real photo added from the Most Common set — please confirm the exact item name and price." },
  { name: "Common Collectible — Needs Naming", series: "Everyday Collectibles", price: 25, edition: "Chase Tier", condition: "See Photo", badge: "Chase", image: "/collectibles/common/common-03.jpeg", description: "Real photo added from the Most Common set — please confirm the exact item name and price." },
  { name: "Common Collectible — Needs Naming", series: "Everyday Collectibles", price: 25, edition: "Chase Tier", condition: "See Photo", badge: "Chase", image: "/collectibles/common/common-04.jpeg", description: "Real photo added from the Most Common set — please confirm the exact item name and price." },
  { name: "Harry Potter — Vinyl Figure", series: "Collectible Figures", price: 20, edition: "Harry Potter Licensed Figure", condition: "Mint (Sealed Box)", badge: "Chase", image: "/collectibles/common/common-05.jpeg", description: "Officially licensed Harry Potter vinyl figure, factory sealed." },
  { name: "Common Collectible — Needs Naming", series: "Everyday Collectibles", price: 25, edition: "Chase Tier", condition: "See Photo", badge: "Chase", image: "/collectibles/common/common-06.jpeg", description: "Real photo added from the Most Common set — please confirm the exact item name and price." },
  { name: "Common Collectible — Needs Naming", series: "Everyday Collectibles", price: 25, edition: "Chase Tier", condition: "See Photo", badge: "Chase", image: "/collectibles/common/common-07.jpeg", description: "Real photo added from the Most Common set — please confirm the exact item name and price." },
  { name: "Common Collectible — Needs Naming", series: "Everyday Collectibles", price: 25, edition: "Chase Tier", condition: "See Photo", badge: "Chase", image: "/collectibles/common/common-08.jpeg", description: "Real photo added from the Most Common set — please confirm the exact item name and price." },
  { name: "Super Mario — Sparks of Hope Figure", series: "Collectible Figures", price: 22, edition: "Mario + Rabbids Sparks of Hope", condition: "Mint (Sealed Box)", badge: "Chase", image: "/collectibles/common/common-09.jpeg", description: "Officially licensed Super Mario figure, factory sealed." },
  { name: "Common Collectible — Needs Naming", series: "Everyday Collectibles", price: 25, edition: "Chase Tier", condition: "See Photo", badge: "Chase", image: "/collectibles/common/common-10.jpeg", description: "Real photo added from the Most Common set — please confirm the exact item name and price." },

  // ── MOST EXPENSIVE SECTION (price-tier — high value placeholders) ──
  { name: "Premium Collectible — Needs Naming & Price Check", series: "High Value Collectibles", price: 42000, edition: "Premium Tier", condition: "See Photo", badge: "Grail", image: "/collectibles/expensive/expensive-01.jpeg", description: "Real photo added from the Most Expensive set — no price was visible in the photo. PRICE IS A ROUGH PLACEHOLDER ONLY (kept high so it stays in the Most Expensive section) — please confirm the real item name and price." },
  { name: "Premium Collectible — Needs Naming & Price Check", series: "High Value Collectibles", price: 38500, edition: "Premium Tier", condition: "See Photo", badge: "Grail", image: "/collectibles/expensive/expensive-02.jpeg", description: "Real photo added from the Most Expensive set — no price was visible in the photo. PRICE IS A ROUGH PLACEHOLDER ONLY (kept high so it stays in the Most Expensive section) — please confirm the real item name and price." },
  { name: "Premium Collectible — Needs Naming & Price Check", series: "High Value Collectibles", price: 35000, edition: "Premium Tier", condition: "See Photo", badge: "Grail", image: "/collectibles/expensive/expensive-03.jpeg", description: "Real photo added from the Most Expensive set — no price was visible in the photo. PRICE IS A ROUGH PLACEHOLDER ONLY (kept high so it stays in the Most Expensive section) — please confirm the real item name and price." },
  { name: "Premium Collectible — Needs Naming & Price Check", series: "High Value Collectibles", price: 31000, edition: "Premium Tier", condition: "See Photo", badge: "Grail", image: "/collectibles/expensive/expensive-04.jpeg", description: "Real photo added from the Most Expensive set — no price was visible in the photo. PRICE IS A ROUGH PLACEHOLDER ONLY (kept high so it stays in the Most Expensive section) — please confirm the real item name and price." },
  { name: "Premium Collectible — Needs Naming & Price Check", series: "High Value Collectibles", price: 29500, edition: "Premium Tier", condition: "See Photo", badge: "Grail", image: "/collectibles/expensive/expensive-05.jpeg", description: "Real photo added from the Most Expensive set — no price was visible in the photo. PRICE IS A ROUGH PLACEHOLDER ONLY (kept high so it stays in the Most Expensive section) — please confirm the real item name and price." },
  { name: "Premium Collectible — Needs Naming & Price Check", series: "High Value Collectibles", price: 27800, edition: "Premium Tier", condition: "See Photo", badge: "Grail", image: "/collectibles/expensive/expensive-06.jpeg", description: "Real photo added from the Most Expensive set — no price was visible in the photo. PRICE IS A ROUGH PLACEHOLDER ONLY (kept high so it stays in the Most Expensive section) — please confirm the real item name and price." },
  { name: "Premium Collectible — Needs Naming & Price Check", series: "High Value Collectibles", price: 26500, edition: "Premium Tier", condition: "See Photo", badge: "Grail", image: "/collectibles/expensive/expensive-07.jpeg", description: "Real photo added from the Most Expensive set — no price was visible in the photo. PRICE IS A ROUGH PLACEHOLDER ONLY (kept high so it stays in the Most Expensive section) — please confirm the real item name and price." },
  { name: "Premium Collectible — Needs Naming & Price Check", series: "High Value Collectibles", price: 33000, edition: "Premium Tier", condition: "See Photo", badge: "Grail", image: "/collectibles/expensive/expensive-08.jpeg", description: "Real photo added from the Most Expensive set — no price was visible in the photo. PRICE IS A ROUGH PLACEHOLDER ONLY (kept high so it stays in the Most Expensive section) — please confirm the real item name and price." },
  { name: "Premium Collectible — Needs Naming & Price Check", series: "High Value Collectibles", price: 30500, edition: "Premium Tier", condition: "See Photo", badge: "Grail", image: "/collectibles/expensive/expensive-09.jpeg", description: "Real photo added from the Most Expensive set — no price was visible in the photo. PRICE IS A ROUGH PLACEHOLDER ONLY (kept high so it stays in the Most Expensive section) — please confirm the real item name and price." },
  { name: "Premium Collectible — Needs Naming & Price Check", series: "High Value Collectibles", price: 28000, edition: "Premium Tier", condition: "See Photo", badge: "Grail", image: "/collectibles/expensive/expensive-10.jpeg", description: "Real photo added from the Most Expensive set — no price was visible in the photo. PRICE IS A ROUGH PLACEHOLDER ONLY (kept high so it stays in the Most Expensive section) — please confirm the real item name and price." },

  // ── FROM COLLECTORS FORGE SECTION (official stock) ─────────────
  { name: "LEGO Collector's Building Set", series: "Collectible Figures", price: 180, edition: "LEGO Set #5313", condition: "Mint (Sealed Box)", badge: "Limited", image: "/collectibles/from-forge/from-forge-01.jpeg", description: "LEGO branded building set, box reads \"5313\" and piece count — please confirm exact set name/price." },
  { name: "Collectors Forge Stock Item — Needs Naming", series: "Official Stock", price: 60, edition: "Official Tier", condition: "See Photo", badge: "Vintage", image: "/collectibles/from-forge/from-forge-02.jpeg", description: "Real photo added from the From Collectors Forge set — please confirm the exact item name and price." },
  { name: "Collectors Forge Stock Item — Needs Naming", series: "Official Stock", price: 60, edition: "Official Tier", condition: "See Photo", badge: "Vintage", image: "/collectibles/from-forge/from-forge-03.jpeg", description: "Real photo added from the From Collectors Forge set — please confirm the exact item name and price." },
  { name: "Collectors Forge Stock Item — Needs Naming", series: "Official Stock", price: 60, edition: "Official Tier", condition: "See Photo", badge: "Vintage", image: "/collectibles/from-forge/from-forge-04.jpeg", description: "Real photo added from the From Collectors Forge set — please confirm the exact item name and price." },
  { name: "Collectors Forge Stock Item — Needs Naming", series: "Official Stock", price: 60, edition: "Official Tier", condition: "See Photo", badge: "Vintage", image: "/collectibles/from-forge/from-forge-05.jpeg", description: "Real photo added from the From Collectors Forge set — please confirm the exact item name and price." },
  { name: "Collectors Forge Stock Item — Needs Naming", series: "Official Stock", price: 60, edition: "Official Tier", condition: "See Photo", badge: "Vintage", image: "/collectibles/from-forge/from-forge-06.jpeg", description: "Real photo added from the From Collectors Forge set — please confirm the exact item name and price." },
  { name: "2000 Pokémon Neo Genesis #9 Holo — 1st Edition (PSA Graded)", series: "Trading Cards", price: 900, edition: "1st Edition Holo, PSA Graded", condition: "Mint (Graded)", badge: "Grail", image: "/collectibles/from-forge/from-forge-07.jpeg", description: "PSA-graded 1st Edition Neo Genesis holo card. Price is an estimate — please confirm exact grade/value." },
  { name: "Star Wars Jedi: Fallen Order — Collectible Figure", series: "Collectible Figures", price: 45, edition: "Star Wars Licensed Figure", condition: "Mint (Sealed Box)", badge: "Exclusive", image: "/collectibles/from-forge/from-forge-08.jpeg", description: "Officially licensed Star Wars Jedi: Fallen Order figure, box reads \"Fallen Order\"." },
  { name: "Collectors Forge Stock Item — Needs Naming", series: "Official Stock", price: 60, edition: "Official Tier", condition: "See Photo", badge: "Vintage", image: "/collectibles/from-forge/from-forge-09.jpeg", description: "Real photo added from the From Collectors Forge set — please confirm the exact item name and price." },
  { name: "Collectors Forge Stock Item — Needs Naming", series: "Official Stock", price: 60, edition: "Official Tier", condition: "See Photo", badge: "Vintage", image: "/collectibles/from-forge/from-forge-10.jpeg", description: "Real photo added from the From Collectors Forge set — please confirm the exact item name and price." },

  // ── SHOP NOW SECTION (newest official listings) ─────────────────
  { name: "LEGO Collector's Building Set (Shop Listing)", series: "Collectible Figures", price: 180, edition: "LEGO Set #5313", condition: "Mint (Sealed Box)", badge: "Limited", image: "/collectibles/shopnow/shopnow-01.jpeg", description: "Same LEGO set listed fresh for the Shop Now section — please confirm exact set name/price." },
  { name: "New Arrival — Needs Naming", series: "New Arrivals", price: 40, edition: "Shop Now Tier", condition: "See Photo", badge: "Limited", image: "/collectibles/shopnow/shopnow-02.jpeg", description: "Real photo added from the Shop Now set — please confirm the exact item name and price." },
  { name: "New Arrival — Needs Naming", series: "New Arrivals", price: 40, edition: "Shop Now Tier", condition: "See Photo", badge: "Limited", image: "/collectibles/shopnow/shopnow-03.jpeg", description: "Real photo added from the Shop Now set — please confirm the exact item name and price." },
  { name: "New Arrival — Needs Naming", series: "New Arrivals", price: 40, edition: "Shop Now Tier", condition: "See Photo", badge: "Limited", image: "/collectibles/shopnow/shopnow-04.jpeg", description: "Real photo added from the Shop Now set — please confirm the exact item name and price." },
  { name: "New Arrival — Needs Naming", series: "New Arrivals", price: 40, edition: "Shop Now Tier", condition: "See Photo", badge: "Limited", image: "/collectibles/shopnow/shopnow-05.jpeg", description: "Real photo added from the Shop Now set — please confirm the exact item name and price." },
  { name: "New Arrival — Needs Naming", series: "New Arrivals", price: 40, edition: "Shop Now Tier", condition: "See Photo", badge: "Limited", image: "/collectibles/shopnow/shopnow-06.jpeg", description: "Real photo added from the Shop Now set — please confirm the exact item name and price." },
  { name: "New Arrival — Needs Naming", series: "New Arrivals", price: 40, edition: "Shop Now Tier", condition: "See Photo", badge: "Limited", image: "/collectibles/shopnow/shopnow-07.jpeg", description: "Real photo added from the Shop Now set — please confirm the exact item name and price." },
  { name: "New Arrival — Needs Naming", series: "New Arrivals", price: 40, edition: "Shop Now Tier", condition: "See Photo", badge: "Limited", image: "/collectibles/shopnow/shopnow-08.jpeg", description: "Real photo added from the Shop Now set — please confirm the exact item name and price." },
  { name: "New Arrival — Needs Naming", series: "New Arrivals", price: 40, edition: "Shop Now Tier", condition: "See Photo", badge: "Limited", image: "/collectibles/shopnow/shopnow-09.jpeg", description: "Real photo added from the Shop Now set — please confirm the exact item name and price." },
  { name: "New Arrival — Needs Naming", series: "New Arrivals", price: 40, edition: "Shop Now Tier", condition: "See Photo", badge: "Limited", image: "/collectibles/shopnow/shopnow-10.jpeg", description: "Real photo added from the Shop Now set — please confirm the exact item name and price." },
];

async function seedOfficialCollectibles() {
  try {
    await mongoose.connect(process.env.MONGO_URL || "mongodb://localhost:27017/collectors-forge");
    console.log("MongoDB connected for seeding official collectibles...");

    const existingOfficialCount = await Product.countDocuments({ isOfficial: true });
    if (existingOfficialCount >= 110) {
      console.log(`Already have ${existingOfficialCount} official products — skipping to avoid duplicates.`);
      process.exit(0);
    }

    const now = Date.now();
    let shopNowOffset = 0;
    const toInsert = OFFICIAL_COLLECTIBLES.map((p) => {
      const extra = {};
      // "Shop Now" batch gets the newest createdAt timestamps so it naturally
      // surfaces first on Home/Products pages (they sort by createdAt desc).
      if (p.series === "New Arrivals") {
        shopNowOffset += 1;
        extra.createdAt = new Date(now + shopNowOffset * 1000);
      }
      return {
        ...p,
        stock: Math.floor(Math.random() * 5) + 1,
        isOfficial: true,
        status: "approved",
        seller: null,
        sellerName: "",
        ...extra,
      };
    });

    await Product.insertMany(toInsert);
    console.log(`Inserted ${toInsert.length} official collectibles into the shop.`);
    process.exit(0);
  } catch (error) {
    console.error("Seeding failed:", error);
    process.exit(1);
  }
}

seedOfficialCollectibles();
