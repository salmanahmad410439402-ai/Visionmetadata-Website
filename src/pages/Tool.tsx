import React, { useState } from 'react';
import { Helmet } from "react-helmet-async";
import { Link } from 'react-router-dom';
import { SettingsProvider } from '@/contexts/SettingsContext';
import { AssetsProvider } from '@/contexts/AssetsContext';
import { Dashboard } from '@/components/software-ui/dashboard/Dashboard';
import { JsonLd, webAppSchema } from '@/lib/structuredData';
import { Play, X } from 'lucide-react';
import { Button } from '@/components/ui/button';

export const ToolPage: React.FC = () => {
  const [showBanner, setShowBanner] = useState(true);

  return (
    <SettingsProvider>
      <JsonLd data={webAppSchema()} />
      <Helmet>
        <title>Free Online Metadata Generator Tool | Tagyfy Pro</title>
        <meta
          name="description"
          content="Free online metadata generator: draft titles, descriptions & keywords for stock images & videos in your browser — no API key needed."
        />
    </Helmet>
      <AssetsProvider>
        <div className="min-h-screen bg-background text-foreground flex flex-col justify-between pt-16 sm:pt-20">
          
          {/* Top Tutorial Notification Banner */}
          {showBanner && (
            <div className="w-full bg-muted/60 border-b border-border px-4 py-2.5 flex items-center justify-between gap-3 text-xs sm:text-sm z-40 relative">
              <div className="flex items-center gap-2.5 mx-auto">
                <span className="font-bold text-foreground">Need help getting started?</span>
                <span className="hidden sm:inline text-secondary font-medium">• Watch the complete video tutorial & workflow guide</span>
                <Link to="/tutorials">
                  <Button size="sm" className="h-7 text-xs px-3 rounded-lg bg-primary text-primary-foreground font-bold hover:bg-primary/90 flex items-center gap-1.5 shadow-sm ml-2">
                    <Play className="w-3 h-3 fill-current" />
                    Watch Tutorial
                  </Button>
                </Link>
              </div>

              <button 
                onClick={() => setShowBanner(false)}
                className="text-muted-foreground hover:text-foreground p-1 rounded-md transition-colors shrink-0"
                title="Dismiss banner"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          )}

          {/* Main Desktop Software Dashboard Engine */}
          <main className="flex-1 w-full max-w-[1920px] mx-auto px-2 sm:px-4 lg:px-6 py-4">
            <Dashboard />
          </main>
        </div>
      </AssetsProvider>
    </SettingsProvider>
  );
};

export default ToolPage;
