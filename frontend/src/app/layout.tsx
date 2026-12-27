import type { Metadata } from 'next';
import { Geist, Geist_Mono } from 'next/font/google';
import { QueryProvider } from '@/providers/query-provider';
import './globals.css';
import { AppMantineProvider } from '@/providers/mantine-provider';
import '@mantine/core/styles.css';
import '@mantine/notifications/styles.css';
import Navbar from '@/component/Navbar';
import NotificationProvider from '@/providers/notification-provider';
import { Suspense } from 'react';

const geistSans = Geist({
  variable: '--font-geist-sans',
  subsets: ['latin'],
});

const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
});

export const metadata: Metadata = {
  title: 'Gulf Job Board',
  description: 'Find and apply to jobs across the Gulf',
};

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col bg-zinc-50 text-zinc-900">
        <QueryProvider>
          <AppMantineProvider>
            <Suspense fallback={null}>
              <NotificationProvider>
                <Navbar />
                {children}
              </NotificationProvider>
            </Suspense>
          </AppMantineProvider>
        </QueryProvider>
      </body>
    </html>
  );
}
