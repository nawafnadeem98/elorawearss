import { Header, Footer } from '@/components/StoreShell';
import ShopExplorer from '@/components/ShopExplorer';

const names = { eyewear:'Eyewear', jewellery:'Jewellery', 'new-arrivals':'New Arrivals', 'best-sellers':'Best Sellers' };

export async function generateMetadata({ params }) {
  const category = (await params).category;
  return { title: `${names[category] || 'Shop'} | ELORA WEARS` };
}

export default async function ShopCategory({ params }) {
  const category = (await params).category;
  const title = names[category] || 'Shop';
  return <><Header/><main><section className="section"><div className="shell"><div className="section-heading"><div><div className="eyebrow">ELORA collection</div><h1 className="serif" style={{fontSize:'64px',margin:'8px 0'}}>{title}</h1></div></div><ShopExplorer initialCategory={category==='eyewear'||category==='jewellery'?category:''} initialCollection={category==='new-arrivals'||category==='best-sellers'?category:''}/></div></section></main><Footer/></>;
}
