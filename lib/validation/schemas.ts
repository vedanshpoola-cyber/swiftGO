import { z } from "zod";

export const profileSchema = z.object({
  full_name: z.string().min(2),
  phone: z.string().optional().nullable(),
  avatar_url: z.string().url().optional().nullable()
});

export const addressSchema = z.object({
  title: z.string().min(2),
  address: z.string().min(5),
  latitude: z.number().optional().nullable(),
  longitude: z.number().optional().nullable(),
  is_default: z.boolean().default(false)
});

export const rideBookingSchema = z.object({
  pickup_address: z.string().min(3),
  destination_address: z.string().min(3),
  pickup_lat: z.number().optional().nullable(),
  pickup_lng: z.number().optional().nullable(),
  destination_lat: z.number().optional().nullable(),
  destination_lng: z.number().optional().nullable(),
  ride_type: z.string().min(2),
  fare: z.number().nonnegative(),
  distance: z.number().nonnegative(),
  duration: z.number().int().nonnegative(),
  driver_id: z.string().uuid().optional().nullable()
});

export const orderItemSchema = z.object({
  food_item_id: z.string().uuid(),
  quantity: z.number().int().positive(),
  subtotal: z.number().nonnegative()
});

export const orderSchema = z.object({
  restaurant_id: z.string().uuid(),
  total: z.number().nonnegative(),
  payment_method: z.string().min(2),
  items: z.array(orderItemSchema).min(1)
});

export const walletActionSchema = z.object({
  type: z.enum(["top_up", "send", "request", "payment", "refund"]),
  amount: z.number().positive(),
  description: z.string().min(1).default("Transaction")
});

export const emergencyContactSchema = z.object({
  name: z.string().min(2),
  phone: z.string().min(5)
});

export const supportTicketSchema = z.object({
  subject: z.string().min(3),
  description: z.string().min(10)
});

export const restaurantSchema = z.object({
  name: z.string().min(2),
  image: z.string().optional().nullable(),
  description: z.string().optional().nullable(),
  rating: z.number().min(0).max(5),
  delivery_time: z.string().min(1),
  category: z.string().min(1)
});

export const foodItemSchema = z.object({
  restaurant_id: z.string().uuid(),
  name: z.string().min(2),
  image: z.string().optional().nullable(),
  description: z.string().optional().nullable(),
  price: z.number().nonnegative(),
  category: z.string().min(1)
});

export const promoCodeSchema = z.object({
  code: z.string().min(2),
  discount: z.number().min(0).max(100),
  expiry_date: z.string(),
  active: z.boolean()
});

export const driverSchema = z.object({
  full_name: z.string().min(2),
  avatar: z.string().optional().nullable(),
  vehicle_type: z.string().min(2),
  vehicle_number: z.string().min(2),
  rating: z.number().min(0).max(5).default(5),
  status: z.enum(["available", "busy", "offline"]),
  latitude: z.number().optional().nullable(),
  longitude: z.number().optional().nullable()
});
