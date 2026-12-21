import type { Metadata } from 'next';
import localFont from 'next/font/local';
import { ToastProvider } from '@/components/Toast';
import '@/styles/globals.css';

// The/Nudge type: Montserrat (one variable file covers Light to SemiBold) and Lato Light Italic for help
// text, both self-hosted from the design system so nothing loads from Google at runtime.
const montserrat = localFont({
  src: [{ path: './fonts/Montserrat-variable.woff2', weight: '300 700', style: 'normal' }],
  variable: '--font-montserrat',
  display: 'swap',
  fallback: ['Helvetica Neue', 'Arial', 'sans-serif'],
});
const lato = localFont({
  src: [{ path: './fonts/Lato-LightItalic.woff2', weight: '300', style: 'italic' }],
  variable: '--font-lato',
  display: 'swap',
  fallback: ['Georgia', 'serif'],
});

export const metadata: Metadata = { title: 'Digital Naukri Challenge', description: 'jury scoring and admin view for the Digital Naukri Challenge' };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${montserrat.variable} ${lato.variable}`}>
      <body>
        <ToastProvider>{children}</ToastProvider>
      </body>
    </html>
  );
}
