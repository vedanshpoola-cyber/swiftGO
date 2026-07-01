"use client";

import React, { createContext, useContext, useState } from "react";

export interface CartItem {
  foodItemId: string;
  name: string;
  price: number;
  quantity: number;
  restaurantId: string;
  restaurantName: string;
}

export interface Transaction {
  id: string;
  title: string;
  amount: number;
  type: "charge" | "refund" | "topup";
  date: string;
}

export interface RideHistory {
  id: string;
  pickup: string;
  drop: string;
  type: string;
  price: number;
  status: "completed" | "in_progress" | "cancelled";
  date: string;
}

export interface OrderHistory {
  id: string;
  restaurantName: string;
  itemsCount: number;
  total: number;
  status: "completed" | "preparing" | "delivering" | "cancelled";
  date: string;
  itemsSummary: string;
}

export interface UserProfile {
  name: string;
  phone: string;
  email: string;
  avatarUrl: string;
  points: number;
}

export interface NotificationLog {
  id: string;
  title: string;
  message: string;
  time: string;
  type: "ride" | "food" | "wallet" | "safety" | "promo";
  read: boolean;
}

interface MockStoreContextProps {
  // Cart
  cartItems: CartItem[];
  addToCart: (item: Omit<CartItem, "quantity">) => void;
  removeFromCart: (foodItemId: string) => void;
  updateCartQuantity: (foodItemId: string, quantity: number) => void;
  clearCart: () => void;
  cartTotal: number;

  // Wallet
  walletBalance: number;
  transactions: Transaction[];
  topUpWallet: (amount: number) => void;
  spendWallet: (amount: number) => boolean;

  // Rides
  rides: RideHistory[];
  activeRide: RideHistory | null;
  bookRide: (pickup: string, drop: string, type: string, price: number) => void;
  completeActiveRide: () => void;
  cancelActiveRide: () => void;

  // Orders
  orders: OrderHistory[];
  placeOrder: (restaurantName: string, itemsSummary: string, total: number) => void;

  // Profile
  profile: UserProfile;
  updateProfile: (profile: Partial<UserProfile>) => void;

  // Promos
  appliedPromo: string | null;
  applyPromoCode: (code: string) => boolean;

  // Notifications
  notifications: NotificationLog[];
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;
  addNotification: (title: string, message: string, type: NotificationLog["type"]) => void;
}

const MockStoreContext = createContext<MockStoreContextProps | undefined>(undefined);

