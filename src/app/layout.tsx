import type {Metadata, Viewport} from 'next';
import './globals.css';
import { AppProvider } from '@/lib/store/app-context';
import { MobileNav } from '@/components/layout/MobileNav';
import { Toaster } from '@/components/ui/toaster';
import { RateTicker } from '@/components/dashboard/RateTicker';
import { FirebaseClientProvider } from '@/firebase';
import { AuthGuard } from '@/components/auth/AuthGuard';

export const metadata: Metadata = {
  title: 'GemFlow ERP - Jewelry Shop POS',
  description: 'Advanced Point of Sale and Billing for Jewelry Shops',
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  viewportFit: 'cover',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  // We no longer call initializeFirebase() here because it's a server context.
  // The FirebaseClientProvider will handle initialization on the client.

  return (
    <html lang="en" className="dark">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&display=swap" rel="stylesheet" />
      </head>
      <body className="font-body selection:bg-primary selection:text-primary-foreground overflow-x-hidden">
        <FirebaseClientProvider>
          <AppProvider>
            <AuthGuard>
              <div className="flex flex-col min-h-screen pb-20">
                <RateTicker />
                <main className="flex-1 overflow-y-auto px-4 py-6">
                  {children}
                </main>
                <MobileNav />
              </div>
            </AuthGuard>
            <Toaster />
          </AppProvider>
        </FirebaseClientProvider>
      </body>
    </html>
  );
}
