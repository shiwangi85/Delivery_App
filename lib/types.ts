export type OrderPriority = "normal" | "urgent" | "high"
export type OrderStatus = "pending" | "in_transit" | "delivered" | "cancelled" | string

// export interface Order {
//   id: string
//   order_number: string
//   customer_name: string
//   customer_phone: string
//   delivery_address: string
//   latitude: number | null
//   longitude: number | null
//   product_name: string
//   quantity: number
//   priority: OrderPriority
//   scheduled_time: string | null
//   status: OrderStatus
//   notes: string | null
//   created_at: string
//   updated_at: string
// }


export interface OrderItem {
  id: string;
  product_id: string;
  quantity: number;
  price: number;
  product_name?: string;
  products?: {
    title: string;
    image?: string;
    price: number;
  };
}

export interface Order {
  id: string;
  order_number?: string;
  customer_name?: string;
  name?: string;
  customer_phone?: string;
  delivery_address?: string;
  address?: string;
  phone?: string;
  delivery_city?: string;
  city?: string;
  delivery_state?: string;
  state?: string;
  delivery_zip_code?: string;
  zip_code?: string;
  delivery_lat?: number;
  delivery_lng?: number;
  order_items?: OrderItem[];
  latitude?: number | null
  longitude?: number | null
  product_name?: string
  quantity?: number
  priority: OrderPriority
  scheduled_time?: string | null
  status: OrderStatus
  notes?: string | null
  created_at: string
  updated_at: string
}

export type FilterType = 'all' | 'pending' | 'delivered' | 'history';
export type ViewType = 'list' | 'map';
export type SortMode = 'time' | 'distance' | 'optimal';
 