import type { Metadata } from "next";
import { LoginForm } from "./login-form";
import { Logo } from "@/components/site/logo";

export const metadata: Metadata = { title: "Owner login", robots: { index: false, follow: false } };

export default function LoginPage() {
  return (
    <main className="flex min-h-dvh items-center justify-center bg-navy px-4">
      <div className="w-full max-w-sm rounded-xl bg-white p-8 shadow-xl">
        <div className="mb-6 flex justify-center">
          <Logo />
        </div>
        <h1 className="mb-1 text-center text-xl font-bold">Owner login</h1>
        <p className="mb-6 text-center text-sm text-muted-foreground">Manage engines, brands and enquiries.</p>
        <LoginForm />
      </div>
    </main>
  );
}
