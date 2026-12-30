import { Header, Footer } from '@/components/StoreShell';
import CartCheckoutFlow from '@/components/CartCheckoutFlow';

export const metadata = { title: 'Checkout | ELORA WEARS' };

export default function CheckoutPage() {
  return <><Header/><main><section className="section"><div className="shell"><CartCheckoutFlow/></div></section></main><Footer/></>;
}