export function MockStoreProvider({ children }: { children: React.ReactNode }) {
  // Initial states
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [walletBalance, setWalletBalance] = useState<number>(2486.72);
  const [appliedPromo, setAppliedPromo] = useState<string | null>("SWIFT50");

  const [profile, setProfile] = useState<UserProfile>({
    name: "Vedant",
    phone: "+1 (555) 234-5678",
    email: "vedant@swiftgo.app",
    avatarUrl: "/assets/avatar.png",
    points: 18420
  });

  const [transactions, setTransactions] = useState<Transaction[]>([
    { id: "tx-1", title: "Swift Ride - Economy", amount: 12.40, type: "charge", date: "Today, 2:14 PM" },
    { id: "tx-2", title: "Green Garden Delivery", amount: 24.10, type: "charge", date: "Yesterday, 7:30 PM" },
    { id: "tx-3", title: "Wallet Top Up - Visa", amount: 100.00, type: "topup", date: "June 28, 11:15 AM" },
    { id: "tx-4", title: "The Urban Grill", amount: 48.50, type: "charge", date: "June 25, 8:45 PM" }
  ]);

  const [rides, setRides] = useState<RideHistory[]>([
    { id: "ride-1", pickup: "22 Market Street", drop: "Central Station", type: "Swift Economy", price: 12.40, status: "completed", date: "Today, 2:14 PM" },
    { id: "ride-2", pickup: "109 Broadway Ave", drop: "Highline Park", type: "Swift XL", price: 18.90, status: "completed", date: "Yesterday, 3:45 PM" }
  ]);

  const [activeRide, setActiveRide] = useState<RideHistory | null>(null);

  const [orders, setOrders] = useState<OrderHistory[]>([
    { id: "ord-1", restaurantName: "Green Garden", itemsCount: 2, total: 24.10, status: "completed", date: "Yesterday, 7:30 PM", itemsSummary: "Healthy Salad Bowl x1, Fresh Juice x1" },
    { id: "ord-2", restaurantName: "The Urban Grill", itemsCount: 3, total: 48.50, status: "completed", date: "June 25, 8:45 PM", itemsSummary: "Ribeye Steak x1, French Fries x2" }
  ]);

  const [notifications, setNotifications] = useState<NotificationLog[]>([
    { id: "nt-1", title: "SwiftRide Booked!", message: "Your driver is 4 minutes away in a White Tesla Model 3.", time: "4m ago", type: "ride", read: false },
    { id: "nt-2", title: "50% OFF Promo Applied", message: "Promo SWIFT50 has been successfully added to your next ride.", time: "1h ago", type: "promo", read: false },
    { id: "nt-3", title: "Refund Received", message: "$8.50 was returned to your wallet for order cancellations.", time: "Yesterday", type: "wallet", read: true },
    { id: "nt-4", title: "Account Safety Verified", message: "Your 2FA has been successfully verified.", time: "3 days ago", type: "safety", read: true }
  ]);

  // Cart operations
  const addToCart = (item: Omit<CartItem, "quantity">) => {
    setCartItems((prev) => {
      const exists = prev.find((x) => x.foodItemId === item.foodItemId);
      if (exists) {
        return prev.map((x) =>
          x.foodItemId === item.foodItemId ? { ...x, quantity: x.quantity + 1 } : x
        );
      }
      return [...prev, { ...item, quantity: 1 }];
    });
  };

  const removeFromCart = (foodItemId: string) => {
    setCartItems((prev) => prev.filter((x) => x.foodItemId !== foodItemId));
  };

  const updateCartQuantity = (foodItemId: string, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(foodItemId);
      return;
    }
    setCartItems((prev) =>
      prev.map((x) => (x.foodItemId === foodItemId ? { ...x, quantity } : x))
    );
  };

  const clearCart = () => setCartItems([]);

  const cartTotal = Number(cartItems.reduce((acc, x) => acc + x.price * x.quantity, 0).toFixed(2));

  // Wallet operations
  const topUpWallet = (amount: number) => {
    setWalletBalance((prev) => Number((prev + amount).toFixed(2)));
    const newTx: Transaction = {
      id: `tx-${Date.now()}`,
      title: "Wallet Top Up - Visa",
      amount,
      type: "topup",
      date: "Just now"
    };
    setTransactions((prev) => [newTx, ...prev]);
    addNotification("Wallet Topped Up", `$${amount.toFixed(2)} added to your balance.`, "wallet");
  };

  const spendWallet = (amount: number): boolean => {
    if (walletBalance < amount) return false;
    setWalletBalance((prev) => Number((prev - amount).toFixed(2)));
    return true;
  };

  // Ride Booking
  const bookRide = (pickup: string, drop: string, type: string, price: number) => {
    const isPaid = spendWallet(price);
    const newRide: RideHistory = {
      id: `ride-${Date.now()}`,
      pickup,
      drop,
      type,
      price,
      status: "in_progress",
      date: "Just now"
    };
    setActiveRide(newRide);
    setRides((prev) => [newRide, ...prev]);

    // Transaction record
    const newTx: Transaction = {
      id: `tx-${Date.now()}`,
      title: `Swift Ride - ${type}`,
      amount: price,
      type: "charge",
      date: "Just now"
    };
    setTransactions((prev) => [newTx, ...prev]);
    addNotification("SwiftGo Ride Booked!", `Your ride from ${pickup} to ${drop} is on its way.`, "ride");
  };

  const completeActiveRide = () => {
    if (!activeRide) return;
    setRides((prev) =>
      prev.map((r) => (r.id === activeRide.id ? { ...r, status: "completed" } : r))
    );
    setActiveRide(null);
    addNotification("Ride Completed", "Thank you for riding with SwiftGo!", "ride");
  };

  const cancelActiveRide = () => {
    if (!activeRide) return;
    setRides((prev) =>
      prev.map((r) => (r.id === activeRide.id ? { ...r, status: "cancelled" } : r))
    );
    // Refund
    setWalletBalance((prev) => Number((prev + activeRide.price).toFixed(2)));
    const refundTx: Transaction = {
      id: `tx-ref-${Date.now()}`,
      title: `Refund: Swift Ride Cancelled`,
      amount: activeRide.price,
      type: "refund",
      date: "Just now"
    };
    setTransactions((prev) => [refundTx, ...prev]);
    setActiveRide(null);
    addNotification("Ride Cancelled", "Your booking has been cancelled and funds refunded.", "ride");
  };

  // Food Ordering
  const placeOrder = (restaurantName: string, itemsSummary: string, total: number) => {
    const isPaid = spendWallet(total);
    const newOrder: OrderHistory = {
      id: `ord-${Date.now()}`,
      restaurantName,
      itemsCount: cartItems.reduce((acc, x) => acc + x.quantity, 0),
      total,
      status: "preparing",
      date: "Just now",
      itemsSummary
    };
    setOrders((prev) => [newOrder, ...prev]);

    const newTx: Transaction = {
      id: `tx-${Date.now()}`,
      title: `${restaurantName} Order`,
      amount: total,
      type: "charge",
      date: "Just now"
    };
    setTransactions((prev) => [newTx, ...prev]);
    clearCart();
    addNotification("Order Placed!", `Your order from ${restaurantName} is being prepared.`, "food");

    // Simulate order progression
    setTimeout(() => {
      setOrders((prev) =>
        prev.map((o) => (o.id === newOrder.id ? { ...o, status: "delivering" } : o))
      );
      addNotification("Order En Route", `Your food from ${restaurantName} has been picked up.`, "food");
    }, 20000);
  };

  // Profile operations
  const updateProfile = (fields: Partial<UserProfile>) => {
    setProfile((prev) => ({ ...prev, ...fields }));
  };

  // Promos operations
  const applyPromoCode = (code: string): boolean => {
    const clean = code.trim().toUpperCase();
    if (clean === "SWIFT50" || clean === "FREEFOOD") {
      setAppliedPromo(clean);
      addNotification("Promo Applied!", `Promo code ${clean} applied successfully.`, "promo");
      return true;
    }
    return false;
  };

  // Notifications operations
  const markNotificationRead = (id: string) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, read: true } : n))
    );
  };

  const markAllNotificationsRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  };

  const addNotification = (title: string, message: string, type: NotificationLog["type"]) => {
    const newNotif: NotificationLog = {
      id: `nt-${Date.now()}`,
      title,
      message,
      time: "Just now",
      type,
      read: false
    };
    setNotifications((prev) => [newNotif, ...prev]);
  };

  return (
    <MockStoreContext.Provider
      value={{
        cartItems,
        addToCart,
        removeFromCart,
        updateCartQuantity,
        clearCart,
        cartTotal,
        walletBalance,
        transactions,
        topUpWallet,
        spendWallet,
        rides,
        activeRide,
        bookRide,
        completeActiveRide,
        cancelActiveRide,
        orders,
        placeOrder,
        profile,
        updateProfile,
        appliedPromo,
        applyPromoCode,
        notifications,
        markNotificationRead,
        markAllNotificationsRead,
        addNotification
      }}
    >
      {children}
    </MockStoreContext.Provider>
  );
}

export function useMockStore() {
  const context = useContext(MockStoreContext);
  if (context === undefined) {
    throw new Error("useMockStore must be used within a MockStoreProvider");
  }
  return context;
}
