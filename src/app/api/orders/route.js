import { NextResponse } from 'next/server';
import { randomUUID } from 'node:crypto';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { verifySession } from '@/lib/auth';

const address=z.object({name:z.string().min(2),phone:z.string().min(7),line1:z.string().min(3),line2:z.string().optional(),area:z.string().optional(),city:z.string().min(2),province:z.string().min(2),postalCode:z.string().optional(),country:z.string().min(2).default('Pakistan')});
const schema=z.object({email:z.string().email(),address:address,paymentMethod:z.enum(['COD','BANK_TRANSFER']),deliveryMethod:z.enum(['STANDARD','EXPRESS']).default('STANDARD'),couponCode:z.string().trim().toUpperCase().optional(),saveAddress:z.boolean().default(false)});

export async function POST(request){
  if(!process.env.DATABASE_URL)return NextResponse.json({error:'Preview checkout only: configure PostgreSQL before placing real orders.'},{status:503});
  const parsed=schema.safeParse(await request.json().catch(()=>null));if(!parsed.success)return NextResponse.json({error:'Complete the shipping and payment details.'},{status:400});
  const token=request.cookies.get('elora_session')?.value;const session=token?await verifySession(token):null;
  const guestToken=request.cookies.get('elora_guest_cart')?.value;
  const owner=session?.sub&&session.sub!=='bootstrap-admin'?{userId:session.sub}:{guestToken};
  if(!owner.userId&&!owner.guestToken)return NextResponse.json({error:'Your bag is empty.'},{status:409});
  try{
    const cart=await prisma.cart.findUnique({where:owner.userId?{userId:owner.userId}:{guestToken:owner.guestToken},include:{items:true}});if(!cart?.items.length)return NextResponse.json({error:'Your bag is empty.'},{status:409});
    const order=await prisma.$transaction(async(tx)=>{
      let subtotal=0;const items=[];
      for(const cartItem of cart.items){
        const variant=await tx.productVariant.findUnique({where:{id:cartItem.variantId},include:{inventory:true,product:true}});
        if(!variant?.inventory||!variant.product.published)throw new Error('OUT_OF_STOCK');
        const unitPrice=Number(variant.product.salePrice||variant.product.basePrice)+Number(variant.priceAdjustment);
        subtotal+=unitPrice*cartItem.quantity;
        items.push({productId:variant.productId,variantId:variant.id,variantName:variant.name,quantity:cartItem.quantity,prescription:cartItem.prescription||undefined,unitPrice});
        const inventoryUpdate=await tx.inventory.updateMany({where:{id:variant.inventory.id,quantity:{gte:cartItem.quantity}},data:{quantity:{decrement:cartItem.quantity}}});
        if(!inventoryUpdate.count)throw new Error('OUT_OF_STOCK');
      }
      let discount=0;let couponId;
      if(parsed.data.couponCode){
        const coupon=await tx.coupon.findUnique({where:{code:parsed.data.couponCode}});
        if(!coupon||!coupon.active||(coupon.expiresAt&&coupon.expiresAt<=new Date())||(coupon.minimumSpend&&subtotal<Number(coupon.minimumSpend))||(coupon.usageLimit&&coupon.usedCount>=coupon.usageLimit))throw new Error('INVALID_COUPON');
        discount=coupon.percentage?subtotal*coupon.percentage/100:Number(coupon.fixedAmount||0);
        discount=Math.min(subtotal,discount);couponId=coupon.id;
        const couponUse=await tx.coupon.updateMany({where:{id:coupon.id,active:true,...(coupon.usageLimit?{usedCount:{lt:coupon.usageLimit}}:{})},data:{usedCount:{increment:1}}});
        if(!couponUse.count)throw new Error('INVALID_COUPON');
      }
      const settings=await tx.storeSetting.findUnique({where:{id:'store'}});
      const shippingFee=parsed.data.deliveryMethod==='EXPRESS'?Number(settings?.expressShippingCharge||500):(settings&&subtotal<Number(settings.freeShippingThreshold)?Number(settings.shippingCharge):0);
      const taxAmount=Number((((subtotal-discount)*Number(settings?.taxRate||0))/100).toFixed(2));
      const total=Math.max(0,subtotal-discount)+shippingFee+taxAmount;
      const orderNumber=`EW-${randomUUID().replaceAll('-','').slice(0,10).toUpperCase()}`;
      const created=await tx.order.create({data:{orderNumber,userId:owner.userId||null,guestToken:owner.guestToken||null,contactEmail:parsed.data.email,contactPhone:parsed.data.address.phone,status:'PENDING',subtotal,shippingFee,discount,taxAmount,total,shippingAddress:parsed.data.address,couponId,items:{create:items}}});
      await tx.payment.create({data:{orderId:created.id,provider:parsed.data.paymentMethod,status:'PENDING',amount:total}});
      await tx.shipping.create({data:{orderId:created.id,address:parsed.data.address,cost:shippingFee}});
      if(owner.userId&&parsed.data.saveAddress)await tx.address.create({data:{userId:owner.userId,name:parsed.data.address.name,phone:parsed.data.address.phone,line1:parsed.data.address.line1,line2:parsed.data.address.line2,city:parsed.data.address.city,province:parsed.data.address.province,postalCode:parsed.data.address.postalCode,country:parsed.data.address.country,isDefault:false}});
      await tx.cartItem.deleteMany({where:{cartId:cart.id}});return created;
    },{timeout:10000});
    return NextResponse.json({ok:true,orderNumber:order.orderNumber,orderId:order.id},{status:201});
  }catch(error){console.error(error);if(error.message==='OUT_OF_STOCK')return NextResponse.json({error:'An item in your bag is no longer in stock.'},{status:409});if(error.message==='INVALID_COUPON')return NextResponse.json({error:'This coupon is invalid, expired or does not meet its conditions.'},{status:400});return NextResponse.json({error:'Order placement failed.'},{status:503});}
}
