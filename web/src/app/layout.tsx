import type { Metadata } from 'next';
import { Toaster } from 'sonner';
import { TopProgressBar } from '@/components/ui/top-progress-bar';
import './globals.css';

export const metadata: Metadata = {
  title: 'Mesophia — AI Writing & Critical Thinking Platform',
  description:
    'Warm parchment GDPR-ready EdTech workspace with Apple Pencil canvas, Socratic AI hints, and writing process replay.',
  icons: {
    icon: '/icon.svg',
    shortcut: '/icon.svg',
    apple: '/icon.svg',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="bg-[#F5F1E8]">
      <body className="font-sans min-h-screen bg-[#F5F1E8] text-[#1C2420]">
        <TopProgressBar />
        {children}
        <Toaster
          position="top-right"
          duration={2000}
          closeButton={false}
          toastOptions={{
            duration: 2000,
            className: 'rounded-xl border border-[#DDD5C5] bg-[#FBF9F5] text-[#1C2420] shadow-lg text-sm',
          }}
        />
      </body>
    </html>
  );
}
