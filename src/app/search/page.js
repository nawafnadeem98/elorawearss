import { Header, Footer } from '@/components/StoreShell';
import ShopExplorer from '@/components/ShopExplorer';
export default async function SearchPage({searchParams}){const query=await searchParams;const term=String(query?.q||'');return <><Header/><main><section className="section"><div className="shell"><div className="section-heading"><div><div className="eyebrow">Search ELORA</div><h1 className="serif" style={{fontSize:'60px',margin:'8px 0'}}>{term?`Results for “${term}”`:'Find your piece'}</h1></div></div><ShopExplorer initialSearch={term}/></div></section></main><Footer/></>}
