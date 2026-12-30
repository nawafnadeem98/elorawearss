import { SignJWT, jwtVerify } from 'jose';
import { findPreviewVariant } from '@/lib/preview-catalog';

const COOKIE='elora_preview_cart';
function secret(){return new TextEncoder().encode(process.env.AUTH_SECRET||'development-only-secret-change-before-production')}

export async function readPreviewCart(request){
 const token=request.cookies.get(COOKIE)?.value;
 if(!token)return [];
 try{const {payload}=await jwtVerify(token,secret());return Array.isArray(payload.items)?payload.items:[]}catch{return []}
}

export async function writePreviewCookie(response,items){
 const token=await new SignJWT({items}).setProtectedHeader({alg:'HS256'}).setIssuedAt().setExpirationTime('30d').sign(secret());
 response.cookies.set(COOKIE,token,{httpOnly:true,sameSite:'lax',secure:process.env.NODE_ENV==='production',path:'/',maxAge:60*60*24*30});
 return response;
}

export function expandPreviewCart(items){
 return items.flatMap(item=>{
  const found=findPreviewVariant(item.variantId);
  if(!found)return [];
  return [{id:item.id,variantId:item.variantId,quantity:item.quantity,variant:found.variant,product:found.product,unitPrice:found.product.basePrice+found.variant.priceAdjustment,preview:true}];
 });
}

export { COOKIE as PREVIEW_CART_COOKIE };
