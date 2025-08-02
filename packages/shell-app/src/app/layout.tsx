import type { Metadata } from 'next';
import { cookies } from 'next/headers';
import { Layout } from '@monorepo/shared';
import ClientProvider from './ClientProvider';
import ThemeScript from './ThemeScript';
import './globals.css';

export const metadata: Metadata = {
  title: 'Micro Frontend デモ - Shell App',
  description: 'Next.js と Vite を使用したマイクロフロントエンド',
};

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // Get theme from cookie for SSR
  const cookieStore = await cookies();
  const themeCookie = cookieStore.get('theme');
  // Always default to 'light' if no cookie exists, let client-side handle localStorage sync
  const theme = themeCookie?.value === 'dark' ? 'dark' : 'light';

  return (
    <html lang="ja" data-theme={theme} suppressHydrationWarning>
      <head>
        <ThemeScript />
      </head>
      <body suppressHydrationWarning>
        <ClientProvider>
          <Layout currentApp="shell">
            {children}
          </Layout>
        </ClientProvider>
      </body>
    </html>
  );
}