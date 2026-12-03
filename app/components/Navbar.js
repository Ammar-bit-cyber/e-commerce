"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSession } from "next-auth/react";
import SignOutButton from "./SignOutButton";
import { ADMIN_EMAIL } from "@/lib/admin";

export default function Navbar() {
  const { data: session, status } = useSession();
  const pathname = usePathname();

  const links = [
    { href: "/", label: "Home" },
    { href: "/Product", label: "Products" },
    { href: "/About", label: "About" },
  ];

  if (session?.user?.email === ADMIN_EMAIL) {
    links.push({ href: "/admin", label: "Admin" });
  }

  const isActive = (href) => {
    const path = (pathname || "/").toLowerCase();
    return href === "/" ? path === "/" : path.startsWith(href.toLowerCase());
  };

  return (
    <header className="siteHeader">
      <div className="navInner">
        <Link href="/" className="navBrand">
          LUMA
        </Link>

        <nav className="navLinks" aria-label="Main navigation">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={`navLink ${isActive(link.href) ? "navLinkActive" : ""}`}
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="navAuth">
          {status === "loading" && (
            <span className="navLoading">Loading...</span>
          )}

          {status === "authenticated" && session?.user && (
            <>
              <span className="navUser">
                {session.user.name || session.user.email}
              </span>
              {session.user.image && (
                <img
                  src={session.user.image}
                  alt={session.user.name || "User"}
                  className="navAvatar"
                />
              )}
              <SignOutButton />
            </>
          )}

          {status === "unauthenticated" && (
            <Link href="/signin" className="navSignIn">
              Sign In
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
