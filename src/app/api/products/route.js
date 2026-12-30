import { NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { searchPreviewProducts } from '@/lib/preview-catalog';

const querySchema=z.object({category:z.string().optional(),collection:z.enum(['new-arrivals','best-sellers']).optional(),search:z.string().max(100).optional(),sort:z.enum(['featured','price-low','price-high','newest','popular']).optional(),brand:z.string().optional(),color:z.string().optional(),available:z.enum(['true','false']).optional(),minPrice:z.coerce.number().min(0).optional(),maxPrice:z.coerce.number().min(0).optional(),page:z.coerce.number().int().positive().default(1),limit:z.coerce.number().int().min(1).max(48).default(12)});

export async function GET(request){
  const parsed=querySchema.safeParse(Object.fromEntries(request.nextUrl.searchParams));
  if(!parsed.success)return NextResponse.json({error:'Invalid filters.'},{status:400});
  const {category,collection,search,sort,brand,color,available,minPrice,maxPrice,page,limit}=parsed.data;
  if(!process.env.DATABASE_URL)return NextResponse.json(searchPreviewProducts({category,collection,search,sort,brand,color,available,minPrice,maxPrice,page,limit}));
  try{
    const where={published:true,...(category?{category:{slug:category}}:{}),...(collection==='new-arrivals'?{newArrival:true}:{}),...(collection==='best-sellers'?{orderItems:{some:{}}}:{}),...(brand?{brand:{slug:brand}}:{})};
    const and=[];
    if(search)and.push({OR:[{name:{contains:search,mode:'insensitive'}},{description:{contains:search,mode:'insensitive'}}]});
    if(minPrice!==undefined||maxPrice!==undefined){const range={...(minPrice!==undefined?{gte:minPrice}:{}),...(maxPrice!==undefined?{lte:maxPrice}:{})};and.push({OR:[{salePrice:{not:null,...range}},{salePrice:null,basePrice:range}]});}
    const variantFilters=[...(color?[{name:{contains:color,mode:'insensitive'}}]:[]),...(available==='true'?[{inventory:{quantity:{gt:0}}}]:available==='false'?[{inventory:{quantity:{lte:0}}}]:[])];
    if(variantFilters.length)and.push({variants:{some:{AND:variantFilters}}});
    if(and.length)where.AND=and;
    const orderBy=sort==='price-low'?[{salePrice:'asc'},{basePrice:'asc'}]:sort==='price-high'?[{salePrice:'desc'},{basePrice:'desc'}]:sort==='newest'?{createdAt:'desc'}:sort==='popular'?{orderItems:{_count:'desc'}}:{featured:'desc'};
    const [items,total,brands]=await Promise.all([prisma.product.findMany({where,orderBy,skip:(page-1)*limit,take:limit,include:{images:{orderBy:{position:'asc'},take:1},brand:true,category:true,variants:{include:{inventory:true}},reviews:{where:{approved:true},select:{rating:true}}}}),prisma.product.count({where}),prisma.brand.findMany({where:{products:{some:{published:true}}},select:{id:true,name:true,slug:true}})]);
    const mapped=items.map(item=>({...item,rating:item.reviews.length?item.reviews.reduce((sum,review)=>sum+review.rating,0)/item.reviews.length:null,available:item.variants.some(variant=>(variant.inventory?.quantity||0)>0)}));
    return NextResponse.json({items:mapped,total,page,pages:Math.ceil(total/limit),brands});
  }catch(error){
    if (process.env.DATABASE_URL) console.error(error);
    return NextResponse.json({items:[],total:0,page:1,pages:0,unconfigured:!process.env.DATABASE_URL},{status:200});
  }
}
