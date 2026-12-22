"use client";

import { useState, Suspense } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter, useSearchParams } from "next/navigation";
import { toast } from "sonner";
import { GraduationCap, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAuth } from "@/lib/auth-context";

function LoginFormInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { login } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    const result = await login(email, password);
    setSubmitting(false);

    if (!result.ok) {
      toast.error(result.error || "Invalid email or password");
      return;
    }

    toast.success(`Welcome back, ${result.user?.name.split(" ")[0] || ""}`);
    const redirect = searchParams.get("redirect");
    if (redirect && redirect.startsWith("/")) {
      router.push(redirect);
    } else if (result.user?.role === "ADMIN") {
      router.push("/admin");
    } else {
      router.push("/dashboard");
    }
  };

  return (
    <div className="grid min-h-screen grid-cols-1 lg:grid-cols-12">
      {/* Editorial Photo Panel */}
      <div className="relative hidden overflow-hidden bg-primary lg:col-span-6 lg:block">
        <Image
          src="/images/auth-library.jpg"
          alt="University reading room at dusk"
          fill
          priority
          sizes="50vw"
          className="object-cover"
        />
        <div
          aria-hidden
          className="absolute inset-0 bg-gradient-to-t from-[#11192b]/90 via-[#162138]/40 to-[#162138]/30"
        />
        <div className="relative flex h-full flex-col justify-between p-12 text-white">
          <Link href="/" className="inline-flex w-fit items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/15 backdrop-blur-sm">
              <GraduationCap className="h-5 w-5" />
            </span>
            <span className="font-serif text-xl font-medium">Alumni Network</span>
          </Link>
          <div className="max-w-md">
            <p className="font-serif text-3xl font-medium leading-snug">
              “A university is never just a place you leave—it’s a community you carry forward.”
            </p>
            <p className="mt-4 text-sm text-white/70">
              Connect with graduates, mentor students, and stay close to campus life.
            </p>
          </div>
        </div>
      </div>

      {/* Form Panel */}
      <div className="flex flex-col justify-center bg-background px-6 py-12 sm:px-12 lg:col-span-6">
        <div className="mx-auto w-full max-w-sm">
          <Link href="/" className="mb-8 inline-flex items-center gap-2 lg:hidden">
            <span className="flex h-8 w-8 items-center justify-center rounded-md bg-primary text-primary-foreground">
              <GraduationCap className="h-4 w-4" />
            </span>
            <span className="font-serif text-lg font-medium text-foreground">Alumni Network</span>
          </Link>

          <h1 className="font-serif text-3xl font-medium tracking-tight text-foreground">
            Sign in
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Access your directory profile, RSVPs, mentorship conversations, and saved roles.
          </p>

          <form onSubmit={handleSubmit} className="mt-8 space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="email">Email address</Label>
              <Input
                id="email"
                type="email"
                autoComplete="email"
                required
                placeholder="you@university.edu"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                type="password"
                autoComplete="current-password"
                required
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>

            <Button type="submit" disabled={submitting} className="mt-2 w-full gap-2">
              {submitting ? "Signing in..." : "Sign in"}
              {!submitting && <ArrowRight className="h-4 w-4" />}
            </Button>
          </form>

          <div className="mt-6 rounded-lg border border-border bg-surface/60 p-3.5 text-xs text-muted-foreground">
            <p className="font-medium text-foreground">Demo accounts (password: Alumni2026!)</p>
            <p className="mt-1">Admin: admin@alumninetwork.edu</p>
            <p>Alumni: sarah.chen@alumninetwork.edu · Student: maya.lin@alumninetwork.edu</p>
          </div>

          <p className="mt-6 text-center text-sm text-muted-foreground">
            New to the network?{" "}
            <Link href="/auth/register" className="font-medium text-foreground underline underline-offset-4">
              Create an account
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-background" />}>
      <LoginFormInner />
    </Suspense>
  );
}
