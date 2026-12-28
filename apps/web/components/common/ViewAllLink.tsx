import Link from "next/link";

interface ViewAllLinkProps {
  href: string;
  label: string; // what "all" refers to, for screen readers
}

export function ViewAllLink({ href, label }: ViewAllLinkProps) {
  return (
    <Link
      href={href}
      aria-label={`View all ${label}`}
      className="flex h-10 shrink-0 items-center rounded-sm text-sm font-medium text-primary outline-none hover:underline focus-visible:ring-3 focus-visible:ring-ring/50"
    >
      View all
    </Link>
  );
}
