'use client';

import { use, useEffect, useRef, useState } from "react";
import { useRouter } from 'next/navigation';
import gsap from "gsap";
import { useCart } from "../../hooks/useCart";

export default function ProductDetail({ params }) {
  const { slug } = use(params);
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const cardRef = useRef(null);
  const router = useRouter();
  const { addToCart } = useCart();

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        const res = await fetch('/api');
        const data = await res.json();
        const foundProduct = (Array.isArray(data) ? data : []).find(p => p._id === slug);
        setProduct(foundProduct);
      } catch (error) {
        console.error('Error fetching product:', error);
      } finally {
        setLoading(false);
      }
    };

    if (slug) {
      fetchProduct();
    }
  }, [slug]);

  useEffect(() => {
    if (!product) return;

    const ctx = gsap.context(() => {
      gsap.from(".productDetailImage", {
        x: -40,
        opacity: 0,
        duration: 0.8,
        ease: "power3.out",
      });
      gsap.from(".productDetailInfo > *", {
        y: 30,
        opacity: 0,
        duration: 0.7,
        stagger: 0.08,
        ease: "power3.out",
      });
    }, cardRef);

    return () => ctx.revert();
  }, [product]);

  const handleAddToCart = () => {
    if (!product) return;
    addToCart(product);
    router.push('/');
  };

  if (loading) {
    return (
      <main className="productDetail">
        <div className="container main">
          <p className="authorEmpty">Loading product...</p>
        </div>
      </main>
    );
  }

  if (!product) {
    return (
      <main className="productDetail">
        <div className="container main">
          <p className="authorEmpty">Product not found</p>
          <button onClick={() => router.back()} className="publishBtn" style={{ marginTop: '16px' }}>
            Go back
          </button>
        </div>
      </main>
    );
  }

  const getImageSrc = (url) => {
    if (!url) return null;
    if (url.startsWith('http') || url.startsWith('/')) return url;
    return `/${url}`;
  };

  return (
    <main className="productDetail">
      <div className="container main">
        <article ref={cardRef} className="productDetailCard">
          <div className="productDetailImage">
            {(product.imageurl || product.image) ? (
              <img src={getImageSrc(product.imageurl || product.image)} alt={product.name} className="productImage" />
            ) : (<div className="h-36 rounded-[1.25rem] bg-slate-100" />
            )}
          </div>

          <div className="productDetailInfo">
            <h1 className="pageTitle pageTitleColor">{product.name}</h1>

            <div className="productDetailPrice">
              ${parseFloat(product.price).toFixed(2)}
            </div>

            <p className="productDetailDescription">
              {product.description}
            </p>

            <div className="productDetailForm">
              <button className="publishBtn" style={{ width: '100%', marginTop: '16px' }} onClick={handleAddToCart}>
                Add to Cart
              </button>
            </div>

            <div className="productDetailMeta">
              <p>
                <strong>SKU:</strong> {product._id}
              </p>
              <p>
                <strong>Stock:</strong> In Stock
              </p>
            </div>
          </div>
        </article>
      </div>
    </main>
  );
}
