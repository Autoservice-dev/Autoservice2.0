# 📱 FLUJO COMPLETO DE LA APLICACIÓN

## 🎯 Descripción General
Sistema de autoservicio para restaurantes tipo self-ordering. El cliente escanea QR, ve menú digital, pide desde su móvil sin app. Demo MVP completo sin autenticación.

---

## 🔄 FLUJO USUARIO (Cliente)

### 1. **HOME / LANDING** (`/`)
**Página**: `src/pages/Home.tsx`

**Elementos**:
- Logo y nombre del tenant (Restaurant Demo)
- Card con instrucciones de escaneo QR
- Botón "Entrar a Demo" → navega a `/menu`
- Grid de features (No App, Fast Service, Multi-language, Easy Payment)

**Acciones**:
- En producción: escanear QR → carga `/menu` con parámetros de mesa/tenant
- En demo: click en "Entrar a Demo"

---

### 2. **MENÚ DIGITAL** (`/menu`)
**Página**: `src/pages/Menu.tsx`

**Elementos**:
- Header fijo con:
  - Logo + nombre
  - Selector idioma (ES/EN) 🌍
  - Toggle theme (light/dark) ☀️🌙
  - Icono carrito con badge de cantidad
- Filtro de categorías (horizontal scroll):
  - Todos | Entradas | Platos Principales | Bebidas | Postres
- Grid responsive de items (cards):
  - Imagen, nombre, descripción corta
  - Precio, tiempo prep, badge "Popular"
  - Botón "Agregar al Carrito"

**Acciones**:
- Cambiar categoría → filtra items
- Click en card → navega a `/item/:id`
- Click "Agregar" → añade al carrito local (Context)
- Click en carrito → navega a `/cart`

---

### 3. **DETALLE DE ITEM** (`/item/:id`)
**Página**: `src/pages/ItemDetail.tsx`

**Elementos**:
- Imagen grande (16:9)
- Nombre y precio destacado
- Descripción completa
- Tiempo de preparación
- Alérgenos (si aplica)
- Selector de cantidad (+/-)
- Textarea para instrucciones especiales
- Botón "Agregar al Carrito · €XX.XX"

**Acciones**:
- Modificar cantidad
- Añadir notas especiales
- "Agregar al Carrito" → añade y regresa a `/menu`

---

### 4. **CARRITO** (`/cart`)
**Página**: `src/pages/Cart.tsx`

**Elementos**:
- Lista de items agregados:
  - Imagen miniatura
  - Nombre, precio unitario
  - Notas especiales (si hay)
  - Controles +/- cantidad
  - Botón eliminar
- Resumen:
  - Subtotal
  - Total (destacado)
- Botones:
  - "Seguir Comprando" → vuelve a `/menu`
  - "Realizar Pedido" → navega a `/checkout`

**Estado vacío**:
- Icono de bolsa vacía
- Mensaje + botón para ir al menú

**Datos**: Context local (localStorage)

---

### 5. **CHECKOUT** (`/checkout`)
**Página**: `src/pages/Checkout.tsx`

**Elementos**:
- Icono de confirmación
- Resumen del pedido (lista de items)
- Total destacado
- Botones:
  - "Confirmar" → crea pedido
  - "Volver" → regresa a `/cart`

