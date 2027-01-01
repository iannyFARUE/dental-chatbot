import type { Metadata } from "next";
import { Logo } from "@/components/common/Logo";
import { APP_NAME } from "@/lib/constants";

export const metadata: Metadata = {
  title: { template: `%s · ${APP_NAME}`, default: APP_NAME },
};

export default function AuthLayout({ children }: LayoutProps<"/auth">) {
  return (
    <main className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center gap-6 p-4 py-12">
      <Logo className="justify-center" />
      {children}
    </main>
  );
}
