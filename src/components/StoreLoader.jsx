'use client';

import { usePathname } from 'next/navigation';
import { LoadingScreen } from '@/components/LuxuryReveal';

// Brand opening animation. Lives in the root layout, so it plays on a full page
// load or refresh but not on in-app navigation. Not shown in the admin panel.
export default function StoreLoader() {
  const pathname = usePathname();
  if (pathname?.startsWith('/admin')) return null;
  return <LoadingScreen />;
}
