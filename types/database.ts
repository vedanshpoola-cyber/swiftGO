export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export type Database = {
  public: {
    Tables: {
      users: {
        Row: {
          id: string;
          full_name: string;
          email: string;
          avatar_url: string | null;
          phone: string | null;
          role: "user" | "admin";
          password_hash: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          full_name: string;
          email: string;
          avatar_url?: string | null;
          phone?: string | null;
          role?: "user" | "admin";
          password_hash?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["users"]["Insert"]>;
      };
      addresses: {
        Row: {
          id: string;
          user_id: string;
          title: string;
          address: string;
          latitude: number | null;
          longitude: number | null;
          is_default: boolean;
          created_at: string;
        };
        Insert: Omit<Database["public"]["Tables"]["addresses"]["Row"], "id" | "created_at"> & {
          id?: string;
          created_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["addresses"]["Insert"]>;
      };
      drivers: {
        Row: {
          id: string;
          full_name: string;
          avatar: string | null;
          vehicle_type: string;
          vehicle_number: string;
          rating: number;
          status: "available" | "busy" | "offline";
          latitude: number | null;
          longitude: number | null;
          created_at: string;
        };
        Insert: Omit<Database["public"]["Tables"]["drivers"]["Row"], "id" | "created_at"> & {
          id?: string;
          created_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["drivers"]["Insert"]>;
      };
      ride_bookings: {
        Row: {
          id: string;
          user_id: string;
          pickup_address: string;
          destination_address: string;
          pickup_lat: number | null;
          pickup_lng: number | null;
          destination_lat: number | null;
          destination_lng: number | null;
          ride_type: string;
          fare: number;
          distance: number;
          duration: number;
          status: "pending" | "confirmed" | "driver_assigned" | "in_progress" | "completed" | "cancelled";
          driver_id: string | null;
          created_at: string;
        };
        Insert: Omit<Database["public"]["Tables"]["ride_bookings"]["Row"], "id" | "created_at" | "status"> & {
          id?: string;
          status?: Database["public"]["Tables"]["ride_bookings"]["Row"]["status"];
          created_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["ride_bookings"]["Insert"]>;
      };
      restaurants: {
        Row: {
          id: string;
          name: string;
          image: string | null;
          description: string | null;
          rating: number;
          delivery_time: string;
          category: string;
          created_at: string;
        };
        Insert: Omit<Database["public"]["Tables"]["restaurants"]["Row"], "id" | "created_at"> & {
          id?: string;
          created_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["restaurants"]["Insert"]>;
      };
      food_items: {
        Row: {
          id: string;
          restaurant_id: string;
          name: string;
          image: string | null;
          description: string | null;
          price: number;
          category: string;
          created_at: string;
        };
        Insert: Omit<Database["public"]["Tables"]["food_items"]["Row"], "id" | "created_at"> & {
          id?: string;
          created_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["food_items"]["Insert"]>;
      };
      orders: {
        Row: {
          id: string;
          user_id: string;
          restaurant_id: string;
          total: number;
          status: "pending" | "confirmed" | "preparing" | "out_for_delivery" | "delivered" | "cancelled";
          payment_method: string;
          created_at: string;
        };
        Insert: Omit<Database["public"]["Tables"]["orders"]["Row"], "id" | "created_at" | "status"> & {
          id?: string;
          status?: Database["public"]["Tables"]["orders"]["Row"]["status"];
          created_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["orders"]["Insert"]>;
      };
      order_items: {
        Row: {
          id: string;
          order_id: string;
          food_item_id: string;
          quantity: number;
          subtotal: number;
        };
        Insert: Omit<Database["public"]["Tables"]["order_items"]["Row"], "id"> & { id?: string };
        Update: Partial<Database["public"]["Tables"]["order_items"]["Insert"]>;
      };
      wallet: {
        Row: {
          id: string;
          user_id: string;
          balance: number;
          updated_at: string;
        };
        Insert: Omit<Database["public"]["Tables"]["wallet"]["Row"], "id" | "updated_at"> & {
          id?: string;
          updated_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["wallet"]["Insert"]>;
      };
      transactions: {
        Row: {
          id: string;
          wallet_id: string;
          type: "top_up" | "send" | "request" | "payment" | "refund";
          amount: number;
          description: string;
          created_at: string;
        };
        Insert: Omit<Database["public"]["Tables"]["transactions"]["Row"], "id" | "created_at"> & {
          id?: string;
          created_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["transactions"]["Insert"]>;
      };
      notifications: {
        Row: {
          id: string;
          user_id: string;
          title: string;
          message: string;
          read: boolean;
          created_at: string;
        };
        Insert: Omit<Database["public"]["Tables"]["notifications"]["Row"], "id" | "created_at" | "read"> & {
          id?: string;
          read?: boolean;
          created_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["notifications"]["Insert"]>;
      };
      promo_codes: {
        Row: {
          id: string;
          code: string;
          discount: number;
          expiry_date: string;
          active: boolean;
          created_at: string;
        };
        Insert: Omit<Database["public"]["Tables"]["promo_codes"]["Row"], "id" | "created_at"> & {
          id?: string;
          created_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["promo_codes"]["Insert"]>;
      };
      reviews: {
        Row: {
          id: string;
          user_id: string;
          target_type: "driver" | "restaurant" | "food_item" | "ride";
          target_id: string;
          rating: number;
          review: string | null;
          created_at: string;
        };
        Insert: Omit<Database["public"]["Tables"]["reviews"]["Row"], "id" | "created_at"> & {
          id?: string;
          created_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["reviews"]["Insert"]>;
      };
      emergency_contacts: {
        Row: {
          id: string;
          user_id: string;
          name: string;
          phone: string;
          created_at: string;
        };
        Insert: Omit<Database["public"]["Tables"]["emergency_contacts"]["Row"], "id" | "created_at"> & {
          id?: string;
          created_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["emergency_contacts"]["Insert"]>;
      };
      support_tickets: {
        Row: {
          id: string;
          user_id: string;
          subject: string;
          description: string;
          status: "open" | "in_progress" | "resolved" | "closed";
          created_at: string;
        };
        Insert: Omit<Database["public"]["Tables"]["support_tickets"]["Row"], "id" | "created_at" | "status"> & {
          id?: string;
          status?: Database["public"]["Tables"]["support_tickets"]["Row"]["status"];
          created_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["support_tickets"]["Insert"]>;
      };
      services: {
        Row: {
          id: string;
          label: string;
          icon: string;
          sort_order: number;
          active: boolean;
        };
        Insert: Omit<Database["public"]["Tables"]["services"]["Row"], "id"> & { id?: string };
        Update: Partial<Database["public"]["Tables"]["services"]["Insert"]>;
      };
      recommendations: {
        Row: {
          id: string;
          title: string;
          subtitle: string;
          image: string | null;
          kind: string;
          active: boolean;
        };
        Insert: Omit<Database["public"]["Tables"]["recommendations"]["Row"], "id"> & { id?: string };
        Update: Partial<Database["public"]["Tables"]["recommendations"]["Insert"]>;
      };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
};
