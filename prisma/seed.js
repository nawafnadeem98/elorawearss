import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  await prisma.storeSetting.upsert({ where:{id:'store'}, update:{}, create:{} });
  const eyewear=await prisma.category.upsert({ where:{slug:'eyewear'}, update:{}, create:{name:'Eyewear',slug:'eyewear'} });
  const jewellery=await prisma.category.upsert({ where:{slug:'jewellery'}, update:{}, create:{name:'Jewellery',slug:'jewellery'} });
  const brand=await prisma.brand.upsert({where:{slug:'elora-studio'},update:{},create:{name:'ELORA Studio',slug:'elora-studio'}});
  const sampleStock=Number(process.env.SEED_INITIAL_STOCK||0);
  if(!Number.isInteger(sampleStock)||sampleStock<0)throw new Error('SEED_INITIAL_STOCK must be a non-negative integer.');

  const sunglasses=[
    ['Premium Black Sunglasses','premium-black-sunglasses',8900,'Square','Acetate','Black','UV400'],
    ['Classic Tortoise Sunglasses','classic-tortoise-sunglasses',9400,'Wayfarer','Acetate','Tortoise','UV400'],
    ['Golden Frame Sunglasses','golden-frame-sunglasses',11200,'Aviator','Metal','Gold','Polarized'],
    ['Minimalist Round Glasses','minimalist-round-glasses',7900,'Round','Metal','Champagne','Clear'],
    ['Vintage Square Sunglasses','vintage-square-sunglasses',9800,'Square','Acetate','Olive','UV400'],
    ['Cat Eye Sunglasses','cat-eye-sunglasses',10200,'Cat eye','Acetate','Black','UV400'],
    ['Transparent Frame Glasses','transparent-frame-glasses',8200,'Round','Acetate','Clear','Clear'],
    ['Luxury Aviator Sunglasses','luxury-aviator-sunglasses',12800,'Aviator','Stainless steel','Gold','Polarized'],
    ['Everyday Prescription Frames','everyday-prescription-frames',8600,'Rectangle','Acetate','Tortoise','Prescription-ready'],
    ['Designer Oversized Sunglasses','designer-oversized-sunglasses',13500,'Oversized','Acetate','Black','UV400'],
    ['Blue Light Glasses','blue-light-glasses',7400,'Rectangle','TR90','Smoke','Blue light filter'],
    ['Elegant Women\'s Frames','elegant-womens-frames',9200,'Cat eye','Acetate','Rose','Prescription-ready']
  ];
  const jewels=[
    ['Golden Aura Earrings','golden-aura-earrings',3900,'Earrings','Gold-plated brass','Polished gold'],
    ['Minimal Pearl Earrings','minimal-pearl-earrings',3400,'Earrings','Freshwater-style pearl','Satin gold'],
    ['Celeste Necklace','celeste-necklace',5600,'Necklaces','Gold-plated alloy','Champagne gold'],
    ['Elegant Gold Bracelet','elegant-gold-bracelet',4200,'Bracelets','Stainless steel','Gold'],
    ['Luxury Jewellery Set','luxury-jewellery-set',11900,'Jewellery sets','Gold-plated alloy','Gold'],
    ['Crystal Pendant Necklace','crystal-pendant-necklace',4900,'Pendants','Gold-plated alloy','Clear crystal'],
    ['Minimal Gold Ring','minimal-gold-ring',2900,'Rings','Gold-plated alloy','Gold'],
    ['Statement Earrings','statement-earrings',5200,'Earrings','Gold-plated alloy','Antique gold'],
    ['Pearl Necklace','pearl-necklace',6800,'Necklaces','Imitation pearl','Ivory'],
    ['Layered Gold Necklace','layered-gold-necklace',5900,'Necklaces','Gold-plated alloy','Gold'],
    ['Premium Bracelet Set','premium-bracelet-set',6400,'Bracelets','Gold-plated alloy','Gold'],
    ['Party Wear Jewellery Set','party-wear-jewellery-set',12900,'Jewellery sets','Gold-plated alloy','Gold crystal']
  ];
  const eyewearPhotos=['photo-1511499767150-a48a237f0083','photo-1572635196237-14b3f281503f','photo-1574258495973-f010dfbb5371','photo-1517841905240-472988babdf9','photo-1517841905240-472988babdf9','photo-1511499767150-a48a237f0083','photo-1572635196237-14b3f281503f','photo-1511499767150-a48a237f0083','photo-1574258495973-f010dfbb5371','photo-1572635196237-14b3f281503f','photo-1511499767150-a48a237f0083','photo-1574258495973-f010dfbb5371'];
  const jewelleryPhotos=['photo-1535632066927-ab7c9ab60908','photo-1617038220319-276d3cfab638','photo-1599643478518-a784e5dc4c8f','photo-1611652022419-a9419f74343d','photo-1617038220319-276d3cfab638','photo-1599643478518-a784e5dc4c8f','photo-1611652022419-a9419f74343d','photo-1535632066927-ab7c9ab60908','photo-1599643478518-a784e5dc4c8f','photo-1617038220319-276d3cfab638','photo-1611652022419-a9419f74343d','photo-1535632066927-ab7c9ab60908'];

  for (const [index,item] of sunglasses.entries()) {
    const [name,slug,price,shape,material,color,lens]=item;
    if (await prisma.product.findUnique({where:{slug}})) continue;
    await prisma.product.create({data:{name,slug,brandId:brand.id,categoryId:eyewear.id,description:`A considered ${shape.toLowerCase()} frame, balanced for everyday comfort and finished with ELORA's understated attention to detail.`,specifications:{type:'Eyewear',frameShape:shape,frameMaterial:material,frameColour:color,lensType:lens,frameWidth:'140 mm',bridgeWidth:'18 mm',templeLength:'145 mm'},basePrice:price,published:true,featured:index<4,newArrival:index>=8,images:{create:[{url:`https://images.unsplash.com/${eyewearPhotos[index]}?auto=format&fit=crop&w=1200&q=85`,altText:`${name} front view`,position:0},{url:`https://images.unsplash.com/${eyewearPhotos[(index+3)%12]}?auto=format&fit=crop&w=1200&q=85`,altText:`${name} detail view`,position:1}]},variants:{create:[{name:`${color} / Standard`,sku:`EW-${String(index+1).padStart(3,'0')}-STD`,inventory:{create:{quantity:sampleStock}}},{name:`${color} / Wide`,sku:`EW-${String(index+1).padStart(3,'0')}-WIDE`,inventory:{create:{quantity:Math.floor(sampleStock/2)}}}]}}});
  }

  for (const [index,item] of jewels.entries()) {
    const [name,slug,price,type,material,finish]=item;
    if (await prisma.product.findUnique({where:{slug}})) continue;
    await prisma.product.create({data:{name,slug,brandId:brand.id,categoryId:jewellery.id,description:`A refined ${type.toLowerCase()} design with a ${finish.toLowerCase()} finish. Made to bring a considered point of light to everyday dressing and special occasions.`,specifications:{type,material,finish,colour:finish,dimensions:'Designed for comfortable everyday wear',care:'Store dry in its pouch; avoid water, perfume and harsh chemicals.'},basePrice:price,published:true,featured:index<4,newArrival:index>=8,images:{create:[{url:`https://images.unsplash.com/${jewelleryPhotos[index]}?auto=format&fit=crop&w=1200&q=85`,altText:`${name} product view`,position:0},{url:`https://images.unsplash.com/${jewelleryPhotos[(index+4)%12]}?auto=format&fit=crop&w=1200&q=85`,altText:`${name} styling detail`,position:1}]},variants:{create:[{name:`${finish} / One size`,sku:`JW-${String(index+1).padStart(3,'0')}-OS`,inventory:{create:{quantity:sampleStock}}},{name:`${finish} / Gift set`,sku:`JW-${String(index+1).padStart(3,'0')}-GFT`,priceAdjustment:600,inventory:{create:{quantity:Math.floor(sampleStock/2)}}}]}}});
  }

  const email = process.env.SEED_ADMIN_EMAIL || 'admin@elorawears.com';
  await prisma.user.upsert({
    where:{email},
    update:{},
    create:{name:'ELORA Administrator',email,passwordHash:await bcrypt.hash(process.env.SEED_ADMIN_PASSWORD || 'ChangeMeNow!',12),role:'SUPER_ADMIN'}
  });
}

main().finally(()=>prisma.$disconnect());
