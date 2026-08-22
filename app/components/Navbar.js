"use client";
import Link from "next/link";
import { useSession } from "next-auth/react";
import SignOutButton from "./SignOutButton";

export default function Navbar() {
  const { data: session, status } = useSession();

  return (
    <header className="sticky top-0 z-50 border-b border-slate-200/80 bg-white/90 backdrop-blur">
      <div className="flex max-w-7xl items-center justify-centre py-4 lg:px-8 relative px-0">
        <Link
          href="/"
          className="absolute left-0 text-lg font-semibold uppercase tracking-[0.25em] text-slate-900 pl-6"
        >
          LUMA
        </Link>

        <nav className="hidden items-center gap-8 md:flex ml-120">
            
              <Link href="/"
                className="text-sm font-bold text-slate-600 hover:text-slate-900">
                Home
              </Link>
              <Link href="/About"
                className="text-sm font-bold text-slate-600 hover:text-slate-900">
                About
              </Link>
              <Link href="/Product"
                className="text-sm font-bold text-slate-600 hover:text-slate-900">
                Products
              </Link>
            
        </nav>

        <div className="ml-auto flex items-center gap-4">
          {status === "loading" && (
            <span className="text-sm text-slate-500">Loading...</span>
          )}
          {status === "authenticated" && session?.user && (
            <div className="flex items-center gap-3">
              <span className="hidden text-sm font-medium text-slate-700 sm:inline">
                {session.user.name || session.user.email}
              </span>
              {session.user.image && (
                <img
                  src={session.user.image}
                  alt={session.user.name || "User"}
                  className="h-8 w-8 rounded-full border border-slate-200 object-cover"
                />
              )}
              <SignOutButton />
            </div>
          )}
          {status === "unauthenticated" && (
            <Link
              href="/signin"
              className="rounded-full border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:border-slate-400 hover:text-slate-900"
            >
              Sign In
            </Link>
          )}
        </div>
            
        </div>
      </header>
  );
}
