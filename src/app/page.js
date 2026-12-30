import Image from 'next/image';
import Link from 'next/link';
import { Header, Footer } from '@/components/StoreShell';
import { prisma } from '@/lib/prisma';
import NewsletterForm from '@/components/NewsletterForm';
import { previewProducts } from '@/lib/preview-catalog';

// Refresh the prerendered homepage so admin product changes appear without a rebuild.
export const revalidate = 60;

export default async function Home() {
  let arrivals = [];
  if(process.env.DATABASE_URL)try {
    arrivals = await prisma.product.findMany({ where: { published: true }, orderBy: { createdAt: 'desc' }, take: 4, include: { images: { orderBy: { position: 'asc' }, take: 1 }, category: true } });
  } catch {}
  if(!process.env.DATABASE_URL)arrivals=previewProducts.filter(product=>product.newArrival).slice(0,4);
  return <>
    <Header />
    <main>
      <section className="hero">
        <Image className="hero-image" src="https://images.unsplash.com/photo-1511499767150-a48a237f0083?auto=format&fit=crop&w=1800&q=88" alt="ELORA WEARS luxury eyewear" fill priority sizes="100vw" />
        <div className="shell hero-content">
          <div className="eyebrow">Eyewear · Jewellery · Lifestyle</div>
          <h1 className="serif">Elegance in<br/>Every Detail.</h1>
          <p>Discover timeless eyewear and exquisite jewellery designed to complement your individuality.</p>
          <div className="actions"><Link className="button light" href="/shop/eyewear">Shop Eyewear</Link><Link className="button" href="/shop/jewellery">Explore Jewellery</Link></div>
        </div>
      </section>

      <section className="section"><div className="shell">
        <div className="section-heading"><div><div className="eyebrow">The collections</div><h2 className="serif">Curated for you</h2></div></div>
        <div className="category-grid">
          <Link className="category-card" href="/shop/eyewear"><Image src="https://images.unsplash.com/photo-1574258495973-f010dfbb5371?auto=format&fit=crop&w=1200&q=85" alt="Luxury eyewear" fill sizes="(max-width:900px) 100vw, 58vw"/><div className="category-copy"><div className="eyebrow">Modern perspective</div><h3 className="serif">Eyewear</h3></div></Link>
          <Link className="category-card" href="/shop/jewellery"><Image src="https://images.unsplash.com/photo-1617038220319-276d3cfab638?auto=format&fit=crop&w=1000&q=85" alt="Fine artificial jewellery" fill sizes="(max-width:900px) 100vw, 42vw"/><div className="category-copy"><div className="eyebrow">Quiet radiance</div><h3 className="serif">Jewellery</h3></div></Link>
        </div>
      </div></section>

      <section className="section" style={{paddingTop:10}}><div className="shell">
        <div className="section-heading"><div><div className="eyebrow">Just arrived</div><h2 className="serif">New Arrivals</h2></div><Link className="text-link" href="/shop/new-arrivals">View all</Link></div>
        {arrivals.length?<>{!process.env.DATABASE_URL&&<p className="preview-caption">Sample products · live inventory is not connected</p>}<div className="product-grid">{arrivals.map((product) => <Link className="product-card" href={`/products/${product.slug}`} key={product.id}><div className="product-image">{product.images[0]?<Image src={product.images[0].url} alt={product.name} fill sizes="(max-width:520px) 50vw, 25vw"/>:<div className="image-empty">ELORA</div>}</div><div className="product-meta"><div><h3 className="serif">{product.name}</h3><p>{product.category?.name}</p></div><p>Rs. {Number(product.salePrice||product.basePrice).toLocaleString()}</p></div></Link>)}</div></>:<div className="catalogue-empty"><p>The next ELORA edit is being prepared.</p><Link className="text-link" href="/shop">View all</Link></div>}
      </div></section>

      <section className="story"><div className="shell story-grid"><Image className="story-image" src="https://images.unsplash.com/photo-1529139574466-a303027c1d8b?auto=format&fit=crop&w=1200&q=85" alt="ELORA WEARS brand story" width={700} height={600}/><div className="story-copy"><div className="eyebrow">The ELORA story</div><h2 className="serif">Adornment with intention.</h2><p>ELORA WEARS brings together refined eyewear and considered jewellery for people who believe style is personal. Each collection balances modern proportion, delicate detail and everyday ease.</p><Link className="button light" href="/about" style={{marginTop:18}}>Discover ELORA</Link></div></div></section>

      <section className="section testimonials"><div className="shell testimonial"><div className="eyebrow">ELORA notes</div><blockquote className="serif">“Style should feel personal. Detail should feel deliberate.”</blockquote><div className="eyebrow">The ELORA philosophy</div></div></section>

      <section className="section newsletter"><div className="shell"><div className="eyebrow">Private letters</div><h2 className="serif">The ELORA journal</h2><p>New collections, considered stories and private previews.</p><NewsletterForm/></div></section>
    </main>
    <Footer />
  </>;
}