**Acciones**:
- Click "Confirmar":
  1. Simula creación de pedido (1.5s)
  2. Genera Order object con:
     - ID único
     - Número de pedido (#XXXX)
     - Items con snapshot
     - Status: 'pending'
     - ETA calculado
     - Timestamp
  3. Guarda en sessionStorage
  4. Limpia carrito
  5. Navega a `/order/:id`

---

### 6. **TRACKING DE PEDIDO** (`/order/:id`)
**Página**: `src/pages/OrderTracking.tsx`

**Elementos**:
- Card principal con:
  - Icono de estado (animado)
  - Número de pedido (#XXXX)
  - Badge de estado (pending/preparing/ready/completed)
  - Tiempo estimado (si aplica)
  
- Progress tracker vertical:
  - ⏳ Pendiente
  - 🍳 En Preparación
  - 📦 Listo
  - ✅ Completado
  - (iconos y colores según estado)

- Card de detalles:
  - Lista de items con cantidades y notas
  - Total del pedido

**Comportamiento**:
- Actualización automática cada 10 segundos:
  - pending → preparing (10s)
  - preparing → ready (10s)
  - ready → completed (10s)
- Al completarse: botón "Seguir Comprando"

**Datos**: sessionStorage (`currentOrder`)

---

## 👨‍🍳 FLUJO COCINA (Kitchen Display)

### 7. **PANTALLA DE COCINA** (`/kitchen`)
**Página**: `src/pages/Kitchen.tsx`

**Elementos**:
- Header fijo:
  - Icono de chef
  - Título "Pantalla de Cocina"
  - Contador de pedidos activos

- Tabs de filtro:
  - Todos | Pendientes | En Preparación | Listos

- Grid de cards de pedidos:
  - Número de pedido
  - Número de mesa
  - Lista de items con cantidades
  - Notas especiales destacadas
  - Tiempo estimado
  - Botones de acción según estado:
    - Pending: "Iniciar Preparación"
    - Preparing: "Marcar Listo"
    - Ready: "Completar"

**Comportamiento**:
- Escucha actualizaciones de sessionStorage cada 2s
- Muestra pedido demo si existe
- Botones actualizan estado en tiempo real
- Cambios se reflejan en tracking del cliente

**Acceso**: URL directa `/kitchen` (en producción sería restringida)

---

## 🗄️ ESTRUCTURA DE DATOS (Mock Supabase)

### **Tenants**
```typescript
{
  id: string
  name: string
  slug: string
  logo?: string
  primaryColor: string
  createdAt: string
}
```

### **Tables**
```typescript
{
  id: string
  tenantId: string
  number: string
  qrCode: string
  status: 'available' | 'occupied' | 'reserved'
}
```

### **Categories**
```typescript
{
  id: string
  tenantId: string
  name: string (ES)
  nameEn: string (EN)
  description?: string
  descriptionEn?: string
  order: number
  imageUrl?: string
}
```

### **Items**
```typescript
{
  id: string
  tenantId: string
  categoryId: string
  name: string (ES)
  nameEn: string (EN)
  description: string
  descriptionEn: string
  price: number
  imageUrl: string
  available: boolean
  popular?: boolean
  preparationTime: number (minutos)
  allergens?: string[]
}
```

### **Orders**
```typescript
{
  id: string
  tenantId: string
  tableId: string
  orderNumber: string (#XXXX)
  items: OrderItem[]
  total: number
  status: 'pending' | 'preparing' | 'ready' | 'completed' | 'cancelled'
  estimatedTime?: number
  createdAt: string
  updatedAt: string
}
```

### **OrderItems**
```typescript
{
  id: string
  itemId: string
  itemSnapshot: Item (snapshot del item al momento del pedido)
  quantity: number
  notes?: string
  unitPrice: number
  subtotal: number
}
```

---

## 🎨 ARQUITECTURA FRONTEND

### **Contexts**:
1. **LanguageContext** (`src/contexts/LanguageContext.tsx`)
   - Gestiona idioma (ES/EN)
   - Provee función `t()` para traducciones
   - Persiste en localStorage

2. **ThemeContext** (`src/contexts/ThemeContext.tsx`)
   - Gestiona tema (light/dark)
   - Aplica clase al `<html>`
   - Persiste en localStorage

3. **CartContext** (`src/contexts/CartContext.tsx`)
   - Gestiona carrito local
   - Métodos: add, remove, update, clear
   - Calcula totales
   - Persiste en localStorage

### **Design System**:
- Archivo: `src/index.css`
- Tipografía: Inter (Google Fonts)
- Paleta minimalista:
  - Light: grises suaves, accent rojo (#e11d48)
  - Dark: grises oscuros, accent rojo brillante
- Status colors: pending (amarillo), preparing (azul), ready (verde), completed (gris)
- Animaciones: slide-up, fade-in

### **Componentes Clave**:
- `Header.tsx`: Navbar con idioma, theme y carrito
- `MenuItemCard.tsx`: Card de item con imagen y CTA
- UI components: shadcn/ui (Button, Card, Badge, etc.)

---

## 📂 ESTRUCTURA DE ARCHIVOS

```
src/
├── components/
│   ├── Header.tsx
│   ├── MenuItemCard.tsx
│   └── ui/ (shadcn components)
├── contexts/
│   ├── CartContext.tsx
│   ├── LanguageContext.tsx
│   └── ThemeContext.tsx
├── data/
│   └── mockData.ts (datos demo)
├── pages/
│   ├── Home.tsx
│   ├── Menu.tsx
│   ├── ItemDetail.tsx
│   ├── Cart.tsx
│   ├── Checkout.tsx
│   ├── OrderTracking.tsx
│   ├── Kitchen.tsx
│   └── NotFound.tsx
├── types/
│   └── index.ts
├── App.tsx (routing + providers)
├── index.css (design system)
└── main.tsx
```

---

## 🚀 PRÓXIMOS PASOS (Backend con Supabase)

### **Base de Datos**:
1. Crear tablas:
   - `tenants`, `tables`, `categories`, `items`, `orders`, `order_items`
2. Índices:
   - `tenant_id` + `status` + `created_at` en orders
   - `tenant_id` en todas las tablas
3. RLS policies:
   - Público: read en categories, items
   - Restringido: write en orders

### **Real-time**:
- Subscripción a tabla `orders`:
  ```typescript
  supabase
    .channel('orders')
    .on('postgres_changes', 
      { event: '*', schema: 'public', table: 'orders' },
      payload => updateKitchenDisplay(payload)
    )
    .subscribe()
  ```

### **Edge Functions** (opcional):
- `create-order`: valida y crea pedido
- `update-order-status`: actualiza estado
- `calculate-eta`: calcula tiempo estimado

### **Storage** (opcional):
- Bucket `menu-images` para imágenes de items

---

## ✅ FUNCIONALIDADES IMPLEMENTADAS

- ✅ Navegación completa (7 páginas)
- ✅ Multi-idioma (ES/EN)
- ✅ Light/Dark mode
- ✅ Carrito local (persist)
- ✅ Mock data completo (13 items, 4 categorías)
- ✅ Tracking de pedidos con auto-update
- ✅ Pantalla de cocina funcional
- ✅ Design system minimalista profesional
- ✅ Responsive (mobile-first)
- ✅ Animaciones suaves
- ✅ Tipografía profesional (Inter)

---

## 🎯 DEMO FUNCIONAL

**Flujo completo de prueba**:
1. Home → Click "Entrar a Demo"
2. Menú → Explorar categorías
3. Item Detail → Agregar 2-3 items con notas
4. Carrito → Revisar y ajustar cantidades
5. Checkout → Confirmar pedido
6. Tracking → Ver progresión automática del pedido
7. Abrir en otra pestaña `/kitchen` → Ver pedido en pantalla de cocina

**Todo funciona sin backend**, usando:
- localStorage (carrito, preferencias)
- sessionStorage (pedido actual)
- setTimeout (simulación de updates)
