/**
 * FarmDirect Demo Data - Mandi Benchmarks & Historical Price Feeds
 * NOTE: Sample benchmark data for demonstration only. Never represents live government APMC feed.
 */

export const currentMandiPrices = [
  {
    id: "mp-1",
    crop: "Tomato",
    variety: "Hybrid",
    marketId: "mkt-mandya",
    marketName: "Mandya APMC Market",
    district: "Mandya",
    state: "Karnataka",
    date: "2026-10-27",
    minPrice: 22,
    maxPrice: 32,
    modalPrice: 28,
    unit: "kg",
    arrivalsTonnes: 145,
    trend: "up", // up | down | stable
    changePercent: +7.6,
    source: "APMC Demo Benchmark Engine"
  },
  {
    id: "mp-2",
    crop: "Tomato",
    variety: "Country/Desi",
    marketId: "mkt-kolar",
    marketName: "Kolar APMC Tomato Mandi",
    district: "Kolar",
    state: "Karnataka",
    date: "2026-10-27",
    minPrice: 20,
    maxPrice: 30,
    modalPrice: 26,
    unit: "kg",
    arrivalsTonnes: 420,
    trend: "down",
    changePercent: -3.7,
    source: "APMC Demo Benchmark Engine"
  },
  {
    id: "mp-3",
    crop: "Tomato",
    variety: "Hybrid Red",
    marketId: "mkt-yeshwanthpur",
    marketName: "Bengaluru (Yeshwanthpur) APMC",
    district: "Bengaluru Urban",
    state: "Karnataka",
    date: "2026-10-27",
    minPrice: 25,
    maxPrice: 35,
    modalPrice: 31,
    unit: "kg",
    arrivalsTonnes: 280,
    trend: "up",
    changePercent: +5.1,
    source: "APMC Demo Benchmark Engine"
  },
  {
    id: "mp-4",
    crop: "Onion",
    variety: "Nashik Red",
    marketId: "mkt-lasalgaon",
    marketName: "Lasalgaon APMC",
    district: "Nashik",
    state: "Maharashtra",
    date: "2026-10-27",
    minPrice: 28,
    maxPrice: 40,
    modalPrice: 35,
    unit: "kg",
    arrivalsTonnes: 1250,
    trend: "up",
    changePercent: +12.4,
    source: "APMC Demo Benchmark Engine"
  },
  {
    id: "mp-5",
    crop: "Onion",
    variety: "Red Medium",
    marketId: "mkt-pune",
    marketName: "Pune Gultekdi Market Yard",
    district: "Pune",
    state: "Maharashtra",
    date: "2026-10-27",
    minPrice: 30,
    maxPrice: 42,
    modalPrice: 37,
    unit: "kg",
    arrivalsTonnes: 680,
    trend: "stable",
    changePercent: +0.5,
    source: "APMC Demo Benchmark Engine"
  },
  {
    id: "mp-6",
    crop: "Capsicum",
    variety: "Green Bell",
    marketId: "mkt-hassan",
    marketName: "Hassan APMC Yard",
    district: "Hassan",
    state: "Karnataka",
    date: "2026-10-27",
    minPrice: 35,
    maxPrice: 48,
    modalPrice: 42,
    unit: "kg",
    arrivalsTonnes: 65,
    trend: "down",
    changePercent: -4.5,
    source: "APMC Demo Benchmark Engine"
  },
  {
    id: "mp-7",
    crop: "Potato",
    variety: "Kufri Jyoti",
    marketId: "mkt-pune",
    marketName: "Pune Gultekdi Market Yard",
    district: "Pune",
    state: "Maharashtra",
    date: "2026-10-27",
    minPrice: 15,
    maxPrice: 24,
    modalPrice: 20,
    unit: "kg",
    arrivalsTonnes: 540,
    trend: "stable",
    changePercent: +1.2,
    source: "APMC Demo Benchmark Engine"
  },
  {
    id: "mp-8",
    crop: "Turmeric",
    variety: "Salem Bold",
    marketId: "mkt-mysuru",
    marketName: "Mysuru Bandipalya APMC",
    district: "Mysuru",
    state: "Karnataka",
    date: "2026-10-27",
    minPrice: 120,
    maxPrice: 155,
    modalPrice: 142,
    unit: "kg",
    arrivalsTonnes: 45,
    trend: "up",
    changePercent: +3.6,
    source: "APMC Demo Benchmark Engine"
  },
  {
    id: "mp-9",
    crop: "Rice",
    variety: "Sona Masoori",
    marketId: "mkt-mysuru",
    marketName: "Mysuru Bandipalya APMC",
    district: "Mysuru",
    state: "Karnataka",
    date: "2026-10-27",
    minPrice: 48,
    maxPrice: 62,
    modalPrice: 56,
    unit: "kg",
    arrivalsTonnes: 320,
    trend: "stable",
    changePercent: 0,
    source: "APMC Demo Benchmark Engine"
  },
  {
    id: "mp-10",
    crop: "Wheat",
    variety: "Sharbati",
    marketId: "mkt-pune",
    marketName: "Pune Gultekdi Market Yard",
    district: "Pune",
    state: "Maharashtra",
    date: "2026-10-27",
    minPrice: 32,
    maxPrice: 44,
    modalPrice: 38,
    unit: "kg",
    arrivalsTonnes: 390,
    trend: "down",
    changePercent: -2.1,
    source: "APMC Demo Benchmark Engine"
  }
];

/**
 * Generate 7 or 30 days of historical price trend data for any crop/market
 */
export function getMandiHistory(cropName = "Tomato", days = 7) {
  const basePrices = {
    Tomato: 28,
    Onion: 35,
    Potato: 20,
    Capsicum: 42,
    Turmeric: 142,
    Rice: 56,
    Wheat: 38,
    Jaggery: 70,
    Grapes: 85,
    Chilli: 205
  };

  const base = basePrices[cropName] || 30;
  const history = [];
  const today = new Date("2026-10-27T00:00:00Z");

  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(d.getDate() - i);
    const dateStr = d.toISOString().split("T")[0];
    const displayDate = d.toLocaleDateString("en-IN", { month: "short", day: "numeric" });

    // deterministic realistic variance
    const variance = Math.sin(i * 0.7) * (base * 0.12) + (Math.cos(i) * (base * 0.05));
    const modal = Math.round(base + variance);
    const min = Math.round(modal * 0.85);
    const max = Math.round(modal * 1.18);
    const arrivals = Math.round(150 + Math.abs(Math.sin(i * 1.3)) * 250);

    history.push({
      date: dateStr,
      displayDate,
      minPrice: min,
      maxPrice: max,
      modalPrice: modal,
      farmDirectAvg: Math.round(modal * 0.94), // FarmDirect is typically 5-8% more competitive
      arrivalsTonnes: arrivals
    });
  }

  return history;
}
