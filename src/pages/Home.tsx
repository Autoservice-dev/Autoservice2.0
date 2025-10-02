import { QrCode, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { useLanguage } from '@/contexts/LanguageContext';
import { useNavigate } from 'react-router-dom';
import { Header } from '@/components/Header';
import { mockTenant } from '@/data/mockData';

const Home = () => {
  const { t } = useLanguage();
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <main className="container mx-auto px-4 py-12">
        <div className="max-w-2xl mx-auto space-y-8 animate-slide-up">
          {/* Logo */}
          <div className="text-center">
            <div className="inline-flex h-24 w-24 items-center justify-center rounded-2xl bg-gradient-to-br from-accent to-accent/80 shadow-lg mb-6">
              <span className="text-accent-foreground font-bold text-4xl">M</span>
            </div>
            <h1 className="text-4xl font-bold mb-2">{t('welcome')}</h1>
            <p className="text-muted-foreground text-lg">{mockTenant.name}</p>
          </div>

          {/* QR Scan Card */}
          <Card className="border-2">
            <CardContent className="p-8 text-center space-y-6">
              <div className="inline-flex h-32 w-32 items-center justify-center rounded-2xl bg-secondary">
                <QrCode className="h-16 w-16 text-foreground" />
              </div>
              
              <div className="space-y-2">
                <h2 className="text-2xl font-semibold">{t('scanQR')}</h2>
                <p className="text-muted-foreground">
                  {t('scanDescription')}
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Demo Mode */}
          <Card className="border-accent/50 bg-gradient-to-br from-accent/5 to-transparent">
            <CardContent className="p-6 text-center space-y-4">
              <h3 className="text-xl font-semibold">{t('demoMode')}</h3>
              <Button 
                size="lg"
                onClick={() => navigate('/menu')}
                className="w-full sm:w-auto bg-accent hover:bg-accent/90 text-accent-foreground"
              >
                {t('enterDemo')}
                <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
            </CardContent>
          </Card>

          {/* Features Grid */}
          <div className="grid grid-cols-2 gap-4 pt-4">
            {[
              { icon: '📱', label: 'No App Required' },
              { icon: '⚡', label: 'Fast Service' },
              { icon: '🌍', label: 'Multi-language' },
              { icon: '💳', label: 'Easy Payment' },
            ].map((feature, i) => (
              <Card key={i} className="text-center">
                <CardContent className="p-4">
                  <div className="text-3xl mb-2">{feature.icon}</div>
                  <p className="text-sm font-medium">{feature.label}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </main>
    </div>
  );
};

export default Home;
