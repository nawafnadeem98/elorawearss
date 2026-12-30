'use client';
import {useState} from 'react';
import {useRouter} from 'next/navigation';
export default function CancelOrderButton({orderId}){const [message,setMessage]=useState('');const [busy,setBusy]=useState(false);const router=useRouter();async function cancel(){if(!confirm('Cancel this order?'))return;setBusy(true);try{const response=await fetch(`/api/account/orders/${orderId}/cancel`,{method:'POST'});const data=await response.json();if(!response.ok)throw new Error(data.error);setMessage('Order cancelled and stock restored.');router.refresh()}catch(error){setMessage(error.message)}finally{setBusy(false)}}return <div><button className="button outline" disabled={busy} onClick={cancel}>{busy?'Cancelling…':'Cancel Order'}</button>{message&&<p role="status">{message}</p>}</div>}
