'use client';

import { Suspense } from 'react';
import { ErrorBoundary } from '@/components/error-boundary';
import { TanstackQueryProvider } from '@/components/providers/query-client-provider';
import { LoadingState } from '@/components/ui/states';

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <head>
        <title>Trading Journal</title>
        <meta name="description" content="Professional trading journal application" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
      </head>
      <body className="antialiased">
        <ErrorBoundary>
          <TanstackQueryProvider>
            <Suspense fallback={<LoadingState message="Loading application..." />}>
              {children}
            </Suspense>
          </TanstackQueryProvider>
        </ErrorBoundary>
      </body>
    </html>
  );
}
