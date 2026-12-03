"use client";
import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import CartPanel from "./components/CartPanel";
import { useCart } from "./hooks/useCart";

gsap.registerPlugin(ScrollTrigger);

const ThreeBackground = dynamic(() => import("./components/ThreeBackground"), {
  ssr: false,
});

const heroStats = [
  { value: "24h", label: "Fast dispatch" },
  { value: "4.9/5", label: "Rated by clients" },
  { value: "100%", label: "Premium finish" },
];

const features = [
  {
    index: "01",
    title: "Minimal design",
    text: "Clean silhouettes and thoughtful details that feel effortless in any room.",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M12 3l8 4.5v9L12 21l-8-4.5v-9L12 3z" />
        <path d="M12 12l8-4.5M12 12v9M12 12L4 7.5" />
      </svg>
    ),
  },
  {
    index: "02",
    title: "Crafted quality",
    text: "Premium materials and careful finishing for a lasting, elevated presence.",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M12 3l2.3 5.8 5.7 2.2-5.7 2.2L12 19l-2.3-5.8L4 11l5.7-2.2L12 3z" />
      </svg>
    ),
  },
  {
    index: "03",
    title: "Fast delivery",
    text: "Smooth ordering and quick shipping so your space is ready sooner.",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M13 2L4 14h6l-1 8 9-12h-6l1-8z" />
      </svg>
    ),
  },
];

export default function Home() {
  const [products, setProducts] = useState([]);
  const pageRef = useRef(null);
  const heroRef = useRef(null);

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
    if (url.startsWith("http") || url.startsWith("/")) return url;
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
    fetch("/api", { method: "GET" })
      .then((r) => r.json())
      .then((data) => setProducts(Array.isArray(data) ? data : []))
      .catch((e) => console.error("Error fetching products:", e));
  }, []);

  useEffect(() => {
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ defaults: { ease: "power3.out" } });
      tl.from(".hero-badge", { y: 18, duration: 0.6 })
        .from(".hero-title", { y: 44, duration: 0.9 }, "-=0.3")
        .from(".hero-sub", { y: 26, duration: 0.7 }, "-=0.55")
        .from(".hero-btns", { y: 22, duration: 0.6 }, "-=0.45")
        .from(".hero-stats", { y: 26, duration: 0.7 }, "-=0.4")
        .from(".scroll-cue", { duration: 0.6 }, "-=0.25");

      gsap.to(".homeHeroInner", {
        yPercent: -12,
        opacity: 0.4,
        ease: "none",
        scrollTrigger: {
          trigger: heroRef.current,
          start: "top top",
          end: "bottom top",
          scrub: true,
        },
      });
    }, heroRef);

    return () => ctx.revert();
  }, []);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.utils.toArray(".featureCard").forEach((card, i) => {
        gsap.from(card, {
          scrollTrigger: { trigger: card, start: "top 92%", once: true },
          y: 36,
          duration: 0.7,
          delay: i * 0.08,
          ease: "power3.out",
        });
      });

      ScrollTrigger.refresh();
    }, pageRef);

    return () => ctx.revert();
  }, []);

  useEffect(() => {
    if (products.length === 0) return;

    const ctx = gsap.context(() => {
      gsap.utils.toArray(".productCard").forEach((card, i) => {
        gsap.from(card, {
          scrollTrigger: { trigger: card, start: "top 92%", once: true },
          y: 40,
          duration: 0.8,
          delay: (i % 3) * 0.05,
          ease: "power3.out",
        });
      });

      ScrollTrigger.refresh();
    }, pageRef);

    return () => ctx.revert();
  }, [products]);

  return (
    <div ref={pageRef} className="homePage">
      <ThreeBackground />
      <div className="homeVeil" aria-hidden="true" />

      <div className="homeContent">
        <section ref={heroRef} className="homeHero">
          <div className="homeHeroInner">
            <span className="heroBadge hero-badge">
              <span className="heroBadgeDot" aria-hidden="true" />
              New season — Luma collection
            </span>

            <h1 className="heroTitle hero-title">
              Objects with{" "}
              <span className="heroTitleAccent">calm confidence.</span>
            </h1>

            <p className="heroSub hero-sub">
              A curated edit of modern living essentials — clean silhouettes,
              premium materials, and quiet details that let your space breathe.
            </p>

            <div className="heroActions hero-btns">
              <Link href="/Product" className="heroPrimary">
                Explore collection
                <span aria-hidden="true">→</span>
              </Link>
              <Link href="/About" className="heroSecondary">
                Our story
              </Link>
            </div>

            <div className="heroStats hero-stats">
              {heroStats.map((stat) => (
                <div key={stat.label} className="heroStat stat-item">
                  <strong>{stat.value}</strong>
                  <span>{stat.label}</span>
                </div>
              ))}
            </div>
          </div>

          <a href="#products" className="scrollCue scroll-cue" aria-label="Scroll to featured products">
            <span className="scrollCueLine" aria-hidden="true" />
            Scroll to explore
          </a>
        </section>

        <section className="homeFeatures">
          <div className="homeSectionHead">
            <div>
              <p className="homeEyebrow">Why Luma</p>
              <h2 className="homeSectionTitle">Considered from every angle</h2>
            </div>
          </div>

          <div className="featureGrid">
            {features.map((feature) => (
              <article key={feature.title} className="featureCard featureCardRich">
                <div className="featureTop">
                  <span className="featureIcon">{feature.icon}</span>
                  <span className="featureIndex">{feature.index}</span>
                </div>
                <h3>{feature.title}</h3>
                <p>{feature.text}</p>
              </article>
            ))}
          </div>
        </section>

        <section id="products" className="homeProducts">
          <div className="homeProductsInner">
            <div className="homeSectionHead">
              <div>
                <p className="homeEyebrow">Featured products</p>
                <h2 className="homeSectionTitle">
                  Thoughtful essentials for modern spaces
                </h2>
              </div>
              <button
                onClick={() => setShowCart((s) => !s)}
                aria-label="Toggle cart"
                title="View cart"
                className="cartFab"
              >
                <span aria-hidden="true">🛒</span>
                {cart.length > 0 && <span className="cartCount">{cart.length}</span>}
              </button>
            </div>

            <div className="productGrid">
              {products.map((product) => (
                <Link
                  href={`/products/${product._id}`}
                  key={product._id}
                  className="productCard"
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
                    <span className="productBadge">Featured</span>
                  </div>

                  <div className="productBody">
                    <h3 className="productTitle">{product.name}</h3>
                    <p className="productDescription">
                      {product.description ||
                        "Clean, timeless form with premium texture."}
                    </p>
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
              ))}
            </div>

            <div className="productViewAll">
              <Link href="/Product" className="viewAllBtn">
                View all products
                <span aria-hidden="true">→</span>
              </Link>
            </div>
          </div>
        </section>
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
    </div>
  );
}
