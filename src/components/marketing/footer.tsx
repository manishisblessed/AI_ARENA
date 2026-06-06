import Link from "next/link";
import { Zap } from "lucide-react";

export function MarketingFooter() {
  return (
    <footer className="relative z-10 border-t border-zinc-800/80 px-4 py-10 sm:px-6 sm:py-12">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-6 sm:flex-row sm:gap-8">
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-indigo-500 to-violet-600">
            <Zap className="h-4 w-4 text-white" />
          </div>
          <span className="font-semibold text-zinc-300">AI Arena</span>
        </div>
        <nav className="flex flex-wrap items-center justify-center gap-x-5 gap-y-3 text-sm text-zinc-500 sm:gap-6">
          <a href="#features" className="hover:text-zinc-300">
            Features
          </a>
          <a href="#pricing" className="hover:text-zinc-300">
            Pricing
          </a>
          <a href="#faq" className="hover:text-zinc-300">
            FAQ
          </a>
          <Link href="/login" className="hover:text-zinc-300">
            Sign in
          </Link>
          <Link href="/register" className="hover:text-zinc-300">
            Register
          </Link>
        </nav>
        <p className="text-xs text-zinc-600">
          © {new Date().getFullYear()} AI Arena. All rights reserved.
        </p>
      </div>
    </footer>
  );
}
