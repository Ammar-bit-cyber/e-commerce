"use client"
import { useState, useEffect } from "react";

import Image from "next/image";
import Link from "next/link";
export default function Home() {

  const features = [
    {
      title: "Minimal design",
      text: "Clean silhouettes and thoughtful details that feel effortless in any room.",
    },
    {
      title: "Crafted quality",
      text: "Premium materials and careful finishing for a lasting, elevated presence.",
    },
    {
      title: "Fast delivery",
      text: "Smooth ordering and quick shipping so your space is ready sooner.",
    },
  ];
  const [products, setProducts] = useState([]);
  const [cart, setCart] = useState([]);

  const [showCart, setShowCart] = useState(false);


  const getImageSrc = (url) => {
    if (!url) return null;
    if (url.startsWith('http') || url.startsWith('/')) return url;
    return `/${url}`;
  };

  const addToCart = (product) => {
    setCart((prevCart) => {
      const newCart = [...prevCart, product];
      localStorage.setItem('cart', JSON.stringify(newCart));
      return newCart;
    });
  }

  const clearCart = () => {
    setCart([]);
    localStorage.removeItem('cart');
  }

  useEffect(() => {
    const storedCart = localStorage.getItem('cart');
    if (storedCart) {
      setCart(JSON.parse(storedCart));
      console.log('Cart loaded from localStorage:', JSON.parse(storedCart));
    }
  }, []);

  useEffect(() => {
    fetch('/api', { method: 'GET' })
      .then((response) => response.json())
      .then((data) => setProducts(data))
      .catch((error) => console.error('Error fetching products:', error));
  }, []);

  return (
    <div className="bg-[radial-gradient(circle_at_top_left,rgba(255,255,255,0.95),rgba(248,250,252,0.95))] text-slate-900">
      <section className="mx-auto max-w-7xl px-6 py-10 lg:px-8 lg:py-28">
        <div className="grid gap-12 lg:grid-cols-[1.05fr_0.95fr] lg:items-center">
          <div className="max-w-2xl">
            <span className="inline-flex rounded-full border border-slate-200 bg-white px-3 py-1 text-sm font-medium text-slate-600 shadow-sm">
              Modern living, reimagined
            </span>
            <h1 className="mt-6 text-4xl font-semibold tracking-tight text-slate-900 sm:text-5xl lg:text-6xl">
              A refined white theme for your next digital experience.
            </h1>
            <p className="mt-5 text-lg leading-8 text-slate-600">
              Showcase your brand with a crisp, airy layout, elegant type, and premium
              product storytelling that feels calm and confident.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <a
                href="/Product"
                className="rounded-full bg-slate-900 px-5 py-3 text-sm font-semibold text-white transition hover:bg-slate-700"
              >
                Explore collection
              </a>
              <a
                href="/About"
                className="rounded-full border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-slate-700 transition hover:border-slate-400"
              >
                Discover more
              </a>
            </div>

            <div className="mt-10 flex flex-wrap gap-8 border-t border-slate-200 pt-6 text-sm text-slate-600">
              <div>
                <p className="text-2xl font-semibold text-slate-900">24h</p>
                <p>Fast dispatch</p>
              </div>
              <div>
                <p className="text-2xl font-semibold text-slate-900">4.9/5</p>
                <p>Rated by clients</p>
              </div>
              <div>
                <p className="text-2xl font-semibold text-slate-900">100%</p>
                <p>Premium finish</p>
              </div>
            </div>
          </div>

          <div className="rounded-4xl border border-slate-200 bg-white p-4 shadow-[0_25px_80px_-25px_rgba(15,23,42,0.25)]">
            <div className="rounded-3xl border border-slate-100 bg-slate-50 p-5">
              <div className="flex items-center justify-between rounded-full border border-slate-200 bg-white px-4 py-2 text-sm text-slate-600">
                <span>Featured selection</span>
                <span className="font-semibold text-slate-900">New in</span>
              </div>
              <div className="relative mt-5 h-130 rounded-[1.25rem] overflow-hidden">
                <Image
                  src="/man.jpg"
                  alt="Men's fashion"
                  fill
                  className="object-cover"
                />
              </div>
              <div className="mt-5 grid gap-3 sm:grid-cols-2">
                <div className="rounded-2xl border border-slate-200 bg-white p-4">
                  <p className="text-sm text-slate-500">Signature piece</p>
                  <p className="mt-1 font-semibold text-slate-900">Sculpted comfort</p>
                </div>
                <div className="rounded-2xl border border-slate-200 bg-white p-4">
                  <p className="text-sm text-slate-500">Limited edition</p>
                  <p className="mt-1 font-semibold text-slate-900">Soft neutral palette</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
      <hr className="border-slate-300" />
      <section className="mx-auto max-w-7xl px-6 py-6 lg:px-8">
        <div className="grid gap-6 md:grid-cols-3">
          {features.map((feature) => (
            <div key={feature.title} className="featureCard rounded-3xl border border-slate-200 bg-white p-7 shadow-sm">
              <h2 className="text-xl font-semibold text-slate-900">{feature.title}</h2>
              <p className="mt-3 text-sm leading-7 text-slate-600">{feature.text}</p>
            </div>
          ))}
        </div>
      </section>

      <section id="products" className="mx-auto max-w-7xl px-6 py-16 lg:px-8">
        <div className="flex items-end justify-between gap-4">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.3em] text-slate-500">
              Featured products
            </p>
            <h2 className="mt-2 text-3xl font-semibold text-slate-900">
              Thoughtful essentials for modern spaces
            </h2>
          </div>
          <div>
            <button
              onClick={() => setShowCart((s) => !s)}
              aria-label="Toggle cart"
              title="View cart"
              className="fixed top-4 right-4 z-50 inline-flex items-center justify-center w-8 h-8 rounded-full bg-slate-900 text-white text-xs shadow-sm"
            >
              🛒
            </button>
          </div>
        </div>

        {showCart && (
          <div id="cart" className="fixed top-20 right-4 z-50 w-64 sm:w-80">
            <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-lg">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold text-slate-900">Your cart</h3>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setShowCart(false)}
                    className="text-sm text-slate-600 hover:text-slate-900"
                  >
                    Close
                  </button>
                  <button
                    onClick={clearCart}
                    className="text-sm text-red-600 hover:text-red-700"
                  >
                    Clear
                  </button>
                </div>
              </div>
              <ul className="mt-4 max-h-64 overflow-auto space-y-2">
                {cart.length === 0 ? (
                  <li className="text-sm text-slate-500">Cart is empty</li>
                ) : (
                  cart.map((item, idx) => (
                    <li key={idx} className="flex justify-between text-sm">
                      <span>{item.name || item.title || `Item ${idx + 1}`}</span>
                      <span>{item.price ? `${item.price}$` : ''}</span>
                    </li>
                  ))
                )}
              </ul>
            </div>
          </div>
        )}

        <div className="mt-8 grid gap-6 md:grid-cols-3">
          {products.map((product) => (
            <Link
              href={`/products/${product._id}`}
              key={product._id}
              className="productCard rounded-3xl border border-slate-200 bg-white p-6 shadow-sm transition hover:shadow-md"
            >
              {(product.imageurl || product.image) ? (
                <img src={getImageSrc(product.imageurl || product.image)} alt={product.name} className="productImage" />
              ) : (<div className="h-36 rounded-[1.25rem] bg-slate-100" />
              )}
              <h3 className="mt-5 text-lg font-semibold text-slate-900">{product.name}</h3>
              <p className="mt-2 text-sm text-slate-600">Clean, timeless form with premium texture.</p>
              <div className="mt-5 flex items-center justify-between">
                <span className="text-base font-semibold text-slate-900">{product.price}$</span>
                <button
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    addToCart(product);
                  }}
                  className="text-sm font-medium text-slate-700 hover:text-slate-900"
                >
                  Add to cart
                </button>
              </div>
            </Link>
          ))}
        </div>
      </section>


    </div>
  );
}