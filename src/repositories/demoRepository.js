/**
 * FarmDirect Demo Repository Layer
 * Manages local state and localStorage persistence for the frontend demo mode.
 * Provides clean asynchronous interfaces that mimic future MERN REST endpoints.
 */

import { initialCrops } from '../data/crops';
import { initialFarmers } from '../data/farmers';
import { initialBuyers } from '../data/buyers';
import { initialOrders } from '../data/orders';
import { initialOffers } from '../data/offers';
import { initialReviews } from '../data/reviews';
import { initialNotifications } from '../data/notifications';
import { currentMandiPrices, getMandiHistory as generateMandiHistory } from '../data/mandiPrices';
import { mandiMarkets } from '../data/mandiMarkets';

const STORAGE_KEYS = {
  CROPS: 'farmdirect_demo_crops_v1',
  FARMERS: 'farmdirect_demo_farmers_v1',
  BUYERS: 'farmdirect_demo_buyers_v1',
  ORDERS: 'farmdirect_demo_orders_v1',
  OFFERS: 'farmdirect_demo_offers_v1',
  REVIEWS: 'farmdirect_demo_reviews_v1',
  NOTIFICATIONS: 'farmdirect_demo_notifications_v1',
  FAVORITES: 'farmdirect_demo_favorites_v1'
};

function getStored(key, fallback) {
  try {
    const item = localStorage.getItem(key);
    return item ? JSON.parse(item) : fallback;
  } catch (e) {
    console.error(`Error reading ${key} from localStorage:`, e);
    return fallback;
  }
}

function setStored(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (e) {
    console.error(`Error saving ${key} to localStorage:`, e);
  }
}

// Initialize seed data if not present or empty
export function initDemoStorage() {
  const existingCrops = getStored(STORAGE_KEYS.CROPS, null);
  if (!existingCrops || !Array.isArray(existingCrops) || existingCrops.length === 0) {
    setStored(STORAGE_KEYS.CROPS, initialCrops);
  }
  if (!localStorage.getItem(STORAGE_KEYS.FARMERS)) {
    setStored(STORAGE_KEYS.FARMERS, initialFarmers);
  }
  if (!localStorage.getItem(STORAGE_KEYS.BUYERS)) {
    setStored(STORAGE_KEYS.BUYERS, initialBuyers);
  }
  if (!localStorage.getItem(STORAGE_KEYS.ORDERS)) {
    setStored(STORAGE_KEYS.ORDERS, initialOrders);
  }
  if (!localStorage.getItem(STORAGE_KEYS.OFFERS)) {
    setStored(STORAGE_KEYS.OFFERS, initialOffers);
  }
  if (!localStorage.getItem(STORAGE_KEYS.REVIEWS)) {
    setStored(STORAGE_KEYS.REVIEWS, initialReviews);
  }
  if (!localStorage.getItem(STORAGE_KEYS.NOTIFICATIONS)) {
    setStored(STORAGE_KEYS.NOTIFICATIONS, initialNotifications);
  }
  if (!localStorage.getItem(STORAGE_KEYS.FAVORITES)) {
    setStored(STORAGE_KEYS.FAVORITES, ['crop-1', 'crop-3']);
  }
}

// Run initial seeding
initDemoStorage();

// Simulate network latency (50-200ms) for realistic UX states
const delay = (ms = 80) => new Promise((resolve) => setTimeout(resolve, ms));

