import { Header, Footer } from '@/components/StoreShell';
import AuthForm from '@/components/AuthForm';
export default function AccountPage(){return <><Header/><main><section className="section auth-section"><div className="shell"><AuthForm mode="login"/></div></section></main><Footer/></>}
