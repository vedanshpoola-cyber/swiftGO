"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/http";
import type { Database } from "@/types/database";
import type { z } from "zod";
import type {
  addressSchema,
  emergencyContactSchema,
  orderSchema,
  profileSchema,
  rideBookingSchema,
  walletActionSchema
} from "@/lib/validation/schemas";

type Tables = Database["public"]["Tables"];

export function useServices() {
  return useQuery({ queryKey: ["services"], queryFn: () => api<Tables["services"]["Row"][]>("/api/services") });
}

export function useRestaurants(search?: string) {
  const qs = search ? `?search=${encodeURIComponent(search)}` : "";
  return useQuery({
    queryKey: ["restaurants", search],
    queryFn: () => api<(Tables["restaurants"]["Row"] & { food_items: Tables["food_items"]["Row"][] })[]>(`/api/restaurants${qs}`)
  });
}

export function useRideHistory() {
  return useQuery({ queryKey: ["rides"], queryFn: () => api<Tables["ride_bookings"]["Row"][]>("/api/rides") });
}

export function useCreateRide() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: z.infer<typeof rideBookingSchema>) =>
      api<Tables["ride_bookings"]["Row"]>("/api/rides", { method: "POST", body: JSON.stringify(payload) }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["rides"] })
  });
}

export function useOrders() {
  return useQuery({ queryKey: ["orders"], queryFn: () => api<Tables["orders"]["Row"][]>("/api/orders") });
}

export function useCreateOrder() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: z.infer<typeof orderSchema>) =>
      api<Tables["orders"]["Row"]>("/api/orders", { method: "POST", body: JSON.stringify(payload) }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["orders"] })
  });
}

export function useWallet() {
  return useQuery({ queryKey: ["wallet"], queryFn: () => api<Tables["wallet"]["Row"] & { transactions: Tables["transactions"]["Row"][] }>("/api/wallet") });
}

export function useWalletAction() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: z.infer<typeof walletActionSchema>) => api("/api/wallet", { method: "POST", body: JSON.stringify(payload) }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["wallet"] })
  });
}

export function useProfile() {
  return useQuery({ queryKey: ["profile"], queryFn: () => api<Tables["users"]["Row"]>("/api/profile") });
}

export function useUpdateProfile() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: z.infer<typeof profileSchema>) =>
      api<Tables["users"]["Row"]>("/api/profile", { method: "PATCH", body: JSON.stringify(payload) }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["profile"] })
  });
}

export function useAddresses() {
  return useQuery({ queryKey: ["addresses"], queryFn: () => api<Tables["addresses"]["Row"][]>("/api/addresses") });
}

export function useCreateAddress() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: z.infer<typeof addressSchema>) =>
      api<Tables["addresses"]["Row"]>("/api/addresses", { method: "POST", body: JSON.stringify(payload) }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["addresses"] })
  });
}

export function useEmergencyContacts() {
  return useQuery({
    queryKey: ["emergency-contacts"],
    queryFn: () => api<Tables["emergency_contacts"]["Row"][]>("/api/emergency-contacts")
  });
}

export function useCreateEmergencyContact() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: z.infer<typeof emergencyContactSchema>) =>
      api<Tables["emergency_contacts"]["Row"]>("/api/emergency-contacts", { method: "POST", body: JSON.stringify(payload) }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["emergency-contacts"] })
  });
}
