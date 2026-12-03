"use client";

import { useEffect, useState } from "react";

function readStoredCart() {
  try {
    const stored = localStorage.getItem("cart");
    const parsed = stored ? JSON.parse(stored) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function useCart() {
  const [cart, setCart] = useState([]);
  const [showCart, setShowCart] = useState(false);
  const [placingOrder, setPlacingOrder] = useState(false);

  useEffect(() => {
    setCart(readStoredCart());
  }, []);

  const persist = (nextCart) => {
    localStorage.setItem("cart", JSON.stringify(nextCart));
    return nextCart;
  };

  const addToCart = (product) => {
    setCart((prevCart) => persist([...prevCart, product]));
  };

  const removeFromCart = (index) => {
    setCart((prevCart) =>
      persist(prevCart.filter((_, itemIndex) => itemIndex !== index))
    );
  };

  const clearCart = () => {
    setCart([]);
    localStorage.removeItem("cart");
  };

  const placeOrder = async () => {
    if (placingOrder || cart.length === 0) {
      return { ok: false };
    }

    setPlacingOrder(true);

    try {
      const response = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items: cart.map((item) => ({
            productId: item._id,
            quantity: 1,
          })),
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to place order");
      }

      clearCart();
      setShowCart(false);
      return { ok: true };
    } catch (error) {
      console.error("Error placing order:", error);
      return { ok: false };
    } finally {
      setPlacingOrder(false);
    }
  };

  return {
    cart,
    showCart,
    setShowCart,
    placingOrder,
    addToCart,
    removeFromCart,
    clearCart,
    placeOrder,
  };
}
