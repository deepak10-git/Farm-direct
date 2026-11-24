/**
 * FarmDirect Demo Data - Price Negotiation Offers
 * Supports: Submit Offer, Accept, Reject, Counter-Offer
 */
export const initialOffers = [
  {
    id: "OFF-301",
    cropId: "crop-1",
    cropTitle: "Organic Red Hybrid Tomatoes",
    cropImage: "https://images.unsplash.com/photo-1592924357228-91a4daadcfea?auto=format&fit=crop&w=400&q=80",
    farmerId: "farmer-1",
    farmerName: "Ramesh Gowda",
    buyerId: "buyer-1",
    buyerName: "Priya Sharma",
    buyerCompany: "Priya Fresh Foods Ltd",
    originalPrice: 24,
    offeredPrice: 21,
    quantity: 1500,
    unit: "kg",
    totalOfferedAmount: 31500,
    status: "countered", // pending | accepted | rejected | countered
    counterPrice: 22.5,
    message: "We need 1.5 tonnes weekly for our sauce packaging line. Can you do ₹21/kg?",
    counterMessage: "We can do ₹22.5/kg since we incur organic compost packaging costs.",
    createdAt: "2026-10-26T10:00:00Z",
    updatedAt: "2026-10-26T14:30:00Z"
  },
  {
    id: "OFF-302",
    cropId: "crop-2",
    cropTitle: "Nashik Medium Red Onions (Export Grade)",
    cropImage: "https://images.unsplash.com/photo-1618512496248-a07fe83aa8cb?auto=format&fit=crop&w=400&q=80",
    farmerId: "farmer-2",
    farmerName: "Prakash Jadhav",
    buyerId: "buyer-1",
    buyerName: "Priya Sharma",
    buyerCompany: "Priya Fresh Foods Ltd",
    originalPrice: 32,
    offeredPrice: 29,
    quantity: 5000,
    unit: "kg",
    totalOfferedAmount: 145000,
    status: "pending",
    counterPrice: null,
    message: "Looking for a full 5-tonne truckload pickup from your Nashik farm directly.",
    counterMessage: null,
    createdAt: "2026-10-27T09:15:00Z",
    updatedAt: "2026-10-27T09:15:00Z"
  },
  {
    id: "OFF-303",
    cropId: "crop-4",
    cropTitle: "Kufri Jyoti Table Potatoes",
    cropImage: "https://images.unsplash.com/photo-1518977676601-b53f82aba655?auto=format&fit=crop&w=400&q=80",
    farmerId: "farmer-4",
    farmerName: "Suresh Patel",
    buyerId: "buyer-1",
    buyerName: "Priya Sharma",
    buyerCompany: "Priya Fresh Foods Ltd",
    originalPrice: 18,
    offeredPrice: 16,
    quantity: 4000,
    unit: "kg",
    totalOfferedAmount: 64000,
    status: "accepted",
    counterPrice: null,
    message: "Regular supply required for central retail dispatch.",
    counterMessage: "Accepted! We will pack into standard 50kg sacks.",
    createdAt: "2026-10-24T12:00:00Z",
    updatedAt: "2026-10-25T10:00:00Z"
  }
];
