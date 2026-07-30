// One-time script to populate the Team-Forge Official blog section.
//
// Run once from the backend folder:
//   node seedOfficialBlogs.js
//
// Safe to re-run — it skips insertion if official blogs already exist.

require("dotenv").config();
const mongoose = require("mongoose");
const Blog = require("./models/Blog");

const OFFICIAL_BLOGS = [
  { title: "How To Start Your Collectibles Journey In 2026", content: "Starting a collection can feel overwhelming with so many categories to choose from — comics, coins, trading cards, vintage watches, and more. The best approach is to pick one niche you're genuinely passionate about rather than spreading yourself thin. Research the market, follow grading standards for your category, and always buy from verified sellers. Set a realistic budget and track every purchase so you understand your collection's total value over time. Most importantly, collect what excites you — the best collections are built on passion first, investment second." },
  { title: "Grading 101: Understanding Condition Standards", content: "Condition is everything in the collectibles world. Whether it's comics, coins, or trading cards, understanding grading terminology — Mint, Near Mint, Excellent, Good — helps you buy and sell with confidence. Third-party grading services add credibility and often increase resale value significantly. Learn to inspect corners, edges, surfaces, and centering before making a purchase. A small difference in grade can mean a large difference in price, so it pays to develop a trained eye." },
  { title: "Why Scarcity Drives Collectible Value", content: "Limited print runs, discontinued production, and historical significance all contribute to scarcity — the single biggest driver of collectible value. When demand remains steady but supply shrinks over time (through loss, damage, or simply fewer being made), prices tend to climb. Understanding print run sizes and production history for your category can help you spot future grails before the broader market catches on." },
  { title: "Building A Collection On A Budget", content: "You don't need deep pockets to start collecting seriously. Focus on undervalued categories, buy in bulk lots and sort for hidden gems, and be patient — great pieces often surface at fair prices if you're willing to wait and negotiate. Set aside a fixed monthly budget rather than making impulse purchases, and prioritize quality over quantity as your collection matures." },
  { title: "Storage & Preservation: Protecting Your Investment", content: "Proper storage is the difference between a collection that holds value and one that deteriorates. Keep items away from direct sunlight, control humidity levels, and use acid-free sleeves or archival boxes wherever possible. For paper collectibles like comics and stamps, avoid plastic that traps moisture. For coins and metal pieces, handle with cotton gloves to avoid oils from skin transferring onto surfaces." },
  { title: "Spotting Fakes: A Buyer's Guide", content: "Counterfeit collectibles are unfortunately common across every category. Learn the hallmarks of authenticity for your niche — official holograms, correct weight and materials, consistent print quality, and provenance documentation. When in doubt, request close-up photos from multiple angles before buying, and lean on community expertise to verify questionable pieces before committing to a purchase." },
  { title: "The Rise Of Community Marketplaces", content: "Peer-to-peer collector marketplaces have transformed how enthusiasts buy and sell. Unlike traditional auction houses, community platforms let you message sellers directly, negotiate in real time, and build a reputation within a niche community. This shift has made rare finds more accessible while also creating new opportunities for collectors to turn their passion into income." },
  { title: "Trading Cards: From Hobby To Serious Investment", content: "What was once a schoolyard hobby has evolved into a legitimate investment category. Rookie cards, rare inserts, and limited print variants now regularly sell for thousands of dollars. Understanding print run data, player or franchise relevance, and grading population reports can help you identify undervalued cards before they take off." },
  { title: "Vintage Watches: What To Look For Before Buying", content: "A vintage watch's value hinges on originality — original dial, hands, crystal, and movement all matter. Service history, box and papers, and case condition all factor into final valuation. Always verify the movement is running accurately and ask for recent service records when buying anything mechanical." },
  { title: "Comic Books: Key Issues Every Collector Should Know", content: "Key issues — first appearances, origin stories, and major plot milestones — command significant premiums over regular issues. Building a want-list of key issues in your favorite universe is a great way to focus your collecting energy and avoid overspending on lower-demand filler issues." },
  { title: "Coin Collecting: Understanding Mint Marks & Errors", content: "Mint marks indicate where a coin was struck, and certain mint-mark combinations are dramatically rarer than others. Error coins — off-center strikes, doubled dies, and wrong planchets — can be worth many times face value. Learning to spot these details with a loupe is a rewarding skill for any serious numismatist." },
  { title: "The Psychology Of Collecting: Why We Love It", content: "Collecting taps into deep psychological drivers — nostalgia, the thrill of the hunt, and the satisfaction of completing a set. Understanding your own motivations can actually make you a smarter collector, helping you separate genuine passion purchases from impulse buys driven by fear of missing out." },
  { title: "How To Negotiate Like A Pro Collector", content: "Negotiation is a skill every serious collector should develop. Do your research beforehand, know the fair market range, and always be polite but firm. Bundling multiple items into one offer, being patient, and building rapport with sellers over time often leads to better deals than aggressive lowballing." },
  { title: "Digital vs Physical: The Future Of Collecting", content: "As digital collectibles grow in popularity, physical collecting remains uniquely tangible — you can hold history in your hands. Many collectors now blend both worlds, using digital tools to catalog and track physical collections while still valuing the tactile experience of ownership." },
  { title: "Vinyl Records: Why Physical Music Is Making A Comeback", content: "Vinyl sales have grown for over a decade straight as collectors rediscover the warmth of analog sound and the artistry of album packaging. First pressings, colored variants, and test pressings command serious premiums among dedicated collectors." },
  { title: "Action Figures: From Toy Aisle To Display Case", content: "Modern collectible figures are designed with adult collectors in mind — premium articulation, detailed sculpts, and limited production runs. Mint-in-box condition dramatically affects resale value, so many serious collectors buy doubles: one to display, one to keep sealed." },
  { title: "Postage Stamps: An Underrated Collecting Category", content: "Philately remains one of the most historically rich collecting categories, with errors and rare prints from centuries past still surfacing today. Stamps offer an accessible entry point for new collectors, with quality pieces available at every budget level." },
  { title: "Understanding Provenance & Why It Matters", content: "Provenance — the documented history of ownership — can significantly impact a collectible's value, especially for high-end pieces. Items with a clear, verifiable ownership trail are generally easier to sell and command higher trust from serious buyers." },
  { title: "Retro Gaming: Preserving Interactive History", content: "Retro game collecting goes beyond nostalgia — it's about preserving interactive history before original hardware and media degrade further. Cartridge-based games generally survive longer than optical media, making proper storage and periodic testing essential." },
  { title: "De-Cluttering Your Collection: When To Sell", content: "Every collection benefits from periodic curation. If a piece no longer sparks joy or fits your collecting focus, selling it can fund new acquisitions and keep your collection meaningful rather than just large. Selling thoughtfully also supports the wider collector community by putting pieces in the hands of enthusiasts who want them most." },
  { title: "Die-Cast Models: Precision Meets Nostalgia", content: "Die-cast model collecting rewards attention to detail — accurate liveries, opening features, and precise scale all factor into desirability. Limited production runs from specialty manufacturers often appreciate significantly faster than mass-market releases." },
  { title: "Building Relationships With Fellow Collectors", content: "Some of the best deals and rarest finds come through relationships built within the collector community, not cold marketplace searches. Attending meetups, engaging in community forums, and being generous with your own knowledge tends to come back around in unexpected ways." },
  { title: "Insurance For Collectors: Protecting High-Value Pieces", content: "Once a collection reaches meaningful value, standard home insurance often isn't enough. Specialized collectibles insurance can protect against theft, damage, and loss, giving serious collectors peace of mind as their collections grow in both size and value." },
  { title: "The Art Of The Display: Showcasing Your Collection", content: "A well-curated display does more than protect your collection — it tells a story. Lighting, arrangement, and context all elevate how a collection is experienced, whether it's a wall of framed comics or a lit display case of figures." },
  { title: "What Makes A Collectible A 'Grail' Item", content: "Grail items combine extreme rarity, cultural significance, and collector demand into pieces that rarely come to market. Identifying potential future grails early — before mainstream recognition — is one of the most rewarding pursuits in collecting." },
];

async function seedOfficialBlogs() {
  try {
    await mongoose.connect(process.env.MONGO_URL || "mongodb://localhost:27017/collectors-forge");
    console.log("MongoDB connected for seeding official blogs...");

    const existingOfficialCount = await Blog.countDocuments({ isOfficial: true });
    if (existingOfficialCount >= 20) {
      console.log(`Already have ${existingOfficialCount} official blogs — skipping to avoid duplicates.`);
      process.exit(0);
    }

    const toInsert = OFFICIAL_BLOGS.map((b) => ({
      ...b,
      coverImage: "",
      authorName: "Team-Forge",
      author: null,
      isOfficial: true,
      status: "approved",
    }));

    await Blog.insertMany(toInsert);
    console.log(`Inserted ${toInsert.length} official blog posts.`);
    process.exit(0);
  } catch (error) {
    console.error("Seeding failed:", error);
    process.exit(1);
  }
}

seedOfficialBlogs();
