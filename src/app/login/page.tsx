"use client";

import Link from "next/link";
import { useState } from "react";
import { Logo } from "@/components/brand/logo";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/input";
import { loginAction } from "@/features/auth/actions";

export default function LoginPage() {
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  return (
    <div className="flex min-h-screen items-center justify-center bg-paper px-4">
      <div className="card w-full max-w-md p-8">
        <Logo />
        <h1 className="mt-6 text-2xl font-semibold text-navy">Masuk ke Lab</h1>
        <p className="mt-1 text-sm text-muted">Gunakan akun institusi atau kredensial demo.</p>
        <form
          className="mt-6 space-y-4"
          action={async (formData) => {
            setPending(true);
            setError(null);
            const result = await loginAction(formData);
            if (result?.error) setError(result.error);
            setPending(false);
          }}
        >
          <div>
            <Label>Email</Label>
            <Input name="email" type="email" required defaultValue="lecturer@fisipollab.id" />
          </div>
          <div>
            <Label>Kata sandi</Label>
            <Input name="password" type="password" required defaultValue="FisipolDemo2026!" />
          </div>
          {error && <p className="text-sm text-danger">{error}</p>}
          <Button type="submit" className="w-full" disabled={pending}>
            {pending ? "Memeriksa..." : "Masuk"}
          </Button>
        </form>
        <p className="mt-4 text-xs text-muted">
          Demo: admin@ / lecturer@ / student@fisipollab.id · sandi dari DEMO_PASSWORD
        </p>
        <p className="mt-3 text-sm">
          Belum punya akun? <Link className="text-accent" href="/register">Daftar</Link>
        </p>
      </div>
    </div>
  );
}
