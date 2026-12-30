import { Header, Footer } from '@/components/StoreShell';
import WishlistExperience from '@/components/WishlistExperience';
export default function Wishlist(){return <><Header/><main><section className="section"><div className="shell"><div className="section-heading"><div><div className="eyebrow">Saved pieces</div><h1 className="serif" style={{fontSize:'60px'}}>Your Wishlist</h1></div></div><WishlistExperience/></div></section></main><Footer/></>}
