import Link from "next/link";
import { Logo } from "@/components/common/Logo";
import { CreateAccountButton } from "@/components/landing/CreateAccountButton";
import { Button } from "@/components/ui/button";

const SECTION_LINKS = [
  { href: "#how-it-works", label: "How it works" },
  { href: "#safety", label: "Safety" },
  { href: "#faq", label: "FAQ" },
];

export function LandingHeader() {
  return (
    <header className="sticky top-0 z-40 border-b bg-background">
      <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between gap-2 px-4 sm:px-6">
        <Link href="/" className="rounded-lg outline-none focus-visible:ring-3 focus-visible:ring-ring/50">
          {/* On the narrowest phones only the mark fits beside both buttons. */}
          <Logo nameClassName="max-[24rem]:sr-only" />
        </Link>
        <nav aria-label="Page sections" className="hidden items-center gap-1 md:flex">
          {SECTION_LINKS.map(({ href, label }) => (
            <Button key={href} asChild variant="ghost" size="lg" className="text-slate-600">
              <a href={href}>{label}</a>
            </Button>
          ))}
        </nav>
        <div className="flex items-center gap-1 sm:gap-2">
          <Button asChild variant="ghost" size="lg">
            <Link href="/auth/login">Log in</Link>
          </Button>
          <CreateAccountButton className="h-9 px-3 text-sm" />
        </div>
      </div>
    </header>
  );
}
