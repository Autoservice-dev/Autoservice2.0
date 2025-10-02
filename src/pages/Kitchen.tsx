import { useState, useEffect } from 'react';
import { Clock, ChefHat } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useLanguage } from '@/contexts/LanguageContext';
import type { Order } from '@/types';

const Kitchen = () => {
  const { t, language } = useLanguage();
  const [orders, setOrders] = useState<Order[]>([]);

  useEffect(() => {
    // Load demo order
    const storedOrder = sessionStorage.getItem('currentOrder');
    if (storedOrder) {
      const order = JSON.parse(storedOrder);
      setOrders([order]);

      // Listen for order updates
      const interval = setInterval(() => {
        const updated = sessionStorage.getItem('currentOrder');
        if (updated) {
          setOrders([JSON.parse(updated)]);
        }
      }, 2000);

      return () => clearInterval(interval);
    }
  }, []);

  const pendingOrders = orders.filter(o => o.status === 'pending');
  const preparingOrders = orders.filter(o => o.status === 'preparing');
  const readyOrders = orders.filter(o => o.status === 'ready');

  const updateOrderStatus = (orderId: string, newStatus: Order['status']) => {
    const updated = orders.map(o => 
      o.id === orderId 
        ? { ...o, status: newStatus, updatedAt: new Date().toISOString() }
        : o
    );
    setOrders(updated);
    
    // Update in sessionStorage
    const order = updated.find(o => o.id === orderId);
    if (order) {
      sessionStorage.setItem('currentOrder', JSON.stringify(order));
    }
  };

  const OrderCard = ({ order }: { order: Order }) => (
    <Card className="animate-slide-up">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-xl font-bold">{order.orderNumber}</h3>
            <p className="text-sm text-muted-foreground">
              {t('table')} {order.tableId.split('-')[1]}
            </p>
          </div>
          <div className="flex items-center gap-2 text-muted-foreground">
            <Clock className="h-4 w-4" />
            <span className="text-sm">{order.estimatedTime} min</span>
          </div>
        </div>
      </CardHeader>
      
      <CardContent className="space-y-4">
        <div className="space-y-2">
          {order.items.map((item, index) => {
            const name = language === 'en' ? item.itemSnapshot.nameEn : item.itemSnapshot.name;
            return (
              <div key={index} className="flex justify-between items-start">
                <div className="flex-1">
                  <p className="font-medium">
                    <span className="text-accent mr-2">x{item.quantity}</span>
                    {name}
                  </p>
                  {item.notes && (
                    <p className="text-sm text-muted-foreground mt-1">
                      {item.notes}
                    </p>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        <div className="flex gap-2">
          {order.status === 'pending' && (
            <Button
              className="flex-1 bg-status-preparing hover:bg-status-preparing/90"
              onClick={() => updateOrderStatus(order.id, 'preparing')}
            >
              {t('startPreparing')}
            </Button>
          )}
          {order.status === 'preparing' && (
            <Button
              className="flex-1 bg-status-ready hover:bg-status-ready/90"
              onClick={() => updateOrderStatus(order.id, 'ready')}
            >
              {t('markReady')}
            </Button>
          )}
          {order.status === 'ready' && (
            <Button
              className="flex-1"
              onClick={() => updateOrderStatus(order.id, 'completed')}
            >
              {t('markCompleted')}
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );

  return (
    <div className="min-h-screen bg-background">
      {/* Kitchen Header */}
      <header className="border-b bg-card">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-lg bg-accent flex items-center justify-center">
              <ChefHat className="h-6 w-6 text-accent-foreground" />
            </div>
            <div>
              <h1 className="text-2xl font-bold">{t('kitchenDisplay')}</h1>
              <p className="text-sm text-muted-foreground">
                {orders.length} {orders.length === 1 ? 'order' : 'orders'}
              </p>
            </div>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-6">
        <Tabs defaultValue="all" className="space-y-6">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="all">
              {t('all')} ({orders.length})
            </TabsTrigger>
            <TabsTrigger value="pending">
              {t('pending')} ({pendingOrders.length})
            </TabsTrigger>
            <TabsTrigger value="preparing">
              {t('preparing')} ({preparingOrders.length})
            </TabsTrigger>
            <TabsTrigger value="ready">
              {t('ready')} ({readyOrders.length})
            </TabsTrigger>
          </TabsList>

          <TabsContent value="all" className="space-y-4">
            {orders.length === 0 ? (
              <Card>
                <CardContent className="p-12 text-center">
                  <ChefHat className="h-16 w-16 mx-auto mb-4 text-muted-foreground" />
                  <p className="text-muted-foreground">{t('noOrders')}</p>
                </CardContent>
              </Card>
            ) : (
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {orders.map(order => (
                  <OrderCard key={order.id} order={order} />
                ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="pending" className="space-y-4">
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {pendingOrders.map(order => (
                <OrderCard key={order.id} order={order} />
              ))}
            </div>
          </TabsContent>

          <TabsContent value="preparing" className="space-y-4">
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {preparingOrders.map(order => (
                <OrderCard key={order.id} order={order} />
              ))}
            </div>
          </TabsContent>

          <TabsContent value="ready" className="space-y-4">
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {readyOrders.map(order => (
                <OrderCard key={order.id} order={order} />
              ))}
            </div>
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
};

export default Kitchen;
