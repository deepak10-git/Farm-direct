/**
 * FarmDirect Demo Data - In-App Notifications
 */
export const initialNotifications = [
  {
    id: "notif-1",
    recipientId: "farmer-1",
    role: "farmer",
    title: "New Counter-Offer Received",
    message: "Priya Sharma responded with ₹22.5/kg for 1,500 kg Tomatoes.",
    time: "2 hours ago",
    read: false,
    type: "offer",
    link: "/farmer/offers"
  },
  {
    id: "notif-2",
    recipientId: "farmer-1",
    role: "farmer",
    title: "Dispatch Reminder",
    message: "Order ORD-9421 scheduled for pickup via Tata 407 today.",
    time: "5 hours ago",
    read: false,
    type: "order",
    link: "/farmer/orders"
  },
  {
    id: "notif-3",
    recipientId: "buyer-1",
    role: "buyer",
    title: "Order Dispatched!",
    message: "Order ORD-9421 (500 kg Hybrid Tomatoes) is in transit with tracking FD-TRK-78921.",
    time: "1 day ago",
    read: true,
    type: "order",
    link: "/buyer/orders"
  },
  {
    id: "notif-4",
    recipientId: "buyer-1",
    role: "buyer",
    title: "Mandi Benchmark Alert",
    message: "Lasalgaon onion rates surged by 12.4% today due to supply shifts.",
    time: "1 day ago",
    read: true,
    type: "mandi",
    link: "/mandi"
  },
  {
    id: "notif-5",
    recipientId: "farmer-1",
    role: "farmer",
    title: "Profile Verified",
    message: "Karnataka APMC Liaison verified Gowda Organic Farms badge.",
    time: "3 days ago",
    read: true,
    type: "system",
    link: "/farmer/profile"
  }
];
