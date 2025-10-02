import React, { createContext, useContext, useState, useEffect } from 'react';
import type { Language } from '@/types';

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: string) => string;
}

const translations = {
  es: {
    // Header
    'language': 'Idioma',
    'theme': 'Tema',
    'light': 'Claro',
    'dark': 'Oscuro',
    
    // Home
    'welcome': 'Bienvenido',
    'scanQR': 'Escanea el código QR',
    'scanDescription': 'Usa la cámara de tu teléfono para escanear el código QR en tu mesa',
    'demoMode': 'Modo Demo',
    'enterDemo': 'Ingresar a Demo',
    
    // Menu
    'menu': 'Menú',
    'categories': 'Categorías',
    'popular': 'Popular',
    'addToCart': 'Agregar al Carrito',
    'viewDetails': 'Ver Detalles',
    'preparationTime': 'Tiempo de preparación',
    'minutes': 'min',
    'allergens': 'Alérgenos',
    'specialInstructions': 'Instrucciones especiales',
    'quantity': 'Cantidad',
    
    // Cart
    'cart': 'Carrito',
    'emptyCart': 'Tu carrito está vacío',
    'startShopping': 'Comienza a explorar nuestro menú',
    'subtotal': 'Subtotal',
    'total': 'Total',
    'placeOrder': 'Realizar Pedido',
    'continueShopping': 'Seguir Comprando',
    'removeItem': 'Eliminar',
    'reviewOrder': 'Revisa tu pedido antes de confirmar',
    
    // Order
    'orderPlaced': 'Pedido Realizado',
    'orderNumber': 'Número de Pedido',
    'orderStatus': 'Estado del Pedido',
    'estimatedTime': 'Tiempo Estimado',
    'orderDetails': 'Detalles del Pedido',
    'trackOrder': 'Seguir Pedido',
    
    // Order Status
    'pending': 'Pendiente',
    'preparing': 'En Preparación',
    'ready': 'Listo',
    'completed': 'Completado',
    'cancelled': 'Cancelado',
    
    // Kitchen
    'kitchenDisplay': 'Pantalla de Cocina',
    'newOrders': 'Nuevos Pedidos',
    'inProgress': 'En Progreso',
    'table': 'Mesa',
    'startPreparing': 'Iniciar Preparación',
    'markReady': 'Marcar Listo',
    'markCompleted': 'Completar',
    'all': 'Todos',
    'noOrders': 'No hay pedidos aún',
    'noItems': 'No se encontraron artículos',
    'unavailable': 'No disponible',
    
    // Common
    'close': 'Cerrar',
    'cancel': 'Cancelar',
    'confirm': 'Confirmar',
    'back': 'Volver',
    'next': 'Siguiente',
    'save': 'Guardar',
    'loading': 'Cargando...',
    'error': 'Error',
    'success': 'Éxito',
    'noAppRequired': 'No requiere instalar aplicación',
    
    // Search
    'searchPlaceholder': 'Buscar platos...',
    'viewAll': 'Ver Todos',
    'result': 'resultado',
    'results': 'resultados',
    'for': 'para',
    'noResults': 'No se encontraron resultados',
    'tryDifferentSearch': 'Intenta con otra búsqueda o filtro',
    'clearFilters': 'Limpiar Filtros',
  },
  en: {
    // Header
    'language': 'Language',
    'theme': 'Theme',
    'light': 'Light',
    'dark': 'Dark',
    
    // Home
    'welcome': 'Welcome',
    'scanQR': 'Scan the QR Code',
    'scanDescription': 'Use your phone camera to scan the QR code on your table',
    'demoMode': 'Demo Mode',
    'enterDemo': 'Enter Demo',
    
    // Menu
    'menu': 'Menu',
    'categories': 'Categories',
    'popular': 'Popular',
    'addToCart': 'Add to Cart',
    'viewDetails': 'View Details',
    'preparationTime': 'Prep time',
    'minutes': 'min',
    'allergens': 'Allergens',
    'specialInstructions': 'Special instructions',
    'quantity': 'Quantity',
    
    // Cart
    'cart': 'Cart',
    'emptyCart': 'Your cart is empty',
    'startShopping': 'Start exploring our menu',
    'subtotal': 'Subtotal',
    'total': 'Total',
    'placeOrder': 'Place Order',
    'continueShopping': 'Continue Shopping',
    'removeItem': 'Remove',
    'reviewOrder': 'Review your order before confirming',
    
    // Order
    'orderPlaced': 'Order Placed',
    'orderNumber': 'Order Number',
    'orderStatus': 'Order Status',
    'estimatedTime': 'Estimated Time',
    'orderDetails': 'Order Details',
    'trackOrder': 'Track Order',
    
    // Order Status
    'pending': 'Pending',
    'preparing': 'Preparing',
    'ready': 'Ready',
    'completed': 'Completed',
    'cancelled': 'Cancelled',
    
    // Kitchen
    'kitchenDisplay': 'Kitchen Display',
    'newOrders': 'New Orders',
    'inProgress': 'In Progress',
    'table': 'Table',
    'startPreparing': 'Start Preparing',
    'markReady': 'Mark Ready',
    'markCompleted': 'Complete',
    'all': 'All',
    'noOrders': 'No orders yet',
    'noItems': 'No items found',
    'unavailable': 'Not available',
    
    // Common
    'close': 'Close',
    'cancel': 'Cancel',
    'confirm': 'Confirm',
    'back': 'Back',
    'next': 'Next',
    'save': 'Save',
    'loading': 'Loading...',
    'error': 'Error',
    'success': 'Success',
    'noAppRequired': 'No app installation required',
    
    // Search
    'searchPlaceholder': 'Search for dishes...',
    'viewAll': 'View All',
    'result': 'result',
    'results': 'results',
    'for': 'for',
    'noResults': 'No results found',
    'tryDifferentSearch': 'Try a different search or filter',
    'clearFilters': 'Clear Filters',
  },
};

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [language, setLanguage] = useState<Language>(() => {
    const saved = localStorage.getItem('language');
    return (saved as Language) || 'es';
  });

  useEffect(() => {
    localStorage.setItem('language', language);
  }, [language]);

  const t = (key: string): string => {
    return translations[language][key as keyof typeof translations.es] || key;
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used within LanguageProvider');
  }
  return context;
};
