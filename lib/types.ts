export type OrderPriority = "normal" | "urgent" | "high"
export type OrderStatus = "pending" | "in_transit" | "delivered" | "cancelled"

export interface Order {
  id: string
  order_number: string
  customer_name: string
  customer_phone: string
  delivery_address: string
  latitude: number | null
  longitude: number | null
  product_name: string
  quantity: number
  priority: OrderPriority
  scheduled_time: string | null
  status: OrderStatus
  notes: string | null
  created_at: string
  updated_at: string
}
