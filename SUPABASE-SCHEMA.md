# 🗄️ ESTRUCTURA DE BASE DE DATOS SUPABASE

Esta es la estructura SQL completa para implementar el backend con Supabase.

---

## 📋 TABLAS

### 1. **tenants** (Restaurantes/Negocios)

```sql
CREATE TABLE tenants (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  logo TEXT,
  primary_color TEXT DEFAULT '#e11d48',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Índices
CREATE INDEX idx_tenants_slug ON tenants(slug);
```

---

### 2. **tables** (Mesas)

```sql
CREATE TABLE tables (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  number TEXT NOT NULL,
  qr_code TEXT UNIQUE NOT NULL,
  status TEXT DEFAULT 'available' CHECK (status IN ('available', 'occupied', 'reserved')),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Índices
CREATE INDEX idx_tables_tenant_id ON tables(tenant_id);
CREATE INDEX idx_tables_qr_code ON tables(qr_code);
CREATE UNIQUE INDEX idx_tables_tenant_number ON tables(tenant_id, number);
```

---

### 3. **categories** (Categorías del Menú)

```sql
CREATE TABLE categories (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  name_en TEXT NOT NULL,
  description TEXT,
  description_en TEXT,
  image_url TEXT,
  "order" INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Índices
CREATE INDEX idx_categories_tenant_id ON categories(tenant_id);
CREATE INDEX idx_categories_order ON categories(tenant_id, "order");
```

---

### 4. **items** (Productos/Platos)

```sql
CREATE TABLE items (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  category_id UUID NOT NULL REFERENCES categories(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  name_en TEXT NOT NULL,
  description TEXT NOT NULL,
  description_en TEXT NOT NULL,
  price NUMERIC(10,2) NOT NULL,
  image_url TEXT NOT NULL,
  available BOOLEAN DEFAULT true,
  popular BOOLEAN DEFAULT false,
  preparation_time INTEGER DEFAULT 15, -- minutos
  allergens TEXT[], -- array de strings
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Índices
CREATE INDEX idx_items_tenant_id ON items(tenant_id);
CREATE INDEX idx_items_category_id ON items(category_id);
CREATE INDEX idx_items_available ON items(tenant_id, available);
CREATE INDEX idx_items_popular ON items(tenant_id, popular) WHERE popular = true;
```

---

### 5. **orders** (Pedidos)

```sql
CREATE TABLE orders (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  table_id UUID NOT NULL REFERENCES tables(id) ON DELETE CASCADE,
  order_number TEXT NOT NULL,
  total NUMERIC(10,2) NOT NULL,
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'preparing', 'ready', 'completed', 'cancelled')),
  estimated_time INTEGER, -- minutos
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Índices críticos para performance
CREATE INDEX idx_orders_tenant_id ON orders(tenant_id);
CREATE INDEX idx_orders_status ON orders(tenant_id, status);
CREATE INDEX idx_orders_created_at ON orders(tenant_id, created_at DESC);
CREATE INDEX idx_orders_table_id ON orders(table_id);
CREATE UNIQUE INDEX idx_orders_number ON orders(tenant_id, order_number);

-- Índice compuesto para queries de cocina
CREATE INDEX idx_orders_kitchen ON orders(tenant_id, status, created_at DESC) 
  WHERE status IN ('pending', 'preparing', 'ready');
```

---

### 6. **order_items** (Items de Pedidos con Snapshots)

```sql
CREATE TABLE order_items (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  order_id UUID NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  item_id UUID REFERENCES items(id) ON DELETE SET NULL, -- permite null si se borra el item
  
  -- Snapshot del item al momento del pedido (crítico para historial)
  item_snapshot JSONB NOT NULL, -- guarda todo el objeto del item
  
  quantity INTEGER NOT NULL CHECK (quantity > 0),
  notes TEXT,
  unit_price NUMERIC(10,2) NOT NULL,
  subtotal NUMERIC(10,2) NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Índices
CREATE INDEX idx_order_items_order_id ON order_items(order_id);
CREATE INDEX idx_order_items_item_id ON order_items(item_id);
```