export const demoRepository = {
  // --- CROPS ---
  async getCrops(filters = {}) {
    await delay();
    let crops = getStored(STORAGE_KEYS.CROPS, initialCrops);

    // Apply filters
    if (filters.search) {
      const q = filters.search.toLowerCase().trim();
      crops = crops.filter(
        c =>
          (c.title || '').toLowerCase().includes(q) ||
          (c.cropName || '').toLowerCase().includes(q) ||
          (c.variety || '').toLowerCase().includes(q) ||
          (c.farmerName || '').toLowerCase().includes(q) ||
          (c.location || '').toLowerCase().includes(q)
      );
    }
    if (filters.category && filters.category !== 'all') {
      const cat = filters.category.toLowerCase().trim();
      crops = crops.filter(c => {
        const cCat = (c.category || '').toLowerCase();
        if (cat === 'crops') {
          return cCat === 'crops' || cCat === 'grains' || cCat === 'pulses';
        }
        if (cat === 'grains') {
          return cCat === 'grains' || cCat === 'crops';
        }
        return cCat === cat;
      });
    }
    if (filters.state) {
      crops = crops.filter(c => c.state.toLowerCase() === filters.state.toLowerCase());
    }
    if (filters.district) {
      crops = crops.filter(c => c.district.toLowerCase() === filters.district.toLowerCase());
    }
    if (filters.minPrice !== undefined && filters.minPrice !== '') {
      crops = crops.filter(c => c.price >= Number(filters.minPrice));
    }
    if (filters.maxPrice !== undefined && filters.maxPrice !== '') {
      crops = crops.filter(c => c.price <= Number(filters.maxPrice));
    }
    if (filters.minQuantity !== undefined && filters.minQuantity !== '') {
      crops = crops.filter(c => c.availableQuantity >= Number(filters.minQuantity));
    }
    if (filters.qualityGrade && filters.qualityGrade !== 'all') {
      crops = crops.filter(c => c.qualityGrade === filters.qualityGrade);
    }
    if (filters.farmerId) {
      crops = crops.filter(c => c.farmerId === filters.farmerId);
    }
    if (!filters.includeHidden) {
      crops = crops.filter(c => c.status === 'active');
    }

    // Sort
    if (filters.sortBy === 'price_asc') {
      crops.sort((a, b) => a.price - b.price);
    } else if (filters.sortBy === 'price_desc') {
      crops.sort((a, b) => b.price - a.price);
    } else if (filters.sortBy === 'quantity_desc') {
      crops.sort((a, b) => b.availableQuantity - a.availableQuantity);
    } else {
      // Default newest
      crops.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    }

    return crops;
  },

  async getCropById(id) {
    await delay();
    const crops = getStored(STORAGE_KEYS.CROPS, initialCrops);
    const crop = crops.find(c => String(c.id) === String(id));
    if (!crop) return null;

    const farmers = getStored(STORAGE_KEYS.FARMERS, initialFarmers);
    const farmer = farmers.find(f => f.id === crop.farmerId);

    return {
      ...crop,
      farmer: farmer || {
        name: crop.farmerName,
        phone: crop.farmerPhone,
        location: crop.location,
        verified: crop.farmerVerified,
        rating: 4.8,
        reviewsCount: 20
      }
    };
  },

  async createCrop(cropData) {
    await delay();
    const crops = getStored(STORAGE_KEYS.CROPS, initialCrops);
    const newCrop = {
      ...cropData,
      id: `crop-${Date.now()}`,
      status: 'active',
      createdAt: new Date().toISOString()
    };
    crops.unshift(newCrop);
    setStored(STORAGE_KEYS.CROPS, crops);
    return newCrop;
  },

  async updateCrop(id, updateData) {
    await delay();
    const crops = getStored(STORAGE_KEYS.CROPS, initialCrops);
    const index = crops.findIndex(c => String(c.id) === String(id));
    if (index === -1) throw new Error('Crop not found');
    crops[index] = { ...crops[index], ...updateData };
    setStored(STORAGE_KEYS.CROPS, crops);
    return crops[index];
  },

  async deleteCrop(id) {
    await delay();
    let crops = getStored(STORAGE_KEYS.CROPS, initialCrops);
    crops = crops.filter(c => String(c.id) !== String(id));
    setStored(STORAGE_KEYS.CROPS, crops);
    return true;
  },

  // --- ORDERS ---
  async getOrders(filters = {}) {
    await delay();
    let orders = getStored(STORAGE_KEYS.ORDERS, initialOrders);
    if (filters.buyerId) {
      orders = orders.filter(o => o.buyerId === filters.buyerId);
    }
    if (filters.farmerId) {
      orders = orders.filter(o => o.farmerId === filters.farmerId);
    }
    if (filters.status) {
      orders = orders.filter(o => o.orderStatus.toLowerCase() === filters.status.toLowerCase());
    }
    return orders.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  },

  async getOrderById(id) {
    await delay();
    const orders = getStored(STORAGE_KEYS.ORDERS, initialOrders);
    return orders.find(o => o.id === id) || null;
  },

  async createOrder(orderData) {
    await delay();
    const orders = getStored(STORAGE_KEYS.ORDERS, initialOrders);
    let orderId = `ORD-${Math.floor(1000 + Math.random() * 9000)}`;
    while (orders.some(o => o.id === orderId)) {
      orderId = `ORD-${Math.floor(1000 + Math.random() * 9000)}`;
    }

    let stockReservedLocally = false;
    // Reduce available crop quantity when the listing exists in local demo storage
    if (orderData.cropId && orderData.quantity) {
      const crops = getStored(STORAGE_KEYS.CROPS, initialCrops);
      const cropIdx = crops.findIndex(c => String(c.id) === String(orderData.cropId));
      if (cropIdx !== -1) {
        crops[cropIdx].availableQuantity = Math.max(0, crops[cropIdx].availableQuantity - Number(orderData.quantity));
        setStored(STORAGE_KEYS.CROPS, crops);
        stockReservedLocally = true;
      }
    }

    const newOrder = {
      ...orderData,
      id: orderId,
      orderStatus: 'Placed',
      paymentStatus:
        orderData.paymentStatus ||
        (orderData.paymentMethod.includes('Escrow') ? 'paid_in_escrow' : 'pending'),
      trackingId: `FD-TRK-${Math.floor(10000 + Math.random() * 90000)}`,
      stockReservedLocally,
      createdAt: new Date().toISOString()
    };
    orders.unshift(newOrder);
    setStored(STORAGE_KEYS.ORDERS, orders);

    // Generate simulated notification for farmer
    const notifs = getStored(STORAGE_KEYS.NOTIFICATIONS, initialNotifications);
    notifs.unshift({
      id: `notif-${Date.now()}`,
      recipientId: newOrder.farmerId,
      role: 'farmer',
      title: 'New Order Received',
      message: `New order for ${newOrder.quantity} ${newOrder.unit} ${newOrder.cropTitle} from ${newOrder.buyerName}.`,
      time: 'Just now',
      read: false,
      type: 'order',
      link: '/farmer/orders'
    });
    setStored(STORAGE_KEYS.NOTIFICATIONS, notifs);

    return newOrder;
  },

  async discardPendingOrder(orderId) {
    await delay(20);
    if (!orderId) return false;

    const orders = getStored(STORAGE_KEYS.ORDERS, initialOrders);
    const idx = orders.findIndex(o => o.id === orderId);
    if (idx === -1) return false;

    const target = orders[idx];
    if (target.paymentStatus !== 'pending' || target.paymentMethod !== 'UPI Direct (Simulated)') {
      return false;
    }

    if (target.stockReservedLocally && target.cropId && target.quantity) {
      const crops = getStored(STORAGE_KEYS.CROPS, initialCrops);
      const cropIdx = crops.findIndex(c => String(c.id) === String(target.cropId));
      if (cropIdx !== -1) {
        crops[cropIdx].availableQuantity += Number(target.quantity);
        setStored(STORAGE_KEYS.CROPS, crops);
      }
    }

    orders.splice(idx, 1);
    setStored(STORAGE_KEYS.ORDERS, orders);
    return true;
  },

  async updateOrderStatus(orderId, newStatus) {
    await delay();
    const orders = getStored(STORAGE_KEYS.ORDERS, initialOrders);
    const idx = orders.findIndex(o => o.id === orderId);
    if (idx === -1) throw new Error('Order not found');
    orders[idx].orderStatus = newStatus;
    if (newStatus === 'Dispatched') {
      orders[idx].dispatchedAt = new Date().toISOString();
    }
    if (newStatus === 'Delivered' || newStatus === 'Completed') {
      orders[idx].completedAt = new Date().toISOString();
      orders[idx].paymentStatus = 'completed';
    }
    setStored(STORAGE_KEYS.ORDERS, orders);
    return orders[idx];
  },

  // --- OFFERS ---
  async getOffers(filters = {}) {
    await delay();
    let offers = getStored(STORAGE_KEYS.OFFERS, initialOffers);
    if (filters.farmerId) {
      offers = offers.filter(o => o.farmerId === filters.farmerId);
    }
    if (filters.buyerId) {
      offers = offers.filter(o => o.buyerId === filters.buyerId);
    }
    return offers.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  },

  async createOffer(offerData) {
    await delay();
    const offers = getStored(STORAGE_KEYS.OFFERS, initialOffers);
    const newOffer = {
      ...offerData,
      id: `OFF-${Math.floor(100 + Math.random() * 900)}`,
      status: 'pending',
      counterPrice: null,
      counterMessage: null,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    offers.unshift(newOffer);
    setStored(STORAGE_KEYS.OFFERS, offers);
    return newOffer;
  },

  async respondOffer(offerId, response) {
    await delay();
    const offers = getStored(STORAGE_KEYS.OFFERS, initialOffers);
    const idx = offers.findIndex(o => o.id === offerId);
    if (idx === -1) throw new Error('Offer not found');

    offers[idx] = {
      ...offers[idx],
      status: response.status, // accepted | rejected | countered
      counterPrice: response.counterPrice !== undefined ? response.counterPrice : offers[idx].counterPrice,
      counterMessage: response.counterMessage || offers[idx].counterMessage,
      updatedAt: new Date().toISOString()
    };
    setStored(STORAGE_KEYS.OFFERS, offers);
    return offers[idx];
  },

  // --- MANDI DATA ---
  async getMandiPrices(filters = {}) {
    await delay();
    let prices = [...currentMandiPrices];
    if (filters.crop && filters.crop !== 'all') {
      prices = prices.filter(p => p.crop.toLowerCase() === filters.crop.toLowerCase());
    }
    if (filters.state && filters.state !== 'all') {
      prices = prices.filter(p => p.state.toLowerCase() === filters.state.toLowerCase());
    }
    if (filters.district && filters.district !== 'all') {
      prices = prices.filter(p => p.district.toLowerCase() === filters.district.toLowerCase());
    }
    if (filters.marketId && filters.marketId !== 'all') {
      prices = prices.filter(p => p.marketId === filters.marketId);
    }
    if (filters.search) {
      const q = filters.search.toLowerCase();
      prices = prices.filter(p => p.crop.toLowerCase().includes(q) || p.marketName.toLowerCase().includes(q));
    }
    return prices;
  },

  async getMandiMarkets() {
    await delay();
    return mandiMarkets;
  },

  async getMandiHistory(crop = 'Tomato', days = 7) {
    await delay();
    return generateMandiHistory(crop, days);
  },

  // --- REVIEWS ---
  async getReviews(cropId, farmerId) {
    await delay();
    let reviews = getStored(STORAGE_KEYS.REVIEWS, initialReviews);
    if (cropId) {
      reviews = reviews.filter(r => r.cropId === cropId);
    }
    if (farmerId) {
      reviews = reviews.filter(r => r.farmerId === farmerId);
    }
    return reviews;
  },

  async createReview(reviewData) {
    await delay();
    const reviews = getStored(STORAGE_KEYS.REVIEWS, initialReviews);
    const newReview = {
      ...reviewData,
      id: `rev-${Date.now()}`,
      date: new Date().toISOString().split('T')[0],
      helpfulCount: 0
    };
    reviews.unshift(newReview);
    setStored(STORAGE_KEYS.REVIEWS, reviews);
    return newReview;
  },

  // --- NOTIFICATIONS ---
  async getNotifications(role, recipientId) {
    await delay();
    let notifs = getStored(STORAGE_KEYS.NOTIFICATIONS, initialNotifications);
    if (role) {
      notifs = notifs.filter(n => n.role === role || !n.role);
    }
    return notifs;
  },

  async markNotificationRead(id) {
    await delay();
    const notifs = getStored(STORAGE_KEYS.NOTIFICATIONS, initialNotifications);
    const idx = notifs.findIndex(n => n.id === id);
    if (idx !== -1) {
      notifs[idx].read = true;
      setStored(STORAGE_KEYS.NOTIFICATIONS, notifs);
    }
    return true;
  },

  // --- FAVORITES ---
  getFavorites() {
    return getStored(STORAGE_KEYS.FAVORITES, ['crop-1', 'crop-3']);
  },

  toggleFavorite(cropId) {
    let favs = getStored(STORAGE_KEYS.FAVORITES, []);
    if (favs.includes(cropId)) {
      favs = favs.filter(id => id !== cropId);
    } else {
      favs.push(cropId);
    }
    setStored(STORAGE_KEYS.FAVORITES, favs);
    return favs;
  },

  // --- USERS & ADMIN ---
  async getFarmers() {
    await delay();
    return getStored(STORAGE_KEYS.FARMERS, initialFarmers);
  },

  async toggleFarmerVerification(farmerId) {
    await delay();
    const farmers = getStored(STORAGE_KEYS.FARMERS, initialFarmers);
    const idx = farmers.findIndex(f => f.id === farmerId);
    if (idx !== -1) {
      farmers[idx].verified = !farmers[idx].verified;
      setStored(STORAGE_KEYS.FARMERS, farmers);

      // Also update farmer's crops verification
      const crops = getStored(STORAGE_KEYS.CROPS, initialCrops);
      crops.forEach(c => {
        if (c.farmerId === farmerId) c.farmerVerified = farmers[idx].verified;
      });
      setStored(STORAGE_KEYS.CROPS, crops);

      return farmers[idx];
    }
    throw new Error('Farmer not found');
  },

  async toggleCropVisibility(cropId) {
    await delay();
    const crops = getStored(STORAGE_KEYS.CROPS, initialCrops);
    const idx = crops.findIndex(c => c.id === cropId);
    if (idx !== -1) {
      crops[idx].status = crops[idx].status === 'active' ? 'hidden' : 'active';
      setStored(STORAGE_KEYS.CROPS, crops);
      return crops[idx];
    }
    throw new Error('Crop not found');
  },

  async getAdminMetrics() {
    await delay();
    const crops = getStored(STORAGE_KEYS.CROPS, initialCrops);
    const farmers = getStored(STORAGE_KEYS.FARMERS, initialFarmers);
    const orders = getStored(STORAGE_KEYS.ORDERS, initialOrders);
    const offers = getStored(STORAGE_KEYS.OFFERS, initialOffers);

    const totalRevenue = orders.reduce((acc, curr) => acc + (curr.totalAmount || 0), 0);
    const activeListings = crops.filter(c => c.status === 'active').length;
    const verifiedFarmers = farmers.filter(f => f.verified).length;

    return {
      totalListings: crops.length,
      activeListings,
      totalFarmers: farmers.length,
      verifiedFarmers,
      totalOrders: orders.length,
      pendingOrders: orders.filter(o => o.orderStatus === 'Placed' || o.orderStatus === 'Accepted').length,
      totalOffers: offers.length,
      totalTradeValue: totalRevenue
    };
  },

  // Reset demo storage anytime
  resetDemoData() {
    setStored(STORAGE_KEYS.CROPS, initialCrops);
    setStored(STORAGE_KEYS.FARMERS, initialFarmers);
    setStored(STORAGE_KEYS.BUYERS, initialBuyers);
    setStored(STORAGE_KEYS.ORDERS, initialOrders);
    setStored(STORAGE_KEYS.OFFERS, initialOffers);
    setStored(STORAGE_KEYS.REVIEWS, initialReviews);
    setStored(STORAGE_KEYS.NOTIFICATIONS, initialNotifications);
    setStored(STORAGE_KEYS.FAVORITES, ['crop-1', 'crop-3']);
  }
};
