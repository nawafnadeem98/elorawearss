'use client';

import { motion, useReducedMotion } from 'framer-motion';

export function Reveal({ children, className, delay = 0, y = 28 }) {
  const reduced = useReducedMotion();
  return <motion.div className={className} initial={{ opacity: 0, y }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.16 }} transition={{ duration: reduced ? 0 : 0.75, delay: reduced ? 0 : delay, ease: [0.22, 1, 0.36, 1] }}>{children}</motion.div>;
}

export function ImageReveal({ children, className }) {
  const reduced = useReducedMotion();
  return <motion.div className={className} initial={{ clipPath: 'inset(12% 0 12% 0)' }} whileInView={{ clipPath: 'inset(0% 0 0% 0)' }} viewport={{ once: true, amount: 0.2 }} transition={{ duration: reduced ? 0 : 1, ease: [0.22, 1, 0.36, 1] }}>{children}</motion.div>;
}

export function LoadingScreen() {
  const reduced = useReducedMotion();
  return <motion.div className="brand-loader" initial={{ opacity: 1 }} animate={{ opacity: 0 }} transition={{ delay: reduced ? 0 : 1.1, duration: reduced ? 0 : 0.55 }}><motion.div initial={{ letterSpacing: '0.45em', opacity: 0 }} animate={{ letterSpacing: '0.18em', opacity: 1 }} transition={{ duration: reduced ? 0 : 0.8 }}><span>ELORA</span><small>WEARS</small></motion.div></motion.div>;
}
