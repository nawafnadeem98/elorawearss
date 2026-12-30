'use client';

import Link from 'next/link';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Heart, Menu, Search, User, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import MiniCart from '@/components/MiniCart';

export function Header() {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = menuOpen || searchOpen ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [menuOpen, searchOpen]);

  const ease = [0.22, 1, 0.36, 1];

  return <>
    <div className="announcement">Complimentary delivery on orders above Rs. 5,000</div>
    <motion.header
      className={`nav-shell ${scrolled ? 'nav-scrolled' : ''}`}
      initial={{ y: -18, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: reducedMotion ? 0 : 0.65, ease }}
    >
      <nav className="nav-links" aria-label="Primary navigation">
        <Link href="/shop/eyewear">Eyewear</Link>
        <Link href="/shop/jewellery">Jewellery</Link>
        <Link href="/shop/new-arrivals">New Arrivals</Link>
      </nav>
      <Link href="/" className="brand" aria-label="ELORA WEARS home">
        <span className="brand-main">ELORA</span><span className="brand-sub">WEARS</span>
      </Link>
      <div className="nav-actions">
        <button className="icon-button mobile-menu" aria-label="Open menu" onClick={() => setMenuOpen(true)}><Menu size={19}/></button>
        <button className="icon-button" aria-label="Search" onClick={() => setSearchOpen(true)}><Search size={18}/></button>
        <Link href="/account" aria-label="Account"><User size={18}/></Link>
        <Link href="/wishlist" aria-label="Wishlist"><Heart size={18}/></Link>
        <MiniCart />
      </div>
    </motion.header>

    <AnimatePresence>
      {searchOpen && <motion.div className="search-overlay" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
        <motion.div className="search-panel" initial={{ y: -40, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -20, opacity: 0 }} transition={{ duration: 0.45, ease }}>
          <button className="overlay-close" onClick={() => setSearchOpen(false)} aria-label="Close search"><X size={22}/></button>
          <form action="/search" className="overlay-search"><span className="eyebrow">Search ELORA</span><input name="q" autoFocus placeholder="Eyewear, jewellery, accessories" aria-label="Search products"/><button type="submit">Search</button></form>
        </motion.div>
      </motion.div>}

      {menuOpen && <motion.aside className="mobile-drawer" initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }} transition={{ duration: 0.5, ease }}>
        <div className="drawer-head"><span className="brand-main">ELORA</span><button className="icon-button" onClick={() => setMenuOpen(false)} aria-label="Close menu"><X size={22}/></button></div>
        <nav>
          {[['Shop All','/shop'],['Eyewear','/shop/eyewear'],['Jewellery','/shop/jewellery'],['New Arrivals','/shop/new-arrivals'],['Best Sellers','/shop/best-sellers'],['Our Story','/about']].map(([label, href], index)=><motion.div key={href} initial={{ x: 20, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ delay: 0.12 + index * 0.05 }}><Link href={href} onClick={() => setMenuOpen(false)}>{label}</Link></motion.div>)}
        </nav>
        <div className="drawer-actions"><Link href="/account">Account</Link><Link href="/wishlist">Wishlist</Link></div>
      </motion.aside>}
    </AnimatePresence>
  </>;
}

export function Footer() {
  return <footer>
    <div className="shell">
      <div className="footer-grid">
        <div><Link href="/" className="brand" style={{display:'inline-block', color:'var(--ivory)', textAlign:'left'}}><span className="brand-main">ELORA</span><span className="brand-sub">WEARS</span></Link></div>
        <div><h4>Explore</h4><Link href="/shop/eyewear">Eyewear</Link><Link href="/shop/jewellery">Jewellery</Link><Link href="/shop/new-arrivals">New Arrivals</Link><Link href="/shop/best-sellers">Best Sellers</Link></div>
        <div><h4>Customer Care</h4><Link href="/contact">Contact Us</Link><Link href="/faq">FAQ</Link><Link href="/shipping">Shipping Policy</Link><Link href="/returns">Returns & Refunds</Link></div>
        <div><h4>ELORA</h4><Link href="/about">Our Story</Link><Link href="/account/orders">My Orders</Link><Link href="/privacy">Privacy</Link><Link href="/terms">Terms</Link></div>
      </div>
      <div className="footer-bottom"><span>© 2026 ELORA WEARS</span><span>Pakistan · International Shipping</span></div>
    </div>
  </footer>;
}
