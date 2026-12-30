const eyewearPhotos=['photo-1511499767150-a48a237f0083','photo-1572635196237-14b3f281503f','photo-1508296695146-257a814070b4','photo-1574258495973-f010dfbb5371'];
const jewelleryPhotos=['photo-1617038220319-276d3cfab638','photo-1599643478518-a784e5dc4c8f','photo-1535632066927-ab7c9ab60908','photo-1611652022419-a9419f74343d'];

const source=[
 {name:'Premium Black Sunglasses',slug:'premium-black-sunglasses',category:'eyewear',price:8900,featured:true,newArrival:true,description:'A bold yet balanced acetate frame with UV400 lenses and softly polished edges. Designed as a versatile statement for bright city days.',specifications:{type:'Eyewear',frameShape:'Square',frameMaterial:'Acetate',frameColour:'Black',lensColour:'Smoke',lensType:'UV400',frameWidth:'140 mm',bridgeWidth:'18 mm',templeLength:'145 mm'},colors:['Black','Tortoise'],photos:eyewearPhotos},
 {name:'Classic Tortoise Sunglasses',slug:'classic-tortoise-sunglasses',category:'eyewear',price:9400,featured:true,newArrival:false,description:'A timeless tortoise pattern gives this acetate silhouette a warm, considered character. Lightweight temples keep the fit easy from morning to evening.',specifications:{type:'Eyewear',frameShape:'Wayfarer',frameMaterial:'Acetate',frameColour:'Tortoise',lensColour:'Brown',lensType:'UV400',frameWidth:'142 mm',bridgeWidth:'19 mm',templeLength:'145 mm'},colors:['Tortoise','Dark Brown'],photos:[eyewearPhotos[1],eyewearPhotos[0],eyewearPhotos[2]]},
 {name:'Golden Frame Sunglasses',slug:'golden-frame-sunglasses',category:'eyewear',price:11200,featured:false,newArrival:true,description:'Fine golden metal lines meet softly tinted lenses in a light aviator profile. An understated finish brings definition without weight.',specifications:{type:'Eyewear',frameShape:'Aviator',frameMaterial:'Metal',frameColour:'Gold',lensColour:'Olive',lensType:'Polarized',frameWidth:'138 mm',bridgeWidth:'17 mm',templeLength:'145 mm'},colors:['Gold','Champagne'],photos:[eyewearPhotos[2],eyewearPhotos[3],eyewearPhotos[0]]},
 {name:'Minimalist Round Glasses',slug:'minimalist-round-glasses',category:'eyewear',price:7900,featured:false,newArrival:true,description:'A delicate round frame for a softer everyday profile. Prescription-ready construction, a gentle bridge and slim metal temples create a clean, comfortable fit.',specifications:{type:'Eyewear',frameShape:'Round',frameMaterial:'Metal',frameColour:'Champagne',lensColour:'Clear',lensType:'Prescription-ready',frameWidth:'136 mm',bridgeWidth:'18 mm',templeLength:'142 mm'},colors:['Champagne','Silver'],photos:[eyewearPhotos[3],eyewearPhotos[1],eyewearPhotos[2]]},
 {name:'Golden Aura Earrings',slug:'golden-aura-earrings',category:'jewellery',price:3900,featured:true,newArrival:true,description:'Sculptural gold-tone earrings with a smooth, softly reflective surface. A considered accent that moves easily from everyday dressing to evening.',specifications:{type:'Earrings',material:'Gold-plated alloy',finish:'Polished gold',colour:'Gold',dimensions:'24 mm drop',weight:'Lightweight pair',care:'Keep dry; store in the supplied pouch.'},colors:['Gold','Soft Gold'],photos:jewelleryPhotos},
 {name:'Celeste Necklace',slug:'celeste-necklace',category:'jewellery',price:5600,featured:true,newArrival:false,description:'A fine chain and understated pendant form a quiet focal point at the neckline. The adjustable length makes layering simple.',specifications:{type:'Necklace',material:'Gold-plated alloy',finish:'Champagne gold',colour:'Gold',dimensions:'42 cm + 5 cm extender',weight:'Lightweight',care:'Avoid water, perfume and harsh chemicals.'},colors:['Gold','Silver'],photos:[jewelleryPhotos[1],jewelleryPhotos[2],jewelleryPhotos[3]]},
 {name:'Minimal Pearl Earrings',slug:'minimal-pearl-earrings',category:'jewellery',price:3400,featured:false,newArrival:true,description:'A luminous pearl-like detail sits on a fine gold-tone setting. Its restrained proportions bring a gentle finish to daily and occasion looks.',specifications:{type:'Earrings',material:'Imitation pearl, gold-plated alloy',finish:'Satin gold',colour:'Ivory and gold',dimensions:'12 mm',weight:'Lightweight pair',care:'Store separately and keep dry.'},colors:['Ivory','Gold'],photos:[jewelleryPhotos[2],jewelleryPhotos[0],jewelleryPhotos[3]]},
 {name:'Layered Gold Necklace',slug:'layered-gold-necklace',category:'jewellery',price:5900,featured:false,newArrival:true,description:'Two fine chains create a layered look in one considered piece. Adjustable closures let the lengths sit neatly across the collarbone.',specifications:{type:'Necklace',material:'Gold-plated alloy',finish:'Polished gold',colour:'Gold',dimensions:'38 cm and 44 cm with extenders',weight:'Lightweight',care:'Keep dry; store flat in its pouch.'},colors:['Gold','Champagne'],photos:[jewelleryPhotos[3],jewelleryPhotos[1],jewelleryPhotos[0]]}
];

