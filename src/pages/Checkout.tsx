import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Check } from 'lucide-react';
import { Header } from '@/components/Header';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { useLanguage } from '@/contexts/LanguageContext';
import { useCart } from '@/contexts/CartContext';
import type { Order, OrderItem } from '@/types';

const Checkout = () => {
  const { t, language } = useLanguage();
  const { cart, getTotalPrice, clearCart } = useCart();
  const navigate = useNavigate();
  const [isProcessing, setIsProcessing] = useState(false);

  const handlePlaceOrder = async () => {
    setIsProcessing(true);

    // Simulate order creation
    await new Promise(resolve => setTimeout(resolve, 1500));

    // Create order
    const orderItems: OrderItem[] = cart.map((ci, index) => ({
      id: `orderitem-${index}`,
      itemId: ci.item.id,
      itemSnapshot: ci.item,
      quantity: ci.quantity,
      notes: ci.notes,
      unitPrice: ci.item.price,
      subtotal: ci.item.price * ci.quantity,
    }));

    const order: Order = {
      id: `order-${Date.now()}`,
      tenantId: 'tenant-1',
      tableId: 'table-1',
      orderNumber: `#${Math.floor(Math.random() * 10000).toString().padStart(4, '0')}`,
      items: orderItems,
      total: getTotalPrice(),
      status: 'pending',
      estimatedTime: Math.max(...cart.map(ci => ci.item.preparationTime)),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    // Store order in sessionStorage for demo
    sessionStorage.setItem('currentOrder', JSON.stringify(order));
    
    clearCart();
    navigate(`/order/${order.id}`);
  };

  return (
    <div className="min-h-screen bg-background">
      <Header />

      <main className="container mx-auto px-4 py-12 max-w-2xl">
        <div className="space-y-6 animate-slide-up">
          <div className="text-center space-y-2">
            <div className="inline-flex h-20 w-20 items-center justify-center rounded-full bg-accent/10">
              <Check className="h-10 w-10 text-accent" />
            </div>
            <h1 className="text-3xl font-bold">{t('placeOrder')}</h1>
            <p className="text-muted-foreground">
              {t('reviewOrder')}
            </p>
          </div>

          {/* Order Summary */}
          <Card>
            <CardContent className="p-6 space-y-4">
              <h2 className="font-semibold text-lg">{t('orderDetails')}</h2>
              
              <div className="space-y-3">
                {cart.map((ci, index) => {
                  const name = language === 'en' ? ci.item.nameEn : ci.item.name;
                  return (
                    <div key={index} className="flex justify-between text-sm">
                      <span>
                        {ci.quantity}x {name}
                      </span>
                      <span className="font-medium">
                        €{(ci.item.price * ci.quantity).toFixed(2)}
                      </span>
                    </div>
                  );
                })}
              </div>

              <div className="border-t pt-4">
                <div className="flex justify-between text-lg font-bold">
                  <span>{t('total')}</span>
                  <span className="text-accent">€{getTotalPrice().toFixed(2)}</span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Action Buttons */}
          <div className="space-y-3">
            <Button
              size="lg"
              className="w-full bg-accent hover:bg-accent/90 text-accent-foreground"
              onClick={handlePlaceOrder}
              disabled={isProcessing}
            >
              {isProcessing ? t('loading') : t('confirm')}
            </Button>
            <Button
              size="lg"
              variant="outline"
              className="w-full"
              onClick={() => navigate('/cart')}
              disabled={isProcessing}
            >
              {t('back')}
            </Button>
          </div>
        </div>
      </main>
    </div>
  );
};

export default Checkout;
