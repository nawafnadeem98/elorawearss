'use client';
import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { SlidersHorizontal, X } from 'lucide-react';
import CatalogCard from '@/components/CatalogCard';

export default function ShopExplorer({initialCategory='',initialCollection='',initialSearch=''}){
 const [category,setCategory]=useState(initialCategory);
 const [search,setSearch]=useState(initialSearch);
 const [sort,setSort]=useState('newest');
 const [brand,setBrand]=useState('');
 const [color,setColor]=useState('');
 const [minPrice,setMinPrice]=useState('');
 const [maxPrice,setMaxPrice]=useState('');
 const [available,setAvailable]=useState(false);
 const [items,setItems]=useState([]);
 const [brands,setBrands]=useState([]);
 const [page,setPage]=useState(1);
 const [pages,setPages]=useState(1);
 const [total,setTotal]=useState(0);
 const [loading,setLoading]=useState(true);
 const [filterOpen,setFilterOpen]=useState(false);
 const [notice,setNotice]=useState('');
 const [previewMode,setPreviewMode]=useState(false);

 useEffect(()=>{
  const controller=new AbortController();
  setLoading(true);
    const params=new URLSearchParams({sort,page:String(page),limit:'12',...(category?{category}:{}),...(initialCollection?{collection:initialCollection}:{}),...(search?{search}:{}),...(brand?{brand}:{}),...(color?{color}:{}),...(available?{available:'true'}:{}),...(minPrice?{minPrice}:{}),...(maxPrice?{maxPrice}:{})});
  fetch(`/api/products?${params}`,{signal:controller.signal}).then(response=>response.json()).then(data=>{setItems(current=>page===1?data.items||[]:[...current,...(data.items||[])]);setBrands(data.brands||[]);setTotal(data.total||0);setPages(data.pages||1);setPreviewMode(Boolean(data.preview));}).catch(error=>{if(error.name!=='AbortError')setNotice('Unable to load the collection right now.');}).finally(()=>setLoading(false));
  return()=>controller.abort();
 },[category,search,sort,brand,color,available,minPrice,maxPrice,page,initialCollection]);

 function update(setter,value){setPage(1);setter(value);}
 async function wishlist(productId){try{const response=await fetch('/api/wishlist',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({productId})});const data=await response.json();if(!response.ok)throw new Error(data.error||'Sign in to save a wishlist.');setNotice('Saved to your wishlist.');}catch(error){setNotice(error.message);}}
 const filters=<>
  <label>Category<select value={category} onChange={event=>update(setCategory,event.target.value)}><option value="">All collections</option><option value="eyewear">Eyewear</option><option value="jewellery">Jewellery</option></select></label>
  <label>Brand<select value={brand} onChange={event=>update(setBrand,event.target.value)}><option value="">All brands</option>{brands.map(item=><option value={item.slug} key={item.id}>{item.name}</option>)}</select></label>
  <label>Colour<input value={color} onChange={event=>update(setColor,event.target.value)} placeholder="e.g. Gold, Black"/></label>
  <fieldset><legend>Price (PKR)</legend><div className="price-filter"><input type="number" min="0" value={minPrice} onChange={event=>update(setMinPrice,event.target.value)} placeholder="Min"/><input type="number" min="0" value={maxPrice} onChange={event=>update(setMaxPrice,event.target.value)} placeholder="Max"/></div></fieldset>
  <label className="availability-filter"><input type="checkbox" checked={available} onChange={event=>update(setAvailable,event.target.checked)}/> In stock</label>
  <button className="filter-clear" onClick={()=>{setCategory(initialCategory);setSearch('');setSort('newest');setBrand('');setColor('');setMinPrice('');setMaxPrice('');setAvailable(false);setPage(1);}}>Clear filters</button>
 </>;

 return <>
  {previewMode&&<div className="preview-notice"><strong>Sample catalogue preview</strong><span>Product imagery and sample prices are for preview; real stock is not connected.</span></div>}<div className="catalogue-categories"><button className={!category?'selected':''} onClick={()=>update(setCategory,'')}>All pieces</button><button className={category==='eyewear'?'selected':''} onClick={()=>update(setCategory,'eyewear')}>Eyewear</button><button className={category==='jewellery'?'selected':''} onClick={()=>update(setCategory,'jewellery')}>Jewellery</button></div>
  <div className="shop-toolbar shop-toolbar-enhanced"><label>Search<input value={search} onChange={event=>update(setSearch,event.target.value)} placeholder="Search the collection"/></label><label>Sort<select value={sort} onChange={event=>update(setSort,event.target.value)}><option value="newest">Newest</option><option value="featured">Featured</option><option value="popular">Popularity</option><option value="price-low">Price: low to high</option><option value="price-high">Price: high to low</option></select></label><button className="mobile-filter-button" onClick={()=>setFilterOpen(true)}><SlidersHorizontal size={16}/> Filters</button><span className="catalogue-count">{total} pieces</span></div>
  <div className="catalogue-layout"><aside className="catalogue-filters">{filters}</aside><div className="catalogue-results">{notice&&<p role="status" className="form-error">{notice}</p>}{loading&&page===1?<div className="product-grid">{Array.from({length:8},(_,index)=><div className="catalogue-skeleton" key={index}><div/><span/><small/></div>)}</div>:items.length?<motion.div className="product-grid" initial="hidden" animate="show" variants={{hidden:{},show:{transition:{staggerChildren:.045}}}}>{items.map(item=><motion.div key={item.id} variants={{hidden:{opacity:0,y:18},show:{opacity:1,y:0}}}><CatalogCard product={item} onWishlist={wishlist}/></motion.div>)}</motion.div>:<div className="catalogue-empty"><div className="eyebrow">Collection</div><h2 className="serif">A new edit is on its way.</h2><p>No published products match this selection yet.</p></div>}{page<pages&&<button className="button load-more" disabled={loading} onClick={()=>setPage(value=>value+1)}>{loading?'Loading…':'Load more'}</button>}</div></div>
  <AnimatePresence>{filterOpen&&<motion.div className="filter-backdrop" initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}} onMouseDown={event=>{if(event.target===event.currentTarget)setFilterOpen(false)}}><motion.aside className="filter-drawer" initial={{x:'100%'}} animate={{x:0}} exit={{x:'100%'}}><div className="filter-drawer-head"><h2 className="serif">Filters</h2><button className="icon-button" onClick={()=>setFilterOpen(false)} aria-label="Close filters"><X size={20}/></button></div>{filters}<button className="button" onClick={()=>setFilterOpen(false)}>Show {total} pieces</button></motion.aside></motion.div>}</AnimatePresence>
 </>;
}
