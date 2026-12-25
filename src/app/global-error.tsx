"use client";

import { Nunito } from "next/font/google";
import Link from "next/link";
import "./globals.css";

const nunito = Nunito({ variable: "--font-nunito", subsets: ["latin"], weight: ["400", "700", "800"] });

export default function GlobalError({ retry }: { error: unknown; retry: () => void }) {
  return (
    <html lang="en" className={nunito.variable}>
      <body className="flex min-h-screen items-center justify-center bg-background p-6 font-sans text-foreground">
        <title>Something went wrong | CareSync</title>
        <div className="w-full max-w-md space-y-5 rounded-2xl border border-border bg-card p-8 text-center shadow-sm">
          <p className="text-sm font-bold text-primary">CareSync</p>
          <h1 className="text-3xl font-extrabold">Something went wrong</h1>
          <p className="text-muted-foreground">
            The site could not load. Please try again in a moment.
          </p>
          <div className="flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={() => retry()}
              className="h-11 rounded-2xl bg-primary px-6 text-sm font-bold text-primary-foreground"
            >
              Try again
            </button>
            <Link
              href="/"
              className="flex h-11 items-center rounded-2xl border border-border px-6 text-sm font-bold"
            >
              Go to home page
            </Link>
          </div>
        </div>
      </body>
    </html>
  );
}
