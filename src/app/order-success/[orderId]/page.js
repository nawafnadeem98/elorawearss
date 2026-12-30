import Link from 'next/link';
import { cookies } from 'next/headers';
import { Header, Footer } from '@/components/StoreShell';
import { prisma } from '@/lib/prisma';
import { verifySession } from '@/lib/auth';
import { Check } from 'lucide-react';

export const metadata={title:'Order Confirmation | ELORA WEARS'};

export default async function OrderSuccess({params}){
 const {orderId}=await params;const cookieStore=await cookies();const token=cookieStore.get('elora_session')?.value;const session=token?await verifySession(token):null;const guestToken=cookieStore.get('elora_guest_cart')?.value;let order=null;
 try{order=await prisma.order.findUnique({where:{id:orderId},include:{items:{include:{product:{include:{images:{orderBy:{position:'asc'},take:1}}}}},payments:true,shipping:true}});}catch{}
 const allowed=order&&((session?.sub&&session.sub===order.userId)||(guestToken&&guestToken===order.guestToken));
 if(!allowed)return <><Header/><main><section className="section"><div className="shell catalogue-empty"><div className="eyebrow">Order details</div><h1 className="serif">We could not verify this order.</h1><p>Sign in with the account used to order, or use your private order reference to track it.</p><Link className="button" href="/tracking">Track Order</Link></div></section></main><Footer/></>;
 return <><Header/><main><section className="section order-confirmation"><div className="shell order-confirmation-inner"><div className="confirmation-icon"><Check size={30}/></div><div className="eyebrow">Order received · {order.status}</div><h1 className="serif">Thank you for choosing ELORA.</h1><p>Order reference <strong>{order.orderNumber}</strong></p><p className="confirmation-copy">Your order is recorded. We’ll confirm fulfilment and payment status before dispatch.</p><div className="order-summary confirmation-summary"><h2 className="serif">Order Summary</h2>{order.items.map(item=><div className="review-cart-row" key={item.id}><span>{item.product.name} · {item.variantName} × {item.quantity}</span><strong>Rs. {(Number(item.unitPrice)*item.quantity).toLocaleString()}</strong></div>)}<div className="summary-row"><span>Subtotal</span><span>Rs. {Number(order.subtotal).toLocaleString()}</span></div><div className="summary-row"><span>Delivery</span><span>Rs. {Number(order.shippingFee).toLocaleString()}</span></div><div className="summary-total"><span>Total</span><strong>Rs. {Number(order.total).toLocaleString()}</strong></div><p>Payment · {order.payments[0]?.provider||'Pending'} · {order.payments[0]?.status||'PENDING'}</p><p>Deliver to · {String(order.shippingAddress.name)}, {String(order.shippingAddress.line1)}, {String(order.shippingAddress.city)}, {String(order.shippingAddress.country)}</p></div><div className="actions"><Link className="button" href="/tracking">Track Order</Link><Link className="button outline" href="/shop">Continue Shopping</Link></div></div></section></main><Footer/></>;
}
