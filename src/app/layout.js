import './globals.css';
import { Cormorant_Garamond, Manrope } from 'next/font/google';
import StoreLoader from '@/components/StoreLoader';

const serif = Cormorant_Garamond({ subsets: ['latin'], variable: '--font-serif', weight: ['400','500','600'] });
const sans = Manrope({ subsets: ['latin'], variable: '--font-sans' });

export const metadata = {
  title: 'ELORA WEARS | Luxury Eyewear & Jewellery',
  description: 'Timeless eyewear and exquisite artificial jewellery, designed for every detail.'
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className={`${serif.variable} ${sans.variable}`}><StoreLoader />{children}</body>
    </html>
  );
}