---

## 🔐 ROW LEVEL SECURITY (RLS)

### Políticas de Lectura Pública (Menú)

```sql
-- Categories: Lectura pública
ALTER TABLE categories ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public read categories" ON categories
  FOR SELECT USING (true);

-- Items: Lectura pública solo disponibles
ALTER TABLE items ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public read available items" ON items
  FOR SELECT USING (available = true);
```

### Políticas de Pedidos

```sql
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;

-- Permitir crear pedidos (público)
CREATE POLICY "Allow insert orders" ON orders
  FOR INSERT WITH CHECK (true);

-- Lectura solo del tenant
CREATE POLICY "Tenant read orders" ON orders
  FOR SELECT USING (
    tenant_id IN (
      SELECT id FROM tenants WHERE slug = current_setting('app.tenant_slug', true)
    )
  );

-- Actualización solo del tenant (para kitchen display)
CREATE POLICY "Tenant update orders" ON orders
  FOR UPDATE USING (
    tenant_id IN (
      SELECT id FROM tenants WHERE slug = current_setting('app.tenant_slug', true)
    )
  );
```

### Políticas de Order Items

```sql
ALTER TABLE order_items ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow insert order_items" ON order_items
  FOR INSERT WITH CHECK (true);

CREATE POLICY "Read order_items via order" ON order_items
  FOR SELECT USING (
    order_id IN (
      SELECT id FROM orders WHERE tenant_id IN (
        SELECT id FROM tenants WHERE slug = current_setting('app.tenant_slug', true)
      )
    )
  );
```

---

## 🔄 TRIGGERS

### Auto-update timestamps

```sql
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Aplicar a todas las tablas con updated_at
CREATE TRIGGER update_tenants_updated_at
  BEFORE UPDATE ON tenants
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER update_tables_updated_at
  BEFORE UPDATE ON tables
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER update_categories_updated_at
  BEFORE UPDATE ON categories
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER update_items_updated_at
  BEFORE UPDATE ON items
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER update_orders_updated_at
  BEFORE UPDATE ON orders
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();
```

### Generar Order Number

```sql
CREATE OR REPLACE FUNCTION generate_order_number()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.order_number IS NULL THEN
    NEW.order_number := '#' || LPAD(
      (FLOOR(RANDOM() * 9999) + 1)::TEXT,
      4,
      '0'
    );
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER set_order_number
  BEFORE INSERT ON orders
  FOR EACH ROW EXECUTE FUNCTION generate_order_number();
```

### Calcular ETA automáticamente

```sql
CREATE OR REPLACE FUNCTION calculate_estimated_time()
RETURNS TRIGGER AS $$
DECLARE
  max_prep_time INTEGER;
BEGIN
  SELECT MAX((item_snapshot->>'preparationTime')::INTEGER)
  INTO max_prep_time
  FROM order_items
  WHERE order_id = NEW.id;
  
  NEW.estimated_time := COALESCE(max_prep_time, 15);
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER set_estimated_time
  BEFORE INSERT ON orders
  FOR EACH ROW EXECUTE FUNCTION calculate_estimated_time();
```

---

## 🔔 REALTIME SUBSCRIPTIONS

### Habilitar Realtime en tablas

```sql
-- Habilitar realtime para orders (kitchen display)
ALTER PUBLICATION supabase_realtime ADD TABLE orders;

-- Habilitar realtime para order_items
ALTER PUBLICATION supabase_realtime ADD TABLE order_items;
```

### Ejemplo de Subscription (Frontend)

```typescript
import { supabase } from './supabaseClient';

// Escuchar cambios en orders del tenant
const subscription = supabase
  .channel('orders')
  .on(
    'postgres_changes',
    {
      event: '*',
      schema: 'public',
      table: 'orders',
      filter: `tenant_id=eq.${tenantId}`
    },
    (payload) => {
      console.log('Order changed:', payload);
      // Actualizar UI
    }
  )
  .subscribe();

// Cleanup
subscription.unsubscribe();
```

---

## 📊 QUERIES ÚTILES

