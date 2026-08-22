'use client';

import { useState, useEffect } from 'react';
import Link from "next/link";






export default function Product() {
  const [products, setProducts] = useState([]);

  const [search, setSearch] = useState('');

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

  const filteredProducts = products.filter((product) =>
    product.name.toLowerCase().includes(search.toLowerCase()) ||
    product.description.toLowerCase().includes(search.toLowerCase())
  );


  return (
    <main className="min-h-screen py-20">
      <div className="container mx-auto max-w-6xl px-4">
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
        <div className="mb-12 max-w-2xl mx-auto rounded-lg bg-gradient-to-br from-white via-slate-50 to-slate-100 border border-slate-200 p-8 text-center shadow-sm">
          <h1 className="mb-4 text-5xl font-bold bg-gradient-to-r from-blue-900 via-slate-700 to-slate-900 bg-clip-text text-transparent tracking-tight">
            Our Products
          </h1>
          <p className="text-slate-600 leading-relaxed text-lg">
            Browse thoughtfully designed essentials for refined living.
            <br />
            Discover our curated collection of premium products.
          </p>
        </div>
        <input
          type="text"
          placeholder="Search products..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="searchInput"
        />
        {showCart && (
          <div id="cart" className="fixed top-20 right-4 z-50 w-64 sm:w-80">
            <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-lg">
              <div className="flex items-center justify-between">
                <h3 className="text-lg  font-semibold text-slate-900">Your cart</h3>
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




        <section className="productGrid">
  {filteredProducts.length > 0 ? (
    filteredProducts.map((product) => (
      <Link
        href={`/products/${product._id}`}
        key={product._id}
        className="productCard rounded-3xl border border-slate-200 bg-white p-6 shadow-sm transition hover:shadow-md"
      >
        {(product.imageurl || product.image) ? (
          <img
            src={getImageSrc(product.imageurl || product.image)}
            alt={product.name}
            className="productImage"
          />
        ) : (
          <div className="h-36 rounded-[1.25rem] bg-slate-100" />
        )}

        <h2 className="productTitle ml-20">{product.name}</h2>

        <p className="productDescription">
          {product.description}
        </p>

        <div className="productPrice">${product.price}</div>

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
      </Link>
    ))
  ) : (
    <div className="col-span-full text-center py-12 text-slate-600">
      No products found.
    </div>
  )}
</section>
      </div>
    </main>
  );
}
