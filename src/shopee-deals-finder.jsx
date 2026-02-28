import { useState, useEffect, useRef } from "react";

const MOCK_DEALS = [
  { id: 1, name: "Xiaomi Redmi Note 13 Pro 5G 256GB", category: "Electronics", originalPrice: 589, salePrice: 349, discount: 41, rating: 4.8, sold: 12400, shop: "Xiaomi Official Store", badge: "Flash Deal", image: "📱", freeShipping: true, voucher: "S$20 off" },
  { id: 2, name: "Dyson V12 Slim Absolute Vacuum", category: "Home", originalPrice: 999, salePrice: 679, discount: 32, rating: 4.9, sold: 3200, shop: "Dyson SG Official", badge: "Top Pick", image: "🌀", freeShipping: true, voucher: "S$50 off" },
  { id: 3, name: "Nike Air Max 270 React (All Sizes)", category: "Fashion", originalPrice: 229, salePrice: 129, discount: 44, rating: 4.7, sold: 8900, shop: "Nike Singapore", badge: "Best Seller", image: "👟", freeShipping: true, voucher: null },
  { id: 4, name: "Philips Airfryer XXL HD9860", category: "Home", originalPrice: 459, salePrice: 289, discount: 37, rating: 4.8, sold: 5670, shop: "Philips Official", badge: "Flash Deal", image: "🍳", freeShipping: true, voucher: "S$30 off" },
  { id: 5, name: "Samsung Galaxy Tab S9 FE WiFi 128GB", category: "Electronics", originalPrice: 749, salePrice: 499, discount: 33, rating: 4.7, sold: 2100, shop: "Samsung SG", badge: "Limited", image: "💻", freeShipping: true, voucher: "S$40 off" },
  { id: 6, name: "Laneige Lip Sleeping Mask (Set of 3)", category: "Beauty", originalPrice: 89, salePrice: 45, discount: 49, rating: 4.9, sold: 23000, shop: "Laneige Official", badge: "Top Pick", image: "💄", freeShipping: false, voucher: null },
  { id: 7, name: "Instant Pot Duo 7-in-1 Electric Cooker 6L", category: "Home", originalPrice: 199, salePrice: 119, discount: 40, rating: 4.8, sold: 7800, shop: "InstantPot SG", badge: "Flash Deal", image: "🫕", freeShipping: true, voucher: "S$15 off" },
  { id: 8, name: "IKEA KALLAX Shelf Unit 4x4", category: "Furniture", originalPrice: 299, salePrice: 199, discount: 33, rating: 4.6, sold: 4300, shop: "IKEA Singapore", badge: null, image: "🗄️", freeShipping: false, voucher: null },
  { id: 9, name: "Logitech MX Master 3S Mouse", category: "Electronics", originalPrice: 169, salePrice: 99, discount: 41, rating: 4.9, sold: 9100, shop: "Logitech Official SG", badge: "Best Seller", image: "🖱️", freeShipping: true, voucher: "S$10 off" },
  { id: 10, name: "Anker PowerCore 26800mAh Power Bank", category: "Electronics", originalPrice: 119, salePrice: 69, discount: 42, rating: 4.8, sold: 15600, shop: "Anker Official", badge: "Flash Deal", image: "🔋", freeShipping: true, voucher: null },
  { id: 11, name: "SK-II Facial Treatment Essence 230ml", category: "Beauty", originalPrice: 329, salePrice: 219, discount: 33, rating: 4.9, sold: 6700, shop: "SK-II Official", badge: "Limited", image: "✨", freeShipping: true, voucher: "S$20 off" },
  { id: 12, name: "Herman Miller Aeron Chair Size B", category: "Furniture", originalPrice: 1899, salePrice: 1299, discount: 32, rating: 4.9, sold: 890, shop: "Herman Miller SG", badge: "Top Pick", image: "🪑", freeShipping: true, voucher: "S$100 off" },
  { id: 13, name: "New Balance 574 Sneakers", category: "Fashion", originalPrice: 159, salePrice: 89, discount: 44, rating: 4.7, sold: 11200, shop: "New Balance Official", badge: "Best Seller", image: "👟", freeShipping: true, voucher: null },
  { id: 14, name: "Nespresso Vertuo Next Coffee Machine", category: "Home", originalPrice: 349, salePrice: 199, discount: 43, rating: 4.8, sold: 4500, shop: "Nespresso Official SG", badge: "Flash Deal", image: "☕", freeShipping: true, voucher: "S$25 off" },
  { id: 15, name: "Apple AirPods Pro 2nd Gen (USB-C)", category: "Electronics", originalPrice: 379, salePrice: 279, discount: 26, rating: 4.9, sold: 18900, shop: "Apple SG Authorised", badge: "Top Pick", image: "🎧", freeShipping: true, voucher: "S$30 off" },
  { id: 16, name: "Sulwhasoo First Care Activating Serum 120ml", category: "Beauty", originalPrice: 189, salePrice: 109, discount: 42, rating: 4.8, sold: 8200, shop: "Sulwhasoo Official", badge: null, image: "🧴", freeShipping: false, voucher: "S$15 off" },
];

