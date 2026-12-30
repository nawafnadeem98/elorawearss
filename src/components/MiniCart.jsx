'use client';
import { useCallback, useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ShoppingBag, X } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';

export default function MiniCart(){
 const [open,setOpen]=useState(false);const [items,setItems]=useState([]);const [count,setCount]=useState(0);const [preview,setPreview]=useState(false);
 const refresh=useCallback(async()=>{try{const response=await fetch('/api/cart',{cache:'no-store'});const data=await response.json();setItems(data.items||[]);setCount(data.count||0);setPreview(Boolean(data.preview))}catch{setItems([]);setCount(0);setPreview(false)}},[]);
 useEffect(()=>{refresh();window.addEventListener('elora:cart-updated',refresh);return()=>window.removeEventListener('elora:cart-updated',refresh)},[refresh]);
 useEffect(()=>{document.body.style.overflow=open?'hidden':'';return()=>{document.body.style.overflow=''}},[open]);
 const subtotal=items.reduce((sum,item)=>sum+Number(item.unitPrice||0)*item.quantity,0);
 return <>
  <button className="bag-link mini-cart-trigger" aria-label={`Shopping bag, ${count} items`} onClick={()=>{refresh();setOpen(true)}}><ShoppingBag size={18}/><motion.span key={count} className="bag-count" initial={{scale:.7}} animate={{scale:1}}>{count}</motion.span></button>
    <AnimatePresence>{open&&<motion.div className="mini-cart-backdrop" initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}} onMouseDown={event=>{if(event.target===event.currentTarget)setOpen(false)}}><motion.aside className="mini-cart-drawer" initial={{x:'100%'}} animate={{x:0}} exit={{x:'100%'}} transition={{duration:.38,ease:[.22,1,.36,1]}}><div className="mini-cart-head"><div><div className="eyebrow">Your selection</div><h2 className="serif">Shopping Bag <small>({count})</small></h2></div><button className="icon-button" onClick={()=>setOpen(false)} aria-label="Close bag"><X size={20}/></button></div>{preview&&<p className="preview-caption">Sample preview bag · no live stock</p>}<div className="mini-cart-items">{items.length?items.map(item=><article key={item.id} className="mini-cart-item"><div className="mini-cart-image">{item.product?.images?.[0]?.url?<Image src={item.product.images[0].url} alt={item.product.name} fill sizes="72px"/>:<span>ELORA</span>}</div><div><Link href={`/products/${item.product?.slug}`} onClick={()=>setOpen(false)}>{item.product?.name}</Link><small>{item.variant?.name} · Qty {item.quantity}</small><strong>Rs. {(Number(item.unitPrice)*item.quantity).toLocaleString()}</strong></div></article>):<div className="catalogue-empty"><p>Your bag is waiting for something special.</p><Link className="text-link" href="/shop" onClick={()=>setOpen(false)}>Explore pieces</Link></div>}</div>{items.length>0&&<div className="mini-cart-bottom"><div className="summary-row"><span>Subtotal</span><strong>Rs. {subtotal.toLocaleString()}</strong></div><p>Shipping and any eligible discounts are calculated at checkout.</p><Link className="button" href="/cart" onClick={()=>setOpen(false)}>View Bag & Checkout</Link></div>}</motion.aside></motion.div>}</AnimatePresence>
 </>;
}
