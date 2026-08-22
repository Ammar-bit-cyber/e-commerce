"use client";
import { SessionProvider } from "next-auth/react";
import Navbar from "./Navbar";

export default function NavbarWithAuth({ children }) {
  return (
    <SessionProvider>
      <Navbar />
      {children}
    </SessionProvider>
  );
}
