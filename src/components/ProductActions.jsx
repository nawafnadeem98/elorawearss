'use client';
import { useState } from 'react';
import { Heart, ShoppingBag } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function ProductActions({productId,variants=[]}){
 const [variantId,setVariantId]=useState(variants[0]?.id||'');const [quantity,setQuantity]=useState(1);const [message,setMessage]=useState('');const [wish,setWish]=useState(false);
 async function addCart(){setMessage('');try{const r=await fetch('/api/cart',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({variantId,quantity})});const d=await r.json();if(!r.ok)throw new Error(d.error);setMessage('Added to your bag');}catch(e){setMessage(e.message)}}
 async function wishlist(){try{const r=await fetch('/api/wishlist',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({productId})});const d=await r.json();if(!r.ok)throw new Error(d.error);setWish(true);setMessage('Saved to your wishlist');}catch(e){setMessage(e.message)}}
 return <div className="product-actions"><AnimatePresence>{variants.length>0&&<motion.div className="variant-list" initial={{opacity:0,y:10}} animate={{opacity:1,y:0}}>{variants.map(v=><button key={v.id} className={variantId===v.id?'active':''} onClick={()=>setVariantId(v.id)}>{v.name}</button>)}</motion.div>}</AnimatePresence><div className="quantity-row"><span>Quantity</span><div><button onClick={()=>setQuantity(q=>Math.max(1,q-1))}>−</button><output>{quantity}</output><button onClick={()=>setQuantity(q=>q+1)}>+</button></div></div><div className="action-row"><button className="button" onClick={addCart} disabled={!variantId}><ShoppingBag size={16}/>Add to Bag</button><motion.button whileTap={{scale:.85}} className={`heart-button ${wish?'active':''}`} onClick={wishlist} aria-label="Add to wishlist"><Heart size={19} fill={wish?'currentColor':'none'}/></motion.button></div>{message&&<motion.p initial={{opacity:0,y:-4}} animate={{opacity:1,y:0}} role="status" className="form-error">{message}</motion.p>}</div>
}
