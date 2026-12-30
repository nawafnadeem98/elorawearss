import Link from 'next/link';
import { Header, Footer } from '@/components/StoreShell';
import ProductExperience from '@/components/ProductExperience';
import { prisma } from '@/lib/prisma';
import { findPreviewProduct, previewProducts } from '@/lib/preview-catalog';

export async function generateMetadata({params}){const {slug}=await params;if(!process.env.DATABASE_URL){const preview=findPreviewProduct(slug);return preview?{title:`${preview.name} | ELORA WEARS`,description:preview.description}:{}}try{const product=await prisma.product.findUnique({where:{slug},include:{brand:true}});return product?{title:`${product.name} | ELORA WEARS`,description:product.description||`${product.name} from ELORA WEARS`}:{}}catch{return{}}}

export default async function ProductPage({ params }) {
  const { slug } = await params;
  let product = null;

  if(process.env.DATABASE_URL)try {
    product = await prisma.product.findFirst({
      where: { slug, published: true },
      include: {brand:true,category:true,images:{orderBy:{position:'asc'}},variants:{include:{inventory:true}},reviews:{where:{approved:true},select:{rating:true}}}
    });
  } catch {}

  if(!product&&!process.env.DATABASE_URL)product=findPreviewProduct(slug);

  if (!product) {
    return <><Header/><main><section className="section"><div className="shell catalogue-empty"><div className="eyebrow">ELORA collection</div><h1 className="serif">This piece is unavailable.</h1><p>It may be unpublished or no longer in the collection.</p><Link className="button" href="/shop">Explore the collection</Link></div></section></main><Footer/></>;
  }
 const reviews=product.reviews||[];
 const rating=reviews.length?reviews.reduce((sum,review)=>sum+review.rating,0)/reviews.length:null;
 const detail={...product,basePrice:Number(product.basePrice),salePrice:product.salePrice?Number(product.salePrice):null,specifications:product.specifications||{},rating,reviewCount:reviews.length,preview:product.preview||false,images:product.images.map(image=>({id:image.id,url:image.url,altText:image.altText})),variants:product.variants.map(variant=>({...variant,priceAdjustment:Number(variant.priceAdjustment),inventory:variant.inventory?{quantity:variant.inventory.quantity}:null}))};
 let related=[];
 if(!process.env.DATABASE_URL)related=previewProducts.filter(item=>item.category.slug===product.category.slug&&item.id!==product.id).slice(0,4);
 else if(process.env.DATABASE_URL)try{related=await prisma.product.findMany({where:{published:true,categoryId:product.categoryId,id:{not:product.id}},take:4,orderBy:{featured:'desc'},include:{images:{orderBy:{position:'asc'},take:1}}});}catch{}
 const relatedItems=related.map(item=>({...item,basePrice:Number(item.basePrice),salePrice:item.salePrice?Number(item.salePrice):null,images:item.images.map(image=>({url:image.url}))}));
 return <><Header/><main><ProductExperience product={detail} related={relatedItems}/></main><Footer/></>;
}
