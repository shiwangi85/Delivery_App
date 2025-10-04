-- Create orders table for dairy product deliveries
CREATE TABLE IF NOT EXISTS orders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_number TEXT UNIQUE NOT NULL,
  customer_name TEXT NOT NULL,
  customer_phone TEXT NOT NULL,
  delivery_address TEXT NOT NULL,
  latitude DECIMAL(10, 8),
  longitude DECIMAL(11, 8),
  product_name TEXT NOT NULL,
  quantity INTEGER NOT NULL,
  priority TEXT CHECK (priority IN ('normal', 'urgent', 'high')) DEFAULT 'normal',
  scheduled_time TIMESTAMP,
  status TEXT CHECK (status IN ('pending', 'in_transit', 'delivered', 'cancelled')) DEFAULT 'pending',
  notes TEXT,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Create index for faster queries
CREATE INDEX IF NOT EXISTS idx_orders_status ON orders(status);
CREATE INDEX IF NOT EXISTS idx_orders_priority ON orders(priority);
CREATE INDEX IF NOT EXISTS idx_orders_scheduled_time ON orders(scheduled_time);

-- Insert sample orders for testing
INSERT INTO orders (order_number, customer_name, customer_phone, delivery_address, latitude, longitude, product_name, quantity, priority, scheduled_time, status, notes)
VALUES
  ('ORD-001', 'Rajesh Kumar', '+91-9876543210', '123 MG Road, Bangalore', 12.9716, 77.5946, 'Fresh Milk 1L', 2, 'urgent', NOW() + INTERVAL '1 hour', 'pending', 'Ring doorbell twice'),
  ('ORD-002', 'Priya Sharma', '+91-9876543211', '456 Brigade Road, Bangalore', 12.9698, 77.6025, 'Curd 500g', 3, 'normal', NOW() + INTERVAL '3 hours', 'pending', 'Leave at gate'),
  ('ORD-003', 'Amit Patel', '+91-9876543212', '789 Indiranagar, Bangalore', 12.9784, 77.6408, 'Paneer 250g', 1, 'high', NOW() + INTERVAL '30 minutes', 'pending', 'Call before delivery'),
  ('ORD-004', 'Sneha Reddy', '+91-9876543213', '321 Koramangala, Bangalore', 12.9352, 77.6245, 'Butter 100g', 2, 'normal', NOW() + INTERVAL '4 hours', 'pending', NULL),
  ('ORD-005', 'Vikram Singh', '+91-9876543214', '654 Whitefield, Bangalore', 12.9698, 77.7499, 'Ghee 500ml', 1, 'urgent', NOW() + INTERVAL '45 minutes', 'pending', 'Fragile - handle with care');
