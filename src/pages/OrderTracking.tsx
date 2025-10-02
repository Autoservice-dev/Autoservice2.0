import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Clock, CheckCircle2, Package, Utensils } from 'lucide-react';
import { Header } from '@/components/Header';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useLanguage } from '@/contexts/LanguageContext';
import type { Order, OrderStatus } from '@/types';

const statusIcons = {
  pending: Clock,
  preparing: Utensils,
  ready: Package,
  completed: CheckCircle2,
  cancelled: CheckCircle2,
};

const statusColors = {
  pending: 'bg-status-pending text-warning-foreground',
  preparing: 'bg-status-preparing text-white',
  ready: 'bg-status-ready text-success-foreground',
  completed: 'bg-status-completed text-white',
  cancelled: 'bg-muted text-muted-foreground',
};

const OrderTracking = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { t, language } = useLanguage();
  const [order, setOrder] = useState<Order | null>(null);

  useEffect(() => {
    // Load order from sessionStorage (demo)
    const storedOrder = sessionStorage.getItem('currentOrder');
    if (storedOrder) {
      setOrder(JSON.parse(storedOrder));
      
      // Simulate status updates
      const interval = setInterval(() => {
        setOrder(prev => {
          if (!prev) return null;
          
          let newStatus: OrderStatus = prev.status;
          if (prev.status === 'pending') newStatus = 'preparing';
          else if (prev.status === 'preparing') newStatus = 'ready';
          else if (prev.status === 'ready') newStatus = 'completed';
          
          const updated = {
            ...prev,
            status: newStatus,
            updatedAt: new Date().toISOString(),
          };
          
          sessionStorage.setItem('currentOrder', JSON.stringify(updated));
          return updated;
        });
      }, 10000); // Update every 10 seconds

      return () => clearInterval(interval);
    }
  }, [id]);

  if (!order) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <div className="container mx-auto px-4 py-12 text-center">
          <p>{t('loading')}</p>
        </div>
      </div>
    );
  }

  const StatusIcon = statusIcons[order.status];
  const statusColor = statusColors[order.status];

  return (
    <div className="min-h-screen bg-background">
      <Header />

      <main className="container mx-auto px-4 py-6 max-w-2xl">
        <div className="space-y-6 animate-slide-up">
          {/* Status Header */}
          <Card className="border-2">
            <CardContent className="p-6 text-center space-y-4">
              <div className={`inline-flex h-20 w-20 items-center justify-center rounded-full ${statusColor}`}>
                <StatusIcon className="h-10 w-10" />
              </div>
              
              <div className="space-y-1">
                <p className="text-sm text-muted-foreground">{t('orderNumber')}</p>
                <h1 className="text-3xl font-bold">{order.orderNumber}</h1>
              </div>

              <Badge className={`text-lg px-4 py-1 ${statusColor}`}>
                {t(order.status)}
              </Badge>

              {order.estimatedTime && order.status !== 'completed' && (
                <div className="flex items-center justify-center gap-2 text-muted-foreground">
                  <Clock className="h-4 w-4" />
                  <span>
                    {t('estimatedTime')}: {order.estimatedTime} {t('minutes')}
                  </span>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Order Progress */}
          <Card>
            <CardContent className="p-6 space-y-6">
              <h2 className="font-semibold text-lg">{t('orderStatus')}</h2>
              
              <div className="space-y-4">
                {(['pending', 'preparing', 'ready', 'completed'] as OrderStatus[]).map((status, index) => {
                  const Icon = statusIcons[status];
                  const isActive = order.status === status;
                  const isPast = ['pending', 'preparing', 'ready', 'completed'].indexOf(order.status) > index;
                  const isCompleted = isActive || isPast;

                  return (
                    <div key={status} className="flex items-center gap-4">
                      <div 
                        className={`
                          flex h-12 w-12 items-center justify-center rounded-full border-2 transition-all
                          ${isCompleted ? 'border-accent bg-accent text-accent-foreground' : 'border-border bg-background'}
                        `}
                      >
                        <Icon className="h-6 w-6" />
                      </div>
                      <div className="flex-1">
                        <p className={`font-medium ${isCompleted ? '' : 'text-muted-foreground'}`}>
                          {t(status)}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>

          {/* Order Details */}
          <Card>
            <CardContent className="p-6 space-y-4">
              <h2 className="font-semibold text-lg">{t('orderDetails')}</h2>
              
              <div className="space-y-3">
                {order.items.map((item, index) => {
                  const name = language === 'en' ? item.itemSnapshot.nameEn : item.itemSnapshot.name;
                  return (
                    <div key={index} className="flex justify-between text-sm">
                      <span>
                        {item.quantity}x {name}
                        {item.notes && (
                          <span className="block text-xs text-muted-foreground">
                            {item.notes}
                          </span>
                        )}
                      </span>
                      <span className="font-medium">
                        €{item.subtotal.toFixed(2)}
                      </span>
                    </div>
                  );
                })}
              </div>

              <div className="border-t pt-4">
                <div className="flex justify-between text-lg font-bold">
                  <span>{t('total')}</span>
                  <span className="text-accent">€{order.total.toFixed(2)}</span>
                </div>
              </div>
            </CardContent>
          </Card>

          {order.status === 'completed' && (
            <Button
              size="lg"
              className="w-full"
              onClick={() => navigate('/menu')}
            >
              {t('continueShopping')}
            </Button>
          )}
        </div>
      </main>
    </div>
  );
};

export default OrderTracking;
