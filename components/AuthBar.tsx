"use client";

import { SignedIn, UserButton } from "@clerk/nextjs";

export default function AuthBar() {
  return (
    <div className="fixed right-4 top-4 z-[100] rounded-full border border-white/10 bg-slate-950/80 p-2 shadow-lg backdrop-blur">
      <SignedIn>
        <UserButton />
      </SignedIn>
    </div>
  );
}
