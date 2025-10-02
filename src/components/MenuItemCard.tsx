import { Clock, Plus } from 'lucide-react';
import { Button } from './ui/button';
import { Card, CardContent, CardFooter } from './ui/card';
import { Badge } from './ui/badge';
import type { Item } from '@/types';
import { useLanguage } from '@/contexts/LanguageContext';
import { useCart } from '@/contexts/CartContext';
import { useNavigate } from 'react-router-dom';

interface MenuItemCardProps {
  item: Item;
}

export const MenuItemCard = ({ item }: MenuItemCardProps) => {
  const { language, t } = useLanguage();
  const { addToCart } = useCart();
  const navigate = useNavigate();

  const name = language === 'en' ? item.nameEn : item.name;
  const description = language === 'en' ? item.descriptionEn : item.description;

  const handleAddToCart = (e: React.MouseEvent) => {
    e.stopPropagation();
    addToCart(item);
  };

  return (
    <Card 
      className="group cursor-pointer overflow-hidden hover:shadow-lg transition-all duration-300 animate-fade-in"
      onClick={() => navigate(`/item/${item.id}`)}
    >
      <div className="relative aspect-[4/3] overflow-hidden">
        <img
          src={item.imageUrl}
          alt={name}
          className="object-cover w-full h-full group-hover:scale-110 transition-transform duration-300"
        />
        {item.popular && (
          <Badge className="absolute top-2 left-2 bg-accent text-accent-foreground">
            {t('popular')}
          </Badge>
        )}
        {!item.available && (
          <div className="absolute inset-0 bg-background/80 flex items-center justify-center">
            <span className="text-sm font-medium">{t('unavailable')}</span>
          </div>
        )}
      </div>

      <CardContent className="p-4 space-y-2">
        <div className="flex items-start justify-between gap-2">
          <h3 className="font-semibold text-lg leading-tight">{name}</h3>
          <span className="font-bold text-lg whitespace-nowrap">€{item.price.toFixed(2)}</span>
        </div>
        <p className="text-sm text-muted-foreground line-clamp-2">{description}</p>
        <div className="flex items-center gap-1 text-muted-foreground text-xs">
          <Clock className="h-3 w-3" />
          <span>{item.preparationTime} {t('minutes')}</span>
        </div>
      </CardContent>

      <CardFooter className="p-4 pt-0">
        <Button 
          onClick={handleAddToCart}
          disabled={!item.available}
          className="w-full group-hover:bg-accent group-hover:text-accent-foreground transition-colors"
        >
          <Plus className="h-4 w-4 mr-2" />
          {t('addToCart')}
        </Button>
      </CardFooter>
    </Card>
  );
};
