'use client';
import Image from 'next/image';
import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';

export default function ProductGallery({images=[],name}){
 const [active,setActive]=useState(0);const [failed,setFailed]=useState({});const [zoom,setZoom]=useState(false);
 const current=images[active];
 function move(delta){setActive(index=>(index+delta+images.length)%images.length)}
 return <div className="product-gallery-wrap"><div className="product-gallery-main" onClick={()=>current&&!failed[active]&&setZoom(true)} role="button" tabIndex={0} aria-label="Open image viewer" onKeyDown={event=>{if(event.key==='Enter'||event.key===' ')setZoom(true)}}>
  <AnimatePresence mode="wait"><motion.div key={active} className="product-gallery-frame" initial={{opacity:0,scale:.985}} animate={{opacity:1,scale:1}} exit={{opacity:0,scale:1.01}} transition={{duration:.26}}>{current?.url&&!failed[active]?<Image src={current.url} alt={current.altText||name} fill sizes="(max-width:900px) 100vw, 55vw" priority={active===0} onError={()=>setFailed(value=>({...value,[active]:true}))}/>:<div className="image-empty">ELORA</div>}</motion.div></AnimatePresence>
  {images.length>1&&<><button className="gallery-arrow previous" onClick={event=>{event.stopPropagation();move(-1)}} aria-label="Previous image"><ChevronLeft/></button><button className="gallery-arrow next" onClick={event=>{event.stopPropagation();move(1)}} aria-label="Next image"><ChevronRight/></button></>}
    </div><div className="product-thumbnails">{images.map((image,index)=><button type="button" key={image.id||image.url} className={index===active?'active':''} onClick={()=>setActive(index)} aria-label={`View image ${index+1}`}>{image.url&&!failed[index]?<Image src={image.url} alt={image.altText||`${name} ${index+1}`} fill sizes="90px" priority={index===0} onError={()=>setFailed(value=>({...value,[index]:true}))}/>:<span>ELORA</span>}</button>)}</div>
  <AnimatePresence>{zoom&&<motion.div className="product-zoom" initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}} onClick={()=>setZoom(false)}><button onClick={()=>setZoom(false)} aria-label="Close viewer"><X/></button>{current?.url&&!failed[active]&&<Image src={current.url} alt={current.altText||name} fill sizes="100vw"/>}{images.length>1&&<><button className="zoom-arrow left" onClick={event=>{event.stopPropagation();move(-1)}} aria-label="Previous image"><ChevronLeft/></button><button className="zoom-arrow right" onClick={event=>{event.stopPropagation();move(1)}} aria-label="Next image"><ChevronRight/></button></>}</motion.div>}</AnimatePresence>
 </div>;
}
