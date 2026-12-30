import './admin.css';
import Link from 'next/link';

export const metadata = { title: 'ELORA WEARS Admin' };

export default function AdminLayout({children}) {
  const nav=['Overview','Products','Categories','Brands','Inventory','Orders','Customers','Coupons','Reviews','Analytics','Content','Settings','Users','Activity Logs'];
  return <div className="admin-shell"><aside className="admin-sidebar"><div className="admin-logo">ELORA WEARS</div><nav className="admin-nav">{nav.map(item=><Link href={item==='Overview'?'/admin':`/admin/${item.toLowerCase().replaceAll(' ','-')}`} key={item}>{item}</Link>)}</nav></aside>{children}</div>;
}
