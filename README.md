# 🍽️ Digital Menu Self-Ordering System

Sistema completo de autoservicio para restaurantes. Los clientes escanean un código QR, exploran el menú digital, realizan pedidos y hacen seguimiento en tiempo real. **Sin necesidad de instalar apps**.

## 🎯 Características Principales

- ✅ **Sin App Required**: Funciona desde el navegador web
- 🌍 **Multi-idioma**: Español e Inglés
- 🎨 **Modo Claro/Oscuro**: Cambia según preferencia del usuario
- 🛒 **Carrito Local**: Persiste entre sesiones
- 📱 **100% Responsive**: Optimizado para móviles
- ⚡ **Tracking en Tiempo Real**: Sigue el estado de tu pedido
- 👨‍🍳 **Pantalla de Cocina**: Display para gestión de pedidos
- 🎯 **Design Minimalista**: Interface profesional y moderna

## 🚀 Demo Rápido

1. **Inicia el proyecto**:
```bash
npm install
npm run dev
```

2. **Prueba el flujo completo**:
   - Visita `http://localhost:8080/`
   - Click en "Entrar a Demo"
   - Explora el menú y agrega items
   - Ve al carrito y confirma tu pedido
   - Observa el tracking en tiempo real
   - Abre `/kitchen` en otra pestaña para ver la pantalla de cocina

## 📱 Páginas y Flujo

### **Cliente**:
1. **Home** (`/`) - Landing con QR scan
2. **Menu** (`/menu`) - Catálogo de productos con filtros
3. **Item Detail** (`/item/:id`) - Detalles y personalización
4. **Cart** (`/cart`) - Revisión del carrito
5. **Checkout** (`/checkout`) - Confirmación de pedido
6. **Order Tracking** (`/order/:id`) - Seguimiento en tiempo real

### **Cocina**:
7. **Kitchen Display** (`/kitchen`) - Gestión de pedidos

## 🗂️ Estructura del Proyecto

```
src/
├── components/        # Componentes reutilizables
│   ├── Header.tsx
│   ├── MenuItemCard.tsx
│   └── ui/           # shadcn/ui components
├── contexts/         # State management
│   ├── CartContext.tsx
│   ├── LanguageContext.tsx
│   └── ThemeContext.tsx
├── data/            # Mock data (simulando Supabase)
│   └── mockData.ts
├── pages/           # Páginas de la app
├── types/           # TypeScript types
└── index.css        # Design system
```

## 🎨 Design System

**Tipografía**: Inter (Google Fonts)  
**Colores**:
- Accent: `#e11d48` (rojo moderno)
- Status colors: Amarillo (pending), Azul (preparing), Verde (ready)
- Light/Dark modes completamente funcionales

## 📊 Datos de Demo

La app incluye datos mock que simulan una estructura de base de datos Supabase:

- **1 Tenant**: Restaurant Demo
- **2 Tables**: Mesa 5, Mesa 12
- **4 Categories**: Entradas, Platos Principales, Bebidas, Postres
- **13 Items**: Variedad de productos con imágenes reales

## 🔄 Flujo de Pedido

```
QR Scan → Menú → Item Detail → Carrito → Checkout
    ↓
Crear Pedido (#XXXX)
    ↓
Tracking: Pending → Preparing → Ready → Completed
    ↓
Kitchen Display (actualización en tiempo real)
```

## 🛠️ Tecnologías

- **React 18** + TypeScript
- **Vite** - Build tool ultra-rápido
- **TailwindCSS** - Utility-first CSS
- **shadcn/ui** - Componentes UI de alta calidad
- **React Router** - Navegación
- **Context API** - State management
- **LocalStorage** - Persistencia local

## 📖 Documentación Completa

Ver [`FLUJO-APP.md`](./FLUJO-APP.md) para:
- Flujo detallado de cada página
- Estructura de datos completa
- Guía de implementación de backend con Supabase
- Arquitectura y patrones utilizados

## 🔮 Próximos Pasos (Backend)

Para convertir este MVP en una aplicación completa de producción:

1. **Conectar Supabase**:
   - Crear tablas (tenants, tables, categories, items, orders)
   - Configurar RLS policies
   - Implementar real-time subscriptions

2. **Edge Functions**:
   - `create-order`: Validación y creación de pedidos
   - `update-status`: Actualización de estados
   - `calculate-eta`: Cálculo de tiempos estimados

3. **Autenticación** (opcional):
   - Admin dashboard para restaurantes
   - Gestión de menús y pedidos

4. **Integraciones**:
   - Pasarelas de pago (Stripe, PayPal)
   - Impresoras de cocina
   - Sistemas TPV
