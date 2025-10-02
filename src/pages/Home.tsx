import { QrCode, Scan } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { useLanguage } from '@/contexts/LanguageContext';
import { useNavigate } from 'react-router-dom';

const Home = () => {
  const { t } = useLanguage();
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary/5 via-background to-accent/5 flex items-center justify-center p-4">
      <div className="max-w-md w-full space-y-8 animate-fade-in">
        {/* QR Scan Card */}
        <Card className="border-2 border-primary/20 shadow-2xl backdrop-blur">
          <CardContent className="p-12 text-center space-y-8">
            <div className="relative">
              <div className="absolute inset-0 bg-gradient-to-br from-primary to-accent blur-3xl opacity-20 animate-pulse"></div>
              <div className="relative inline-flex h-40 w-40 items-center justify-center rounded-3xl bg-gradient-to-br from-primary to-accent shadow-xl">
                <QrCode className="h-24 w-24 text-white" strokeWidth={1.5} />
              </div>
            </div>
            
            <div className="space-y-3">
              <h1 className="text-3xl font-bold bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
                {t('scanQR')}
              </h1>
              <p className="text-muted-foreground text-lg leading-relaxed">
                {t('scanDescription')}
              </p>
            </div>

            <div className="pt-4">
              <Button 
                size="lg"
                onClick={() => navigate('/menu')}
                className="w-full bg-gradient-to-r from-primary to-accent hover:opacity-90 text-white shadow-lg hover:shadow-xl transition-all group"
              >
                <Scan className="mr-2 h-5 w-5 group-hover:scale-110 transition-transform" />
                {t('enterDemo')}
              </Button>
            </div>
          </CardContent>
        </Card>

        <p className="text-center text-sm text-muted-foreground">
          {t('noAppRequired')}
        </p>
      </div>
    </div>
  );
};

export default Home;
