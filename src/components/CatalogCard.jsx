'use client';
import Image from 'next/image';
import Link from 'next/link';
import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Eye, Heart, ShoppingBag, X } from 'lucide-react';

export default function CatalogCard({product,onWishlist}) {
  const [failed,setFailed]=useState(false);
  const [quickView,setQuickView]=useState(false);
  const [message,setMessage]=useState('');
  const variant=product.variants?.find(item=>(item.inventory?.quantity||0)>0)||product.variants?.[0];
  async function addToBag(){
    if(!variant){setMessage('No purchasable variant is available.');return;}
    try{const response=await fetch('/api/cart',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({variantId:variant.id,quantity:1})});const data=await response.json();if(!response.ok)throw new Error(data.error||'Unable to add this item.');window.dispatchEvent(new Event('elora:cart-updated'));setMessage('Added to your bag.');}catch(error){setMessage(error.message);}
  }
  return <article className="product-card">
    <div className="product-image">
      <Link href={`/product/${product.slug}`} aria-label={`View ${product.name}`}>
        {!failed&&product.images?.[0]?.url?<Image src={product.images[0].url} alt={product.images[0].altText||product.name} fill sizes="(max-width:520px) 50vw, (max-width:900px) 33vw, 25vw" onError={()=>setFailed(true)}/>:<div className="image-empty">ELORA</div>}
      </Link>
      <div className="product-badges">{product.newArrival&&<span>New</span>}{product.salePrice&&<span>Sale</span>}</div>
      <div className="product-card-actions">
        <button type="button" title="Quick view" aria-label={`Quick view ${product.name}`} onClick={()=>setQuickView(true)}><Eye size={16}/></button>
        <button type="button" title="Add to wishlist" aria-label={`Add ${product.name} to wishlist`} onClick={()=>onWishlist(product.id)}><Heart size={16}/></button>
        <button type="button" title="Add to bag" aria-label={`Add ${product.name} to bag`} onClick={addToBag}><ShoppingBag size={16}/></button>
      </div>
    </div>
    <div className="product-meta"><div><Link href={`/product/${product.slug}`}><h3 className="serif">{product.name}</h3></Link><p>{product.category?.name}{product.rating?` · ${product.rating.toFixed(1)} / 5`:''}</p></div><p>{product.salePrice&&<del>Rs. {Number(product.basePrice).toLocaleString()}</del>} Rs. {Number(product.salePrice||product.basePrice).toLocaleString()}</p></div>
    {message&&<p className="card-feedback" role="status">{message}</p>}
    <AnimatePresence>{quickView&&<motion.div className="quick-view-backdrop" initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}} onMouseDown={event=>{if(event.target===event.currentTarget)setQuickView(false)}}><motion.section className="quick-view" initial={{y:20,opacity:0}} animate={{y:0,opacity:1}} exit={{y:15,opacity:0}} role="dialog" aria-modal="true" aria-label={`Quick view ${product.name}`}><button className="quick-close" onClick={()=>setQuickView(false)} aria-label="Close quick view"><X size={20}/></button><div className="quick-image">{product.images?.[0]?.url&&!failed?<Image src={product.images[0].url} alt={product.name} fill sizes="45vw" onError={()=>setFailed(true)}/>:<div className="image-empty">ELORA</div>}</div><div><div className="eyebrow">{product.category?.name}</div><h2 className="serif">{product.name}</h2><p>{product.description}</p><p className="detail-price">Rs. {Number(product.salePrice||product.basePrice).toLocaleString()}</p><Link className="button" href={`/product/${product.slug}`}>View Details</Link></div></motion.section></motion.div>}</AnimatePresence>
  </article>;
}
