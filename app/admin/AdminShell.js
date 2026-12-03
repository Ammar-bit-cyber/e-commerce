"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSession } from "next-auth/react";

const link = (active) =>
  active ? "admNavItem admNavItemActive" : "admNavItem";

export default function AdminShell({ title, eyebrow, description, pendingCount, children }) {
  const pathname = usePathname();
  const { data: session } = useSession();

  return (
    <div className="admShell">
      <aside className="admRail">
        <Link href="/" className="admBrand" aria-label="Luma store">
          <span className="admBrandMark" aria-hidden="true">L</span>
          <span className="admBrandText">
            LUMA
            <em>Console</em>
          </span>
        </Link>

        <nav className="admNav" aria-label="Admin sections">
          <p className="admNavLabel">Operations</p>

          <Link href="/admin" className={link(pathname === "/admin")}>
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M21 8.5 12 3 3 8.5v7L12 21l9-5.5v-7Z" />
              <path d="M3 8.5 12 14l9-5.5" />
              <path d="M12 14v7" />
            </svg>
            Products
          </Link>

          <Link
            href="/admin/deliveries"
            className={link(pathname === "/admin/deliveries")}
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M1 4h13v12H1z" />
              <path d="M14 8h4l3 3v5h-7" />
              <circle cx="6" cy="18.5" r="1.8" />
              <circle cx="17.5" cy="18.5" r="1.8" />
            </svg>
            To Be Delivered
            {pendingCount > 0 && (
              <span className="admNavBadge">{pendingCount}</span>
            )}
          </Link>
        </nav>

        <div className="admRailFoot">
          <p className="admUser" title={session?.user?.email || ""}>
            <span className="admUserDot" aria-hidden="true" />
            {session?.user?.email || "Admin"}
          </p>
          <Link href="/" className="admStoreLink">
            <span aria-hidden="true">←</span> Back to store
          </Link>
        </div>
      </aside>

      <div className="admMain">
        <header className="admHeader">
          <p className="admEyebrow">{eyebrow}</p>
          <h1 className="admTitle">{title}</h1>
          {description && <p className="admDescription">{description}</p>}
        </header>

        {children}
      </div>
    </div>
  );
}