export const previewProducts=source.map((item,index)=>{
 const images=item.photos.map((photo,imageIndex)=>({id:`preview-image-${index}-${imageIndex}`,url:`https://images.unsplash.com/${photo}?auto=format&fit=crop&w=1200&q=85`,altText:`${item.name} ${imageIndex===0?'front view':'detail view'}`,position:imageIndex}));
 return {id:`preview-${item.slug}`,slug:item.slug,name:item.name,brand:{id:'preview-elora',name:'ELORA Studio',slug:'elora-studio'},category:{id:`preview-${item.category}`,name:item.category==='eyewear'?'Eyewear':'Jewellery',slug:item.category},description:item.description,specifications:item.specifications,basePrice:item.price,salePrice:null,published:true,featured:item.featured,newArrival:item.newArrival,preview:true,rating:null,reviewCount:0,available:null,images,variants:item.colors.map((color,variantIndex)=>({id:`preview-${item.slug}-${variantIndex+1}`,name:`${color} / ${item.category==='eyewear'?'Standard':'One size'}`,sku:`SAMPLE-${item.slug.slice(0,4).toUpperCase()}-${variantIndex+1}`,priceAdjustment:0,inventory:{quantity:null}}))};
});

export function findPreviewProduct(slug){return previewProducts.find(product=>product.slug===slug)||null;}
export function findPreviewVariant(variantId){for(const product of previewProducts){const variant=product.variants.find(item=>item.id===variantId);if(variant)return {product,variant};}return null;}

export function searchPreviewProducts(options={}){
 const {category,collection,search='',brand,color,minPrice,maxPrice,available,sort='newest',page=1,limit=12}=options;
 let results=previewProducts.filter(product=>{
  if(category&&product.category.slug!==category)return false;
  if(collection==='new-arrivals'&&!product.newArrival)return false;
  if(collection==='best-sellers'&&!product.featured)return false;
  if(brand&&product.brand.slug!==brand)return false;
  if(search&&!`${product.name} ${product.description}`.toLowerCase().includes(search.toLowerCase()))return false;
  if(color&&!product.variants.some(variant=>variant.name.toLowerCase().includes(color.toLowerCase())))return false;
  if(minPrice!==undefined&&product.basePrice<minPrice)return false;
  if(maxPrice!==undefined&&product.basePrice>maxPrice)return false;
  if(available==='true')return false;
  return true;
 });
 if(sort==='price-low')results.sort((a,b)=>a.basePrice-b.basePrice);
 else if(sort==='price-high')results.sort((a,b)=>b.basePrice-a.basePrice);
 else if(sort==='featured'||sort==='popular')results.sort((a,b)=>Number(b.featured)-Number(a.featured));
 else results.sort((a,b)=>Number(b.newArrival)-Number(a.newArrival));
 const offset=(page-1)*limit;
 return {items:results.slice(offset,offset+limit),total:results.length,page,pages:Math.ceil(results.length/limit),brands:[{id:'preview-elora',name:'ELORA Studio',slug:'elora-studio'}],preview:true};
}
