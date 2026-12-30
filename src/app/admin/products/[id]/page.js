import AdminProductForm from '@/components/AdminProductForm';
export default async function EditProduct({params}){const {id}=await params;return <AdminProductForm productId={id}/>}
