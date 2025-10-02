import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Plus, Minus, Clock, AlertCircle } from 'lucide-react';
import { Header } from '@/components/Header';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { useLanguage } from '@/contexts/LanguageContext';
import { useCart } from '@/contexts/CartContext';
import { mockItems } from '@/data/mockData';

const ItemDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { language, t } = useLanguage();
  const { addToCart } = useCart();
  
  const [quantity, setQuantity] = useState(1);
  const [notes, setNotes] = useState('');

  const item = mockItems.find(i => i.id === id);

  if (!item) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <div className="container mx-auto px-4 py-12 text-center">
          <p>{t('error')}</p>
          <Button onClick={() => navigate('/menu')} className="mt-4">
            {t('back')}
          </Button>
        </div>
      </div>
    );
  }

  const name = language === 'en' ? item.nameEn : item.name;
  const description = language === 'en' ? item.descriptionEn : item.description;

  const handleAddToCart = () => {
    addToCart(item, quantity, notes || undefined);
    navigate('/menu');
  };

  const incrementQuantity = () => setQuantity(q => q + 1);
  const decrementQuantity = () => setQuantity(q => Math.max(1, q - 1));

  return (
    <div className="min-h-screen bg-background">
      <Header />

      <main className="container mx-auto px-4 py-6 max-w-2xl">
        <Button 
          variant="ghost" 
          onClick={() => navigate(-1)}
          className="mb-4"
        >
          <ArrowLeft className="h-4 w-4 mr-2" />
          {t('back')}
        </Button>

        <div className="space-y-6 animate-slide-up">
          {/* Image */}
          <div className="relative aspect-[16/9] rounded-2xl overflow-hidden">
            <img
              src={item.imageUrl}
              alt={name}
              className="w-full h-full object-cover"
            />
            {item.popular && (
              <Badge className="absolute top-4 left-4 bg-accent text-accent-foreground">
                {t('popular')}
              </Badge>
            )}
          </div>

          <Card>
            <CardContent className="p-6 space-y-6">
              {/* Title and Price */}
              <div className="space-y-2">
                <div className="flex items-start justify-between gap-4">
                  <h1 className="text-3xl font-bold">{name}</h1>
                  <span className="text-3xl font-bold text-accent whitespace-nowrap">
                    €{item.price.toFixed(2)}
                  </span>
                </div>
                <p className="text-muted-foreground">{description}</p>
              </div>

              {/* Info */}
              <div className="flex flex-wrap gap-4 text-sm">
                <div className="flex items-center gap-2 text-muted-foreground">
                  <Clock className="h-4 w-4" />
                  <span>{item.preparationTime} {t('minutes')}</span>
                </div>
                {item.allergens && item.allergens.length > 0 && (
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <AlertCircle className="h-4 w-4" />
                    <span>{t('allergens')}: {item.allergens.join(', ')}</span>
                  </div>
                )}
              </div>

              {/* Quantity Selector */}
              <div className="space-y-2">
                <label className="text-sm font-medium">{t('quantity')}</label>
                <div className="flex items-center gap-4">
                  <Button
                    variant="outline"
                    size="icon"
                    onClick={decrementQuantity}
                    disabled={quantity <= 1}
                  >
                    <Minus className="h-4 w-4" />
                  </Button>
                  <span className="text-2xl font-semibold w-12 text-center">{quantity}</span>
                  <Button
                    variant="outline"
                    size="icon"
                    onClick={incrementQuantity}
                  >
                    <Plus className="h-4 w-4" />
                  </Button>
                </div>
              </div>

              {/* Special Instructions */}
              <div className="space-y-2">
                <label htmlFor="notes" className="text-sm font-medium">
                  {t('specialInstructions')}
                </label>
                <Textarea
                  id="notes"
                  placeholder={t('specialInstructions')}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  rows={3}
                />
              </div>

              {/* Add to Cart Button */}
              <Button
                size="lg"
                className="w-full bg-accent hover:bg-accent/90 text-accent-foreground"
                onClick={handleAddToCart}
                disabled={!item.available}
              >
                <Plus className="h-5 w-5 mr-2" />
                {t('addToCart')} · €{(item.price * quantity).toFixed(2)}
              </Button>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
};

export default ItemDetail;
