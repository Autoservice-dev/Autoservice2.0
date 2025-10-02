import { ArrowLeft, Minus, Plus, ShoppingBag, Trash2 } from 'lucide-react';
import { Header } from '@/components/Header';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { useLanguage } from '@/contexts/LanguageContext';
import { useCart } from '@/contexts/CartContext';
import { useNavigate } from 'react-router-dom';

const Cart = () => {
  const { t, language } = useLanguage();
  const { cart, updateQuantity, removeFromCart, getTotalPrice } = useCart();
  const navigate = useNavigate();

  const handleCheckout = () => {
    navigate('/checkout');
  };

  if (cart.length === 0) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <main className="container mx-auto px-4 py-12">
          <div className="max-w-2xl mx-auto text-center space-y-6">
            <div className="inline-flex h-32 w-32 items-center justify-center rounded-full bg-secondary">
              <ShoppingBag className="h-16 w-16 text-muted-foreground" />
            </div>
            <h2 className="text-2xl font-semibold">{t('emptyCart')}</h2>
            <p className="text-muted-foreground">{t('startShopping')}</p>
            <Button onClick={() => navigate('/menu')} size="lg">
              {t('menu')}
            </Button>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Header />

      <main className="container mx-auto px-4 py-6 max-w-3xl">
        <Button 
          variant="ghost" 
          onClick={() => navigate('/menu')}
          className="mb-4"
        >
          <ArrowLeft className="h-4 w-4 mr-2" />
          {t('continueShopping')}
        </Button>

        <h1 className="text-3xl font-bold mb-6">{t('cart')}</h1>

        <div className="space-y-6">
          {/* Cart Items */}
          <Card>
            <CardContent className="p-6 space-y-4">
              {cart.map((cartItem, index) => {
                const name = language === 'en' ? cartItem.item.nameEn : cartItem.item.name;
                
                return (
                  <div key={`${cartItem.item.id}-${index}`}>
                    {index > 0 && <Separator className="my-4" />}
                    <div className="flex gap-4">
                      <img
                        src={cartItem.item.imageUrl}
                        alt={name}
                        className="w-24 h-24 object-cover rounded-lg"
                      />
                      
                      <div className="flex-1 space-y-2">
                        <div className="flex justify-between">
                          <div>
                            <h3 className="font-semibold">{name}</h3>
                            <p className="text-sm text-muted-foreground">
                              €{cartItem.item.price.toFixed(2)}
                            </p>
                          </div>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => removeFromCart(cartItem.item.id)}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>

                        {cartItem.notes && (
                          <p className="text-sm text-muted-foreground">
                            {cartItem.notes}
                          </p>
                        )}

                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <Button
                              variant="outline"
                              size="icon"
                              className="h-8 w-8"
                              onClick={() => updateQuantity(cartItem.item.id, cartItem.quantity - 1)}
                            >
                              <Minus className="h-3 w-3" />
                            </Button>
                            <span className="w-8 text-center font-medium">
                              {cartItem.quantity}
                            </span>
                            <Button
                              variant="outline"
                              size="icon"
                              className="h-8 w-8"
                              onClick={() => updateQuantity(cartItem.item.id, cartItem.quantity + 1)}
                            >
                              <Plus className="h-3 w-3" />
                            </Button>
                          </div>
                          <span className="font-semibold">
                            €{(cartItem.item.price * cartItem.quantity).toFixed(2)}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </CardContent>
          </Card>

          {/* Summary */}
          <Card>
            <CardContent className="p-6 space-y-4">
              <div className="flex justify-between text-lg">
                <span className="font-medium">{t('subtotal')}</span>
                <span className="font-semibold">€{getTotalPrice().toFixed(2)}</span>
              </div>
              <Separator />
              <div className="flex justify-between text-xl">
                <span className="font-semibold">{t('total')}</span>
                <span className="font-bold text-accent">€{getTotalPrice().toFixed(2)}</span>
              </div>
              <Button 
                size="lg"
                className="w-full bg-accent hover:bg-accent/90 text-accent-foreground"
                onClick={handleCheckout}
              >
                {t('placeOrder')}
              </Button>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
};

export default Cart;
