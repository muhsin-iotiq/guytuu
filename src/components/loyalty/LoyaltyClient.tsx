"use client";

import dynamic from "next/dynamic";

// The card lives in this browser's localStorage, so it is only rendered on
// the client; the server has nothing to render for it.
export const LoyaltyClient = dynamic(
  () => import("./LoyaltyCard").then((mod) => mod.LoyaltyCard),
  {
    ssr: false,
    loading: () => <div className="loyalty loyalty--loading" aria-busy="true" />,
  },
);
