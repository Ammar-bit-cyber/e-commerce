"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ADMIN_EMAIL } from "@/lib/admin";
import AdminShell from "../AdminShell";

gsap.registerPlugin(ScrollTrigger);

const getImageSrc = (url) => {
  if (!url) return null;
  if (url.startsWith("http") || url.startsWith("/")) return url;
  return `/${url}`;
};

const money = (value) =>
  `$${Number(value || 0).toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;

export default function DeliveriesPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const pageRef = useRef(null);

  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [deliveringId, setDeliveringId] = useState(null);
  const [search, setSearch] = useState("");

  const isAdmin =
    status === "authenticated" && session?.user?.email === ADMIN_EMAIL;

  useEffect(() => {
    if (status === "unauthenticated") {
      router.replace("/signin");
      return;
    }

    if (status === "authenticated" && session?.user?.email !== ADMIN_EMAIL) {
      router.replace("/");
    }
  }, [status, session, router]);

  const loadOrders = useCallback(async () => {
    setLoading(true);

    try {
      const res = await fetch("/api/orders", { method: "GET" });

      if (!res.ok) {
        throw new Error("Failed to load orders");
      }

      const data = await res.json();
      setOrders(Array.isArray(data) ? data : []);
      setError("");
    } catch (err) {
      console.error("Error loading orders:", err);
      setError("Could not load deliveries. Please refresh and try again.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (isAdmin) {
      loadOrders();
    }
  }, [isAdmin, loadOrders]);

  const pendingOrders = orders.filter((order) => order.status === "pending");

  useEffect(() => {
    if (!isAdmin || pendingOrders.length === 0) return;

    const ctx = gsap.context(() => {
      gsap.utils.toArray(".admOrder").forEach((card, i) => {
        gsap.from(card, {
          scrollTrigger: { trigger: card, start: "top 96%", once: true },
          y: 18,
          duration: 0.55,
          delay: (i % 3) * 0.05,
          ease: "power2.out",
        });
      });
    }, pageRef);

    return () => ctx.revert();
  }, [isAdmin, pendingOrders.length]);

  const markDelivered = async (orderId) => {
    setDeliveringId(orderId);

    try {
      const res = await fetch("/api/orders", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: orderId, status: "delivered" }),
      });

      if (!res.ok) {
        throw new Error("Failed to update order");
      }

      setOrders((prev) => prev.filter((order) => order._id !== orderId));
    } catch (err) {
      console.error("Error updating order:", err);
      alert("Could not update the order. Please try again.");
    } finally {
      setDeliveringId(null);
    }
  };

  if (status === "loading") {
    return (
      <main className="adminPage">
        <div className="admBoot">Loading console…</div>
      </main>
    );
  }

  if (!isAdmin) {
    return null;
  }

  const units = pendingOrders.reduce(
    (sum, order) =>
      sum +
      (order.items || []).reduce(
        (count, item) => count + Number(item.quantity || 0),
        0
      ),
    0
  );

  const pendingValue = pendingOrders.reduce(
    (sum, order) => sum + Number(order.total || 0),
    0
  );

  const query = search.trim().toLowerCase();
  const filtered = pendingOrders.filter((order) => {
    if (!query) return true;
    const shortId = order._id ? order._id.slice(-6).toLowerCase() : "";
    return (
      shortId.includes(query) ||
      (order.customerName || "").toLowerCase().includes(query) ||
      (order.customerEmail || "").toLowerCase().includes(query)
    );
  });

  return (
    <main ref={pageRef} className="adminPage">
      <AdminShell
        eyebrow="Fulfilment board"
        title="To Be Delivered"
        description="Every order placed from the storefront lands here. Mark it delivered once it reaches the customer."
        pendingCount={pendingOrders.length}
      >
        <section className="admStats" aria-label="Fulfilment summary">
          <div className="admStat">
            <span className="admStatLabel">Pending orders</span>
            <strong>{pendingOrders.length}</strong>
            <em>waiting to ship</em>
          </div>
          <div className="admStat">
            <span className="admStatLabel">Units</span>
            <strong>{units}</strong>
            <em>items to pack</em>
          </div>
          <div className="admStat">
            <span className="admStatLabel">Pending value</span>
            <strong>{money(pendingValue)}</strong>
            <em>not yet delivered</em>
          </div>
        </section>

        <section className="admPanel admOrdersPanel" aria-label="Pending orders">
          <div className="admListHead">
            <h2>
              Queue <span>{filtered.length}</span>
            </h2>
            <div className="admListTools">
              <input
                type="search"
                className="admSearch"
                placeholder="Order # or customer…"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                aria-label="Search orders"
              />
              <button
                type="button"
                className="admGhostBtn"
                onClick={loadOrders}
                disabled={loading}
              >
                {loading ? "Refreshing…" : "Refresh"}
              </button>
            </div>
          </div>

          {error && <p className="admNotice admNotice-error">{error}</p>}

          {loading && pendingOrders.length === 0 ? (
            <p className="admEmpty">Loading deliveries…</p>
          ) : pendingOrders.length === 0 ? (
            <div className="admEmpty admEmptyLarge">
              <span className="admEmptyMark" aria-hidden="true">
                ✓
              </span>
              <strong>All caught up.</strong>
              <span>
                New orders placed from the cart will appear here automatically.
              </span>
            </div>
          ) : filtered.length === 0 ? (
            <p className="admEmpty">No orders match “{search.trim()}”.</p>
          ) : (
            <div className="admOrderList">
              {filtered.map((order) => (
                <article key={order._id} className="admOrder">
                  <header className="admOrderHead">
                    <div className="admOrderId">
                      <span className="admOrderNumber">
                        #{order._id.slice(-6).toUpperCase()}
                      </span>
                      <span className="admOrderMeta">
                        {order.customerName || "Guest"}
                        {order.customerEmail ? ` · ${order.customerEmail}` : ""}
                      </span>
                    </div>
                    <div className="admOrderStatus">
                      <span className="admOrderDate">
                        {new Date(order.createdAt).toLocaleString()}
                      </span>
                      <span className="admPill">Pending</span>
                    </div>
                  </header>

                  <ul className="admOrderItems">
                    {order.items.map((item, index) => (
                      <li key={`${item.productId}-${index}`} className="admOrderItem">
                        <span className="admItemThumb">
                          {item.imageurl ? (
                            <img
                              src={getImageSrc(item.imageurl)}
                              alt=""
                            />
                          ) : (
                            <span aria-hidden="true">▦</span>
                          )}
                        </span>
                        <span className="admItemName">
                          {item.name || "Product"}
                        </span>
                        <span className="admItemQty">× {item.quantity}</span>
                        <span className="admItemPrice">
                          {money(Number(item.price || 0) * item.quantity)}
                        </span>
                      </li>
                    ))}
                  </ul>

                  <footer className="admOrderFoot">
                    <span className="admOrderTotal">
                      Total <strong>{money(order.total)}</strong>
                    </span>
                    <button
                      type="button"
                      className="admPrimaryBtn"
                      onClick={() => markDelivered(order._id)}
                      disabled={deliveringId === order._id}
                    >
                      {deliveringId === order._id
                        ? "Updating…"
                        : "Mark as delivered"}
                    </button>
                  </footer>
                </article>
              ))}
            </div>
          )}
        </section>
      </AdminShell>
    </main>
  );
}