### 1. Obtener Menú Completo

```sql
SELECT 
  c.id as category_id,
  c.name,
  c.name_en,
  json_agg(
    json_build_object(
      'id', i.id,
      'name', i.name,
      'nameEn', i.name_en,
      'description', i.description,
      'descriptionEn', i.description_en,
      'price', i.price,
      'imageUrl', i.image_url,
      'available', i.available,
      'popular', i.popular,
      'preparationTime', i.preparation_time,
      'allergens', i.allergens
    ) ORDER BY i.popular DESC, i.name
  ) as items
FROM categories c
LEFT JOIN items i ON i.category_id = c.id AND i.available = true
WHERE c.tenant_id = $1
GROUP BY c.id, c.name, c.name_en, c."order"
ORDER BY c."order";
```

### 2. Crear Pedido con Items

```typescript
// Edge Function: create-order
const { data: order, error: orderError } = await supabase
  .from('orders')
  .insert({
    tenant_id: tenantId,
    table_id: tableId,
    total: calculateTotal(items),
    status: 'pending',
  })
  .select()
  .single();

const orderItems = items.map(item => ({
  order_id: order.id,
  item_id: item.id,
  item_snapshot: item, // Snapshot completo
  quantity: item.quantity,
  notes: item.notes,
  unit_price: item.price,
  subtotal: item.price * item.quantity,
}));

await supabase.from('order_items').insert(orderItems);
```

### 3. Obtener Pedidos para Kitchen Display

```sql
SELECT 
  o.id,
  o.order_number,
  o.status,
  o.estimated_time,
  o.created_at,
  t.number as table_number,
  json_agg(
    json_build_object(
      'quantity', oi.quantity,
      'notes', oi.notes,
      'item', oi.item_snapshot
    )
  ) as items
FROM orders o
JOIN tables t ON t.id = o.table_id
JOIN order_items oi ON oi.order_id = o.id
WHERE o.tenant_id = $1
  AND o.status IN ('pending', 'preparing', 'ready')
GROUP BY o.id, o.order_number, o.status, o.estimated_time, o.created_at, t.number
ORDER BY 
  CASE o.status
    WHEN 'pending' THEN 1
    WHEN 'preparing' THEN 2
    WHEN 'ready' THEN 3
  END,
  o.created_at ASC;
```

### 4. Actualizar Estado de Pedido

```sql
UPDATE orders
SET status = $1, updated_at = NOW()
WHERE id = $2 AND tenant_id = $3
RETURNING *;
```

---

## 🚀 SEED DATA (Opcional)

```sql
-- Insertar tenant demo
INSERT INTO tenants (id, name, slug, logo, primary_color)
VALUES (
  'c1e8d2f0-1234-5678-90ab-cdef12345678',
  'Restaurant Demo',
  'restaurant-demo',
  'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=200&h=200&fit=crop',
  '#e11d48'
);

-- Insertar mesas
INSERT INTO tables (tenant_id, number, qr_code) VALUES
  ('c1e8d2f0-1234-5678-90ab-cdef12345678', '12', 'QR-TABLE-12'),
  ('c1e8d2f0-1234-5678-90ab-cdef12345678', '5', 'QR-TABLE-5');

-- Insertar categorías (ver mockData.ts para el resto)
-- ...
```

---

## ✅ CHECKLIST DE IMPLEMENTACIÓN

- [ ] Ejecutar CREATE TABLE statements
- [ ] Aplicar índices
- [ ] Configurar RLS policies
- [ ] Crear triggers (timestamps, order_number, ETA)
- [ ] Habilitar Realtime
- [ ] Insertar seed data
- [ ] Configurar Storage para imágenes (opcional)
- [ ] Crear Edge Functions para lógica de negocio
- [ ] Configurar variables de entorno en el frontend
- [ ] Reemplazar mockData con queries reales

---

## 🔗 CONEXIÓN FRONTEND

```typescript
// src/lib/supabase.ts
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
```

```bash
# .env.local
VITE_SUPABASE_URL=your-project-url
VITE_SUPABASE_ANON_KEY=your-anon-key
```
