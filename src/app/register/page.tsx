"use client";

import Link from "next/link";
import { useState } from "react";
import { Logo } from "@/components/brand/logo";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/input";
import { registerAction } from "@/features/auth/actions";

export default function RegisterPage() {
  const [error, setError] = useState<string | null>(null);

  return (
    <div className="flex min-h-screen items-center justify-center bg-paper px-4">
      <div className="card w-full max-w-md p-8">
        <Logo />
        <h1 className="mt-6 text-2xl font-semibold text-navy">Buat akun</h1>
        <form
          className="mt-6 space-y-4"
          action={async (formData) => {
            const result = await registerAction(formData);
            if (result?.error) setError(result.error);
          }}
        >
          <div>
            <Label>Nama</Label>
            <Input name="name" required />
          </div>
          <div>
            <Label>Email</Label>
            <Input name="email" type="email" required />
          </div>
          <div>
            <Label>Kata sandi</Label>
            <Input name="password" type="password" required minLength={8} />
          </div>
          {error && <p className="text-sm text-danger">{error}</p>}
          <Button type="submit" className="w-full">Daftar</Button>
        </form>
        <p className="mt-4 text-sm">
          Sudah punya akun? <Link className="text-accent" href="/login">Masuk</Link>
        </p>
      </div>
    </div>
  );
}
