import { cacheLife } from "next/cache";
import Link from "next/link";
import { Logo } from "@/components/common/Logo";
import { APP_NAME } from "@/lib/constants";

const LINK_CLASS =
  "rounded-sm outline-none focus-visible:ring-3 focus-visible:ring-ring/50 py-1 hover:text-foreground";

// Cached, because Cache Components doesn't allow reading the time while prerendering.
async function CurrentYear() {
  "use cache";
  cacheLife("days");

  return new Date().getFullYear();
}

export function LandingFooter() {
  return (
    <footer className="bg-background">
      <div className="mx-auto flex w-full max-w-6xl flex-col items-center justify-between gap-4 px-4 py-8 text-sm text-slate-600 sm:flex-row sm:px-6">
        <Logo className="text-foreground" />
        <p>
          © <CurrentYear /> {APP_NAME}
        </p>
        <nav aria-label="Account" className="flex gap-6">
          <Link href="/auth/login" className={LINK_CLASS}>
            Log in
          </Link>
          <Link href="/auth/signup" className={LINK_CLASS}>
            Create free account
          </Link>
        </nav>
      </div>
    </footer>
  );
}
