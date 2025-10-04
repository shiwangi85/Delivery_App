import { Menu, Bell } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"

interface HeaderProps {
  orderCount: number
}

export function Header({ orderCount }: HeaderProps) {
  const hasUrgentOrders = orderCount > 0

  return (
    <header className="sticky top-0 z-50 border-b border-border bg-card px-4 py-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="icon" className="h-9 w-9">
            <Menu className="h-5 w-5" />
          </Button>
          <div>
            <h1 className="text-lg font-semibold text-foreground">Delivery Dashboard</h1>
            <p className="text-xs text-muted-foreground">
              {orderCount} pending {orderCount === 1 ? "order" : "orders"}
            </p>
          </div>
        </div>
        <Button variant="ghost" size="icon" className="h-9 w-9 relative">
          <Bell className="h-5 w-5" />
          {hasUrgentOrders && (
            <Badge className="absolute -top-1 -right-1 h-5 w-5 flex items-center justify-center p-0 text-[10px] bg-red-500 text-white">
              {orderCount > 9 ? "9+" : orderCount}
            </Badge>
          )}
        </Button>
      </div>
    </header>
  )
}
