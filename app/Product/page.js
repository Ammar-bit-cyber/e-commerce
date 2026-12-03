'use client';

import { useState, useEffect, useRef } from 'react';
import Link from "next/link";
import dynamic from "next/dynamic";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import CartPanel from "../components/CartPanel";
import { useCart } from "../hooks/useCart";

gsap.registerPlugin(ScrollTrigger);

const ThreeBackground = dynamic(
  () => import("../components/ThreeBackground"),
  { ssr: false }
);

export default function Product() {
  const [products, setProducts] = useState([]);
  const [search, setSearch] = useState('');
  const pageRef = useRef(null);

  const {
    cart,
    showCart,
    setShowCart,
    placingOrder,
    addToCart,
    removeFromCart,
    clearCart,
    placeOrder,
  } = useCart();

  const getImageSrc = (url) => {
    if (!url) return null;
    if (url.startsWith('http') || url.startsWith('/')) return url;
    return `/${url}`;
  };

  const handlePlaceOrder = async () => {
    const result = await placeOrder();
    if (result.ok) {
      alert("Order placed! It is now waiting on the admin's To Be Delivered page.");
    } else {
      alert("Could not place the order. Please try again.");
    }
  };

  useEffect(() => {
    fetch('/api', { method: 'GET' })
      .then((response) => response.json())
      .then((data) => setProducts(Array.isArray(data) ? data : []))
      .catch((error) => console.error('Error fetching products:', error));
  }, []);

  const filteredProducts = products.filter((product) => {
    const query = search.toLowerCase();
    const name = (product.name || '').toLowerCase();
    const description = (product.description || '').toLowerCase();
    return name.includes(query) || description.includes(query);
  });

  useEffect(() => {
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ defaults: { ease: "power3.out" } });
      tl.from(".catalog-kicker", { y: 14, duration: 0.5 })
        .from(".catalog-display", { y: 40, duration: 0.85 }, "-=0.25")
        .from(".catalog-intro", { y: 24, duration: 0.65 }, "-=0.5")
        .from(".catalog-strip", { y: 16, duration: 0.5 }, "-=0.35");

      gsap.from(".catalogResults", {
        scrollTrigger: { trigger: ".catalogResults", start: "top 95%", once: true },
        y: 18,
        duration: 0.55,
        ease: "power2.out",
      });
    }, pageRef);

    return () => ctx.revert();
  }, []);

  useEffect(() => {
    if (filteredProducts.length === 0) return;

    const ctx = gsap.context(() => {
      gsap.utils.toArray(".productCard").forEach((card, i) => {
        gsap.from(card, {
          scrollTrigger: { trigger: card, start: "top 92%", once: true },
          y: 40,
          duration: 0.7,
          delay: (i % 3) * 0.05,
          ease: "power3.out",
        });
      });

      ScrollTrigger.refresh();
    }, pageRef);

    return () => ctx.revert();
  }, [filteredProducts.length]);

  return (
    <main ref={pageRef} className="catalogPage">
      <header className="catalogMasthead">
        <ThreeBackground variant="catalog" className="threeBackgroundBlock" />
        <div className="mastheadWash" aria-hidden="true" />

        <div className="catalogMastheadInner">
          <div className="catalogTopline">
            <p className="catalogKicker catalog-kicker">
              The Luma catalog <span>2026</span>
            </p>
            <p className="catalogMeta">
              <strong>{filteredProducts.length}</strong>{" "}
              {filteredProducts.length === 1 ? "piece" : "pieces"}
            </p>
          </div>

          <div className="catalogHeadRow">
            <h1 className="catalogDisplay catalog-display">
              Curated
              <br />
              <span>essentials</span>
            </h1>

            <div className="catalogIntro catalog-intro">
              <p>
                Thoughtfully designed pieces for refined living — released
                slowly, built to stay.
              </p>
              <div className="catalogSearchWrap">
                <input
                  type="text"
                  placeholder="Search products..."
                  aria-label="Search products"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="searchInput"
                />
              </div>
            </div>
          </div>

          <div className="catalogStrip catalog-strip">
            <span>Solid materials</span>
            <span>Made to last</span>
            <span>Ships in 24 hours</span>
            <span>Free returns</span>
          </div>
        </div>
      </header>

      <section className="catalogGallery">
        <div className="catalogInner">
          <button
            onClick={() => setShowCart((s) => !s)}
            aria-label="Toggle cart"
            title="View cart"
            className="cartFab"
          >
            <span aria-hidden="true">🛒</span>
            {cart.length > 0 && <span className="cartCount">{cart.length}</span>}
          </button>

          <div className="catalogResults">
            <p>
              {search.trim()
                ? `${filteredProducts.length} of ${products.length} pieces matching “${search.trim()}”`
                : `${filteredProducts.length} ${filteredProducts.length === 1 ? "piece" : "pieces"} in the catalog`}
            </p>
            <span>Archive · Spring 2026</span>
          </div>

          {showCart && (
            <CartPanel
              cart={cart}
              onClose={() => setShowCart(false)}
              onClear={clearCart}
              onRemove={removeFromCart}
              onPlaceOrder={handlePlaceOrder}
              placingOrder={placingOrder}
            />
          )}

          <div className="productGrid catalogGrid">
            {filteredProducts.length > 0 ? (
              filteredProducts.map((product, index) => (
                <Link
                  href={`/products/${product._id}`}
                  key={product._id}
                  className="productCard catalogCard"
                >
                  <div className="productMedia">
                    {(product.imageurl || product.image) ? (
                      <img
                        src={getImageSrc(product.imageurl || product.image)}
                        alt={product.name}
                        className="productImage"
                      />
                    ) : (
                      <div className="productPlaceholder">🖼️</div>
                    )}
                    <span className="catalogCardIndex">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <span className="productBadge">In stock</span>
                  </div>

                  <div className="productBody">
                    <h2 className="productTitle">{product.name}</h2>

                    <p className="productDescription">{product.description}</p>

                    <div className="productFooter">
                      <span className="productPrice">
                        ${Number(product.price || 0).toFixed(2)}
                      </span>

                      <button
                        onClick={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          addToCart(product);
                        }}
                        className="addToCartBtn"
                      >
                        Add to cart
                      </button>
                    </div>
                  </div>
                </Link>
              ))
            ) : (
              <div className="authorEmpty col-span-full">
                <p>
                  No products found
                  {search.trim() ? ` for “${search.trim()}”` : ""}.
                </p>
                {search.trim() && (
                  <button
                    type="button"
                    className="viewAllBtn"
                    style={{ marginTop: 16 }}
                    onClick={() => setSearch("")}
                  >
                    Clear search
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      </section>
    </main>
  );
}
