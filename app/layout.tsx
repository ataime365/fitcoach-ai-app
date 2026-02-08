import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'AI Fitness Coach',
  description: 'Your personal AI-powered fitness coaching assistant',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased">{children}</body>
    </html>
  );
}
