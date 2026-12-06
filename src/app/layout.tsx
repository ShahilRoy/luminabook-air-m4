import type { Metadata } from 'next';
import { Inter, JetBrains_Mono } from 'next/font/google';
import { SmoothScrollProvider } from '@/components/providers/SmoothScrollProvider';
import { MagneticCursor } from '@/components/ui/MagneticCursor';
import './globals.css';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  variable: '--font-jetbrains-mono',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'LuminaBook Air M4 — Pure Graphics Interactive Showcase',
  description:
    'Interactive 3D product landing page built with Three.js WebGPU, TSL shaders, three.quarks particles, GSAP ScrollTrigger, and Lenis — zero video files.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${inter.variable} ${jetbrainsMono.variable}`}>
      <body className="bg-[#fafafc] text-[#111317] antialiased selection:bg-[#0071e3] selection:text-white">
        <SmoothScrollProvider>
          <MagneticCursor />
          {children}
        </SmoothScrollProvider>
      </body>
    </html>
  );
}
