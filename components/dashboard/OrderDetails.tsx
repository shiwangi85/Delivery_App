import { formatCurrency } from "@/lib/helper";
import { Order } from "@/lib/types";

export const OrderDetails: React.FC<{ order: Order; onNavigate: () => void }> = ({ 
  order, 
  onNavigate 
}) => {
  return (
    <div className="p-3 border-t">
      {/* Address */}
      <div className="text-sm text-gray-700">{order.address}</div>
      <div className="text-xs text-gray-500 mt-1">{order.phone}</div>
      
      {/* Navigate Button */}
      <div className="mt-2">
        <button 
          onClick={onNavigate}
          className="text-sm bg-blue-600 text-white px-2 py-1 rounded hover:bg-blue-700 transition-colors"
        >
          Navigate to address
        </button>
      </div>

      {/* Order Items */}
      {order.order_items && order.order_items.length > 0 && (
        <div className="mt-2 space-y-1">
          {order.order_items.map((item) => (
            <div 
              key={item.id} 
              className="flex items-center gap-2 text-sm py-1"
            >
              <div className="flex-1">
                {item.products?.title || item.product_name || 'Unknown Product'}
              </div>
              <div className="text-xs text-gray-600">
                {item.quantity} × {formatCurrency(item.price || item.products?.price || 0)}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Timestamp */}
      <div className="mt-3 text-xs text-gray-600">
        Ordered: {new Date(order.created_at).toLocaleString()}
      </div>
    </div>
  );
};