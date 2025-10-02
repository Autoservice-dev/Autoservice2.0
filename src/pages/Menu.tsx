import { useState, useMemo } from 'react';
import { Search, ChevronRight, X } from 'lucide-react';
import { Header } from '@/components/Header';
import { MenuItemCard } from '@/components/MenuItemCard';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useLanguage } from '@/contexts/LanguageContext';
import { mockCategories, mockItems, mockTenant } from '@/data/mockData';
import { ScrollArea, ScrollBar } from '@/components/ui/scroll-area';

const Menu = () => {
  const { language, t } = useLanguage();
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');

  // Filter items by category and search
  const filteredItems = useMemo(() => {
    let items = selectedCategory === 'all' 
      ? mockItems 
      : mockItems.filter(item => item.categoryId === selectedCategory);

    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      items = items.filter(item => {
        const name = language === 'en' ? item.nameEn : item.name;
        const description = language === 'en' ? item.descriptionEn : item.description;
        return name.toLowerCase().includes(query) || 
               description.toLowerCase().includes(query);
      });
    }

    return items;
  }, [selectedCategory, searchQuery, language]);

  const clearSearch = () => setSearchQuery('');

  return (
    <div className="min-h-screen bg-background">
      <Header />

      {/* Hero Section with Restaurant Logo */}
      <div className="relative h-48 bg-gradient-to-br from-primary via-primary/90 to-accent overflow-hidden">
        <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=1200&h=400&fit=crop')] bg-cover bg-center opacity-20"></div>
        <div className="relative container mx-auto px-4 h-full flex items-center">
          <div className="flex items-center gap-4">
            <div className="h-20 w-20 rounded-2xl bg-white shadow-xl flex items-center justify-center overflow-hidden">
              {mockTenant.logo ? (
                <img src={mockTenant.logo} alt={mockTenant.name} className="h-full w-full object-cover" />
              ) : (
                <span className="text-primary font-bold text-3xl">
                  {mockTenant.name.charAt(0)}
                </span>
              )}
            </div>
            <div>
              <h1 className="text-3xl font-bold text-white">{mockTenant.name}</h1>
              <p className="text-white/80 text-sm">{t('menu')}</p>
            </div>
          </div>
        </div>
      </div>

      <main className="container mx-auto px-4 py-6 space-y-6">
        {/* Search Bar */}
        <div className="relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
          <Input
            type="text"
            placeholder={t('searchPlaceholder')}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-12 pr-12 h-12 text-base rounded-2xl border-2 focus-visible:ring-primary"
          />
          {searchQuery && (
            <button
              onClick={clearSearch}
              className="absolute right-4 top-1/2 -translate-y-1/2 h-6 w-6 flex items-center justify-center rounded-full hover:bg-muted transition-colors"
            >
              <X className="h-4 w-4 text-muted-foreground" />
            </button>
          )}
        </div>

        {/* Categories Filter */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold">{t('categories')}</h2>
            {selectedCategory !== 'all' && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setSelectedCategory('all')}
                className="text-primary hover:text-primary"
              >
                {t('viewAll')}
                <ChevronRight className="ml-1 h-4 w-4" />
              </Button>
            )}
          </div>
          
          <ScrollArea className="w-full">
            <div className="flex gap-3 pb-2">
              <Button
                variant={selectedCategory === 'all' ? 'default' : 'outline'}
                onClick={() => setSelectedCategory('all')}
                className="rounded-full flex-shrink-0 hover-scale"
              >
                {t('all')}
              </Button>
              {mockCategories.map(category => (
                <Button
                  key={category.id}
                  variant={selectedCategory === category.id ? 'default' : 'outline'}
                  onClick={() => setSelectedCategory(category.id)}
                  className="rounded-full flex-shrink-0 hover-scale"
                >
                  {language === 'en' ? category.nameEn : category.name}
                </Button>
              ))}
            </div>
            <ScrollBar orientation="horizontal" className="invisible" />
          </ScrollArea>
        </div>

        {/* Search/Filter Results Info */}
        {(searchQuery || selectedCategory !== 'all') && (
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <span>
              {filteredItems.length} {filteredItems.length === 1 ? t('result') : t('results')}
            </span>
            {searchQuery && (
              <span>
                {t('for')} "<strong className="text-foreground">{searchQuery}</strong>"
              </span>
            )}
          </div>
        )}

        {/* Items Grid */}
        {filteredItems.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 pb-6">
            {filteredItems.map(item => (
              <MenuItemCard key={item.id} item={item} />
            ))}
          </div>
        ) : (
          <div className="text-center py-16">
            <div className="inline-flex h-20 w-20 items-center justify-center rounded-full bg-muted mb-4">
              <Search className="h-10 w-10 text-muted-foreground" />
            </div>
            <p className="text-lg font-medium mb-2">{t('noResults')}</p>
            <p className="text-muted-foreground mb-4">{t('tryDifferentSearch')}</p>
            {(searchQuery || selectedCategory !== 'all') && (
              <Button
                variant="outline"
                onClick={() => {
                  setSearchQuery('');
                  setSelectedCategory('all');
                }}
              >
                {t('clearFilters')}
              </Button>
            )}
          </div>
        )}
      </main>
    </div>
  );
};

export default Menu;
