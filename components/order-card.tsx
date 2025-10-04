"use client"

import type { Order } from "@/lib/types"
import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Clock, MapPin, Package, Phone } from "lucide-react"
import { Button } from "@/components/ui/button"

interface OrderCardProps {
  order: Order
  onClick: () => void
}

export function OrderCard({ order, onClick }: OrderCardProps) {
  const priorityColors = {
    urgent: "bg-[hsl(var(--color-urgent))] text-white",
    high: "bg-[hsl(var(--color-high))] text-white",
    normal: "bg-secondary text-secondary-foreground",
  }

  const formatTime = (dateString: string | null) => {
    if (!dateString) return "Not scheduled"
    const date = new Date(dateString)
    return date.toLocaleTimeString("en-IN", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    })
  }

  const getTimeUntil = (dateString: string | null) => {
    if (!dateString) return ""
    const now = new Date().getTime()
    const scheduled = new Date(dateString).getTime()
    const diff = scheduled - now
    const minutes = Math.floor(diff / 60000)

    if (minutes < 0) return "Overdue"
    if (minutes < 60) return `${minutes}m`
    const hours = Math.floor(minutes / 60)
    return `${hours}h ${minutes % 60}m`
  }

  return (
    <Card className="p-4 cursor-pointer hover:shadow-md transition-shadow" onClick={onClick}>
      <div className="space-y-3">
        {/* Header */}
        <div className="flex items-start justify-between">
          <div>
            <h3 className="font-semibold text-foreground">{order.customer_name}</h3>
            <p className="text-xs text-muted-foreground">{order.order_number}</p>
          </div>
          <Badge className={priorityColors[order.priority]}>{order.priority.toUpperCase()}</Badge>
        </div>

        {/* Product Info */}
        <div className="flex items-center gap-2 text-sm">
          <Package className="h-4 w-4 text-muted-foreground" />
          <span className="text-foreground">
            {order.product_name} × {order.quantity}
          </span>
        </div>

        {/* Address */}
        <div className="flex items-start gap-2 text-sm">
          <MapPin className="h-4 w-4 text-muted-foreground mt-0.5 flex-shrink-0" />
          <span className="text-foreground line-clamp-2">{order.delivery_address}</span>
        </div>

        {/* Time */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-sm">
            <Clock className="h-4 w-4 text-muted-foreground" />
            <span className="text-foreground">{formatTime(order.scheduled_time)}</span>
          </div>
          <span className="text-xs font-medium text-primary">{getTimeUntil(order.scheduled_time)}</span>
        </div>

        {/* Notes */}
        {order.notes && (
          <p className="text-xs text-muted-foreground italic border-l-2 border-border pl-2">{order.notes}</p>
        )}

        {/* Actions */}
        <div className="flex gap-2 pt-2">
          <Button
            variant="outline"
            size="sm"
            className="flex-1 bg-transparent"
            onClick={(e) => {
              e.stopPropagation()
              window.location.href = `tel:${order.customer_phone}`
            }}
          >
            <Phone className="h-4 w-4 mr-1" />
            Call
          </Button>
          <Button
            size="sm"
            className="flex-1 bg-accent hover:bg-accent/90"
            onClick={(e) => {
              e.stopPropagation()
              onClick()
            }}
          >
            <MapPin className="h-4 w-4 mr-1" />
            Navigate
          </Button>
        </div>
      </div>
    </Card>
  )
}