const CATEGORIES = ["All", "Electronics", "Home", "Fashion", "Beauty", "Furniture"];

const badgeColors = {
  "Flash Deal": { bg: "#FF4500", text: "#fff" },
  "Best Seller": { bg: "#FF6B00", text: "#fff" },
  "Top Pick": { bg: "#9B59B6", text: "#fff" },
  "Limited": { bg: "#E74C3C", text: "#fff" },
};

export default function ShopeeDeals() {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All");
  const [sortBy, setSortBy] = useState("discount");
  const [minDiscount, setMinDiscount] = useState(0);
  const [freeShipOnly, setFreeShipOnly] = useState(false);
  const [aiInsight, setAiInsight] = useState("");
  const [aiLoading, setAiLoading] = useState(false);
  const [selectedDeal, setSelectedDeal] = useState(null);
  const [wishlist, setWishlist] = useState([]);
  const [priceMax, setPriceMax] = useState(2000);
  const insightRef = useRef("");

  const filtered = MOCK_DEALS.filter(d => {
    const matchQuery = query === "" || d.name.toLowerCase().includes(query.toLowerCase()) || d.category.toLowerCase().includes(query.toLowerCase()) || d.shop.toLowerCase().includes(query.toLowerCase());
    const matchCat = category === "All" || d.category === category;
    const matchDiscount = d.discount >= minDiscount;
    const matchShip = !freeShipOnly || d.freeShipping;
    const matchPrice = d.salePrice <= priceMax;
    return matchQuery && matchCat && matchDiscount && matchShip && matchPrice;
  }).sort((a, b) => {
    if (sortBy === "discount") return b.discount - a.discount;
    if (sortBy === "price_low") return a.salePrice - b.salePrice;
    if (sortBy === "price_high") return b.salePrice - a.salePrice;
    if (sortBy === "popular") return b.sold - a.sold;
    if (sortBy === "rating") return b.rating - a.rating;
    return 0;
  });

  const getAiInsight = async (deal) => {
    setAiLoading(true);
    setAiInsight("");
    insightRef.current = "";
    try {
      const response = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "claude-sonnet-4-20250514",
          max_tokens: 300,
          stream: true,
          messages: [{
            role: "user",
            content: `You are a savvy Shopee Singapore deals advisor. Analyze this deal and give a punchy 3-sentence verdict: Is it worth buying? What to watch out for? Any tips?

Product: ${deal.name}
Original Price: S$${deal.originalPrice}
Sale Price: S$${deal.salePrice}
Discount: ${deal.discount}%
Rating: ${deal.rating}/5 (${deal.sold.toLocaleString()} sold)
Shop: ${deal.shop}
${deal.voucher ? `Voucher: ${deal.voucher}` : "No voucher"}
Free Shipping: ${deal.freeShipping ? "Yes" : "No"}

Be direct, helpful, and Singapore-savvy. Use casual SG tone. Max 3 sentences.`
          }]
        })
      });

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        const chunk = decoder.decode(value);
        const lines = chunk.split("\n").filter(l => l.startsWith("data: "));
        for (const line of lines) {
          const data = line.slice(6);
          if (data === "[DONE]") break;
          try {
            const parsed = JSON.parse(data);
            if (parsed.type === "content_block_delta" && parsed.delta?.text) {
              insightRef.current += parsed.delta.text;
              setAiInsight(insightRef.current);
            }
          } catch {}
        }
      }
    } catch (e) {
      setAiInsight("Unable to load AI insight right now. Check if this deal matches your needs manually!");
    }
    setAiLoading(false);
  };

  const toggleWishlist = (id) => {
    setWishlist(w => w.includes(id) ? w.filter(x => x !== id) : [...w, id]);
  };

  const savings = filtered.reduce((s, d) => s + (d.originalPrice - d.salePrice), 0);

  return (
    <div style={{ fontFamily: "'Syne', sans-serif", background: "#0A0A0F", minHeight: "100vh", color: "#F0EDE8" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Syne:wght@400;600;700;800&family=DM+Sans:ital,wght@0,300;0,400;0,500;1,300&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; }
        ::-webkit-scrollbar { width: 4px; } ::-webkit-scrollbar-track { background: #111; } ::-webkit-scrollbar-thumb { background: #FF6B00; border-radius: 2px; }
        .deal-card { background: #13131A; border: 1px solid #1E1E2E; border-radius: 16px; padding: 18px; cursor: pointer; transition: all 0.25s cubic-bezier(.4,0,.2,1); position: relative; overflow: hidden; }
        .deal-card::before { content: ''; position: absolute; top: 0; left: 0; right: 0; height: 2px; background: linear-gradient(90deg, transparent, #FF6B00, transparent); opacity: 0; transition: opacity 0.3s; }
        .deal-card:hover { transform: translateY(-4px); border-color: #FF6B0040; box-shadow: 0 20px 40px #FF6B0015; }
        .deal-card:hover::before { opacity: 1; }
        .deal-card.selected { border-color: #FF6B00; background: #17141E; }
        .cat-btn { background: #13131A; border: 1px solid #1E1E2E; border-radius: 100px; padding: 8px 18px; cursor: pointer; transition: all 0.2s; color: #888; font-family: 'Syne', sans-serif; font-size: 13px; font-weight: 600; letter-spacing: 0.5px; }
        .cat-btn:hover { border-color: #FF6B00; color: #FF6B00; }
        .cat-btn.active { background: #FF6B00; border-color: #FF6B00; color: #fff; }
        .search-input { background: #13131A; border: 1.5px solid #1E1E2E; border-radius: 12px; padding: 14px 18px 14px 48px; width: 100%; color: #F0EDE8; font-family: 'DM Sans', sans-serif; font-size: 15px; outline: none; transition: border-color 0.2s; }
        .search-input:focus { border-color: #FF6B00; }
        .search-input::placeholder { color: #444; }
        select { background: #13131A; border: 1px solid #1E1E2E; border-radius: 10px; padding: 10px 14px; color: #F0EDE8; font-family: 'Syne', sans-serif; font-size: 13px; outline: none; cursor: pointer; }
        select:focus { border-color: #FF6B00; }
        .toggle { background: #1E1E2E; border: none; border-radius: 100px; width: 40px; height: 22px; cursor: pointer; position: relative; transition: background 0.2s; }
        .toggle.on { background: #FF6B00; }
        .toggle-knob { position: absolute; width: 16px; height: 16px; background: white; border-radius: 50%; top: 3px; left: 3px; transition: left 0.2s; }
        .toggle.on .toggle-knob { left: 21px; }
        .stat-chip { background: #13131A; border: 1px solid #1E1E2E; border-radius: 8px; padding: 8px 14px; display: flex; flex-direction: column; align-items: center; }
        .wishlist-btn { background: transparent; border: none; cursor: pointer; font-size: 18px; transition: transform 0.2s; }
        .wishlist-btn:hover { transform: scale(1.3); }
        .shopee-btn { background: linear-gradient(135deg, #FF6B00, #FF4500); border: none; border-radius: 10px; padding: 12px 20px; color: white; font-family: 'Syne', sans-serif; font-weight: 700; font-size: 13px; cursor: pointer; width: 100%; transition: all 0.2s; letter-spacing: 0.5px; }
        .shopee-btn:hover { transform: translateY(-1px); box-shadow: 0 8px 20px #FF6B0040; }
        .range-input { -webkit-appearance: none; width: 100%; height: 4px; border-radius: 2px; background: #1E1E2E; outline: none; }
        .range-input::-webkit-slider-thumb { -webkit-appearance: none; width: 16px; height: 16px; border-radius: 50%; background: #FF6B00; cursor: pointer; }
        .grid-3 { display: grid; grid-template-columns: repeat(auto-fill, minmax(280px, 1fr)); gap: 16px; }
        @media (max-width: 700px) { .grid-3 { grid-template-columns: 1fr; } .sidebar { display: none !important; } }
        .pulse { animation: pulse 2s infinite; }
        @keyframes pulse { 0%,100%{opacity:1} 50%{opacity:0.5} }
        .shimmer { background: linear-gradient(90deg, #1E1E2E 25%, #2A2A3E 50%, #1E1E2E 75%); background-size: 200% 100%; animation: shimmer 1.5s infinite; }
        @keyframes shimmer { 0%{background-position:200% 0} 100%{background-position:-200% 0} }
        .tag { background: #FF6B0015; border: 1px solid #FF6B0030; border-radius: 6px; padding: 3px 8px; font-size: 11px; color: #FF9B50; font-weight: 600; letter-spacing: 0.5px; }
      `}</style>

      {/* Header */}
      <div style={{ borderBottom: "1px solid #1E1E2E", padding: "0 24px", background: "#0A0A0F", position: "sticky", top: 0, zIndex: 100, backdropFilter: "blur(20px)" }}>
        <div style={{ maxWidth: 1400, margin: "0 auto", display: "flex", alignItems: "center", justifyContent: "space-between", height: 64 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <div style={{ width: 36, height: 36, background: "linear-gradient(135deg, #FF6B00, #FF4500)", borderRadius: 10, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18 }}>🛍️</div>
            <div>
              <div style={{ fontWeight: 800, fontSize: 17, letterSpacing: "-0.5px", lineHeight: 1 }}>ShopeeDeals<span style={{ color: "#FF6B00" }}>.sg</span></div>
              <div style={{ fontSize: 10, color: "#555", letterSpacing: "1px", fontFamily: "'DM Sans'" }}>BEST DEALS FINDER</div>
            </div>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
            {wishlist.length > 0 && (
              <div style={{ display: "flex", alignItems: "center", gap: 6, background: "#FF6B0015", border: "1px solid #FF6B0030", borderRadius: 8, padding: "6px 12px", fontSize: 13, color: "#FF9B50" }}>
                ❤️ <strong>{wishlist.length}</strong> saved
              </div>
            )}
            <div style={{ fontSize: 12, color: "#555", fontFamily: "'DM Sans'" }}>Singapore 🇸🇬</div>
          </div>
        </div>
      </div>

      {/* Hero */}
      <div style={{ background: "linear-gradient(135deg, #0D0D15 0%, #150D0A 100%)", borderBottom: "1px solid #1E1E2E", padding: "32px 24px" }}>
        <div style={{ maxWidth: 1400, margin: "0 auto" }}>
          <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "flex-end", gap: 20, marginBottom: 28 }}>
            <div>
              <div style={{ fontSize: 11, letterSpacing: "3px", color: "#FF6B00", fontWeight: 700, marginBottom: 8, fontFamily: "'DM Sans'" }}>REAL-TIME DEAL SCANNER</div>
              <h1 style={{ fontSize: "clamp(28px, 5vw, 48px)", fontWeight: 800, letterSpacing: "-1.5px", lineHeight: 1.1 }}>
                Find the <span style={{ background: "linear-gradient(90deg, #FF6B00, #FF4500)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>hottest deals</span><br/>on Shopee SG
              </h1>
            </div>
            <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
              {[["🔥", filtered.length, "Deals Found"], ["💰", `S$${savings.toLocaleString()}`, "Total Savings"], ["⭐", "4.8+", "Avg Rating"]].map(([icon, val, label]) => (
                <div key={label} className="stat-chip">
                  <div style={{ fontSize: 18 }}>{icon}</div>
                  <div style={{ fontWeight: 800, fontSize: 20, lineHeight: 1 }}>{val}</div>
                  <div style={{ fontSize: 11, color: "#555", fontFamily: "'DM Sans'", marginTop: 2 }}>{label}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Search */}
          <div style={{ position: "relative", maxWidth: 600 }}>
            <span style={{ position: "absolute", left: 16, top: "50%", transform: "translateY(-50%)", fontSize: 18 }}>🔍</span>
            <input className="search-input" placeholder="Search products, shops, categories..." value={query} onChange={e => setQuery(e.target.value)} />
          </div>

          {/* Categories */}
          <div style={{ display: "flex", gap: 8, marginTop: 20, flexWrap: "wrap" }}>
            {CATEGORIES.map(c => (
              <button key={c} className={`cat-btn ${category === c ? "active" : ""}`} onClick={() => setCategory(c)}>{c}</button>
            ))}
          </div>
        </div>
      </div>

      {/* Main */}
      <div style={{ maxWidth: 1400, margin: "0 auto", padding: "24px", display: "flex", gap: 24, alignItems: "flex-start" }}>

        {/* Sidebar */}
        <div className="sidebar" style={{ width: 240, flexShrink: 0, position: "sticky", top: 80 }}>
          <div style={{ background: "#13131A", border: "1px solid #1E1E2E", borderRadius: 16, padding: 20 }}>
            <div style={{ fontWeight: 700, fontSize: 13, letterSpacing: "1px", color: "#555", marginBottom: 20 }}>FILTERS</div>

            <div style={{ marginBottom: 20 }}>
              <div style={{ fontWeight: 600, fontSize: 13, marginBottom: 12, color: "#F0EDE8" }}>Sort By</div>
              <select value={sortBy} onChange={e => setSortBy(e.target.value)} style={{ width: "100%" }}>
                <option value="discount">Biggest Discount</option>
                <option value="price_low">Price: Low to High</option>
                <option value="price_high">Price: High to Low</option>
                <option value="popular">Most Popular</option>
                <option value="rating">Highest Rated</option>
              </select>
            </div>

            <div style={{ marginBottom: 20 }}>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 10 }}>
                <div style={{ fontWeight: 600, fontSize: 13, color: "#F0EDE8" }}>Min Discount</div>
                <div style={{ color: "#FF6B00", fontWeight: 700, fontSize: 13 }}>{minDiscount}%</div>
              </div>
              <input type="range" className="range-input" min={0} max={60} step={5} value={minDiscount} onChange={e => setMinDiscount(+e.target.value)} />
            </div>

            <div style={{ marginBottom: 20 }}>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 10 }}>
                <div style={{ fontWeight: 600, fontSize: 13, color: "#F0EDE8" }}>Max Price</div>
                <div style={{ color: "#FF6B00", fontWeight: 700, fontSize: 13 }}>S${priceMax}</div>
              </div>
              <input type="range" className="range-input" min={50} max={2000} step={50} value={priceMax} onChange={e => setPriceMax(+e.target.value)} />
            </div>

            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
              <div style={{ fontWeight: 600, fontSize: 13, color: "#F0EDE8" }}>Free Shipping</div>
              <div className={`toggle ${freeShipOnly ? "on" : ""}`} onClick={() => setFreeShipOnly(!freeShipOnly)}>
                <div className="toggle-knob"></div>
              </div>
            </div>
          </div>

          {/* AI Panel */}
          {selectedDeal && (
            <div style={{ background: "#13131A", border: "1px solid #FF6B0030", borderRadius: 16, padding: 20, marginTop: 16 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 12 }}>
                <span style={{ fontSize: 16 }}>🤖</span>
                <div style={{ fontWeight: 700, fontSize: 13, color: "#FF9B50" }}>AI VERDICT</div>
              </div>
              <div style={{ fontWeight: 700, fontSize: 13, marginBottom: 12, color: "#F0EDE8", lineHeight: 1.4 }}>{selectedDeal.name}</div>
              {aiLoading && !aiInsight && (
                <div style={{ height: 60, borderRadius: 8, marginBottom: 8 }} className="shimmer"></div>
              )}
              {aiInsight ? (
                <p style={{ fontFamily: "'DM Sans'", fontSize: 13, lineHeight: 1.7, color: "#AAA" }}>{aiInsight}</p>
              ) : !aiLoading && (
                <button className="shopee-btn" onClick={() => getAiInsight(selectedDeal)}>Get AI Analysis</button>
              )}
            </div>
          )}
        </div>

        {/* Deals Grid */}
        <div style={{ flex: 1 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
            <div style={{ fontFamily: "'DM Sans'", color: "#555", fontSize: 14 }}>
              <span style={{ color: "#F0EDE8", fontWeight: 600 }}>{filtered.length}</span> deals found
            </div>
            <div style={{ display: "flex", gap: 8 }}>
              {["Flash Deal", "Best Seller", "Top Pick"].map(badge => (
                <div key={badge} style={{ fontSize: 11, padding: "4px 10px", borderRadius: 6, background: `${badgeColors[badge].bg}20`, border: `1px solid ${badgeColors[badge].bg}40`, color: badgeColors[badge].bg, fontWeight: 700, letterSpacing: "0.5px" }}>{badge}</div>
              ))}
            </div>
          </div>

          {filtered.length === 0 ? (
            <div style={{ textAlign: "center", padding: "80px 20px", color: "#444" }}>
              <div style={{ fontSize: 48, marginBottom: 16 }}>🔍</div>
              <div style={{ fontWeight: 700, fontSize: 18, marginBottom: 8 }}>No deals found</div>
              <div style={{ fontFamily: "'DM Sans'", fontSize: 14 }}>Try adjusting your filters</div>
            </div>
          ) : (
            <div className="grid-3">
              {filtered.map((deal) => (
                <div key={deal.id} className={`deal-card ${selectedDeal?.id === deal.id ? "selected" : ""}`}
                  onClick={() => { setSelectedDeal(deal); setAiInsight(""); }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 14 }}>
                    <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                      {deal.badge && (
                        <div style={{ fontSize: 10, padding: "3px 8px", borderRadius: 6, background: badgeColors[deal.badge].bg, color: badgeColors[deal.badge].text, fontWeight: 700, letterSpacing: "0.5px" }}>{deal.badge}</div>
                      )}
                      {deal.freeShipping && <div className="tag">FREE SHIP</div>}
                      {deal.voucher && <div className="tag">🎟 {deal.voucher}</div>}
                    </div>
                    <button className="wishlist-btn" onClick={(e) => { e.stopPropagation(); toggleWishlist(deal.id); }}>
                      {wishlist.includes(deal.id) ? "❤️" : "🤍"}
                    </button>
                  </div>

                  <div style={{ display: "flex", gap: 16, alignItems: "center", marginBottom: 14 }}>
                    <div style={{ width: 64, height: 64, background: "#0A0A0F", borderRadius: 12, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 32, flexShrink: 0, border: "1px solid #1E1E2E" }}>{deal.image}</div>
                    <div>
                      <div style={{ fontWeight: 600, fontSize: 14, lineHeight: 1.3, marginBottom: 6 }}>{deal.name}</div>
                      <div style={{ fontFamily: "'DM Sans'", fontSize: 12, color: "#555" }}>{deal.shop}</div>
                    </div>
                  </div>

                  <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between" }}>
                    <div>
                      <div style={{ fontFamily: "'DM Sans'", fontSize: 12, color: "#555", textDecoration: "line-through" }}>S${deal.originalPrice}</div>
                      <div style={{ fontSize: 22, fontWeight: 800, color: "#FF6B00", letterSpacing: "-0.5px", lineHeight: 1 }}>S${deal.salePrice}</div>
                    </div>
                    <div style={{ textAlign: "right" }}>
                      <div style={{ background: "#FF6B0015", border: "1px solid #FF6B0030", borderRadius: 8, padding: "4px 10px", color: "#FF6B00", fontWeight: 800, fontSize: 16 }}>-{deal.discount}%</div>
                    </div>
                  </div>

                  <div style={{ display: "flex", gap: 12, marginTop: 12, paddingTop: 12, borderTop: "1px solid #1E1E2E" }}>
                    <div style={{ fontFamily: "'DM Sans'", fontSize: 12, color: "#666" }}>⭐ {deal.rating}</div>
                    <div style={{ fontFamily: "'DM Sans'", fontSize: 12, color: "#666" }}>🛒 {deal.sold.toLocaleString()} sold</div>
                    <div style={{ fontFamily: "'DM Sans'", fontSize: 12, color: "#3B9E6E" }}>💰 Save S${deal.originalPrice - deal.salePrice}</div>
                  </div>

                  <button className="shopee-btn" style={{ marginTop: 14 }} onClick={(e) => { e.stopPropagation(); window.open(`https://shopee.sg/search?keyword=${encodeURIComponent(deal.name)}`, "_blank"); }}>
                    View on Shopee →
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Footer */}
      <div style={{ borderTop: "1px solid #1E1E2E", padding: "24px", textAlign: "center", color: "#333", fontFamily: "'DM Sans'", fontSize: 12, marginTop: 32 }}>
        <p>ShopeeDeals.sg — Unofficial deal aggregator for Shopee Singapore. Prices and availability may vary. Always verify on Shopee before purchasing.</p>
        <p style={{ marginTop: 6 }}>Click any deal card then "Get AI Analysis" for Claude-powered buying advice 🤖</p>
      </div>
    </div>
  );
}
