'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';

export default function WishlistExperience() {
	const [items, setItems] = useState([]);
	const [message, setMessage] = useState('Loading saved pieces...');

	useEffect(() => {
		fetch('/api/wishlist')
			.then(async (response) => {
				const data = await response.json();
				if (!response.ok) throw new Error(data.error);
				setItems(data.items || []);
				setMessage(data.requiresAuth ? 'Please sign in.' : '');
			})
			.catch((error) => setMessage(error.message));
	}, []);

	async function remove(productId) {
		const response = await fetch('/api/wishlist', {
			method: 'DELETE',
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify({ productId })
		});
		if (response.ok) setItems((current) => current.filter((item) => item.productId !== productId));
	}

	if (message) {
		return <div className="catalogue-empty"><p>{message}</p>{message === 'Please sign in.' && <Link className="button" href="/login">Sign In</Link>}</div>;
	}

	if (!items.length) {
		return <div className="catalogue-empty"><div className="eyebrow">Saved pieces</div><h2 className="serif">Your Wishlist is waiting.</h2><p>Save a piece to keep it close.</p><Link className="button" href="/shop">Explore the collection</Link></div>;
	}

	return <div className="product-grid">{items.map(({ product }) => <article className="product-card" key={product.id}>
		<Link href={`/product/${product.slug}`}>
			<div className="product-image">{product.images[0]?.url ? <Image src={product.images[0].url} alt={product.images[0].altText || product.name} fill sizes="(max-width:520px) 50vw,25vw"/> : <div className="image-empty">ELORA</div>}</div>
			<div className="product-meta"><h3 className="serif">{product.name}</h3><p>Rs. {Number(product.salePrice || product.basePrice).toLocaleString()}</p></div>
		</Link>
		<button className="filter-clear" onClick={() => remove(product.id)}>Remove from Wishlist</button>
	</article>)}</div>;
}
