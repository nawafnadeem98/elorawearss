import Link from 'next/link';
import { cookies } from 'next/headers';
import { notFound,redirect } from 'next/navigation';
import { Header,Footer } from '@/components/StoreShell';
import PrintInvoiceButton from '@/components/PrintInvoiceButton';
import CancelOrderButton from '@/components/CancelOrderButton';
import { prisma } from '@/lib/prisma';
import { verifySession } from '@/lib/auth';

export default async function OrderDetail({params}){
 const {id}=await params;const jar=await cookies();const token=jar.get('elora_session')?.value;const session=token?await verifySession(token):null;if(!session?.sub)return redirect('/login');
 let order=null;try{order=await prisma.order.findFirst({where:{id,userId:session.sub},include:{items:{include:{product:true}},payments:true,shipping:true}})}catch{}
 if(!order)return notFound();
 return <><Header/><main><section className="section"><div className="shell order-detail-page"><div className="eyebrow">Order · {order.status}</div><h1 className="serif">{order.orderNumber}</h1><p>Placed {order.createdAt.toLocaleDateString('en-GB',{year:'numeric',month:'long',day:'numeric',timeZone:'UTC'})}</p><div className="order-summary"><h2 className="serif">Items</h2>{order.items.map(item=><div className="review-cart-row" key={item.id}><span>{item.product.name} · {item.variantName} × {item.quantity}</span><strong>Rs. {(Number(item.unitPrice)*item.quantity).toLocaleString()}</strong></div>)}<div className="summary-row"><span>Subtotal</span><span>Rs. {Number(order.subtotal).toLocaleString()}</span></div><div className="summary-row"><span>Shipping</span><span>Rs. {Number(order.shippingFee).toLocaleString()}</span></div><div className="summary-row"><span>Tax</span><span>Rs. {Number(order.taxAmount).toLocaleString()}</span></div><div className="summary-total"><span>Total</span><strong>Rs. {Number(order.total).toLocaleString()}</strong></div></div><section className="order-address"><h2 className="serif">Delivery & Payment</h2><p>{String(order.shippingAddress.name)} · {String(order.shippingAddress.phone)}</p><p>{String(order.shippingAddress.line1)}, {String(order.shippingAddress.city)}, {String(order.shippingAddress.province)}, {String(order.shippingAddress.country)}</p><p>Payment: {order.payments[0]?.provider||'Pending'} · {order.payments[0]?.status||'PENDING'}</p><p>Tracking: {order.trackingNumber||'Not assigned yet'}</p></section><div className="actions"><PrintInvoiceButton/><Link className="button outline" href="/tracking">Track Order</Link>{['PENDING','CONFIRMED'].includes(order.status)&&<CancelOrderButton orderId={order.id}/>}</div></div></section></main><Footer/></>;
}
