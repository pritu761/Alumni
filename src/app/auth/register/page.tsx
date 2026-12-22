"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { GraduationCap, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useAuth } from "@/lib/auth-context";

export default function RegisterPage() {
  const router = useRouter();
  const { register } = useAuth();
  const [submitting, setSubmitting] = useState(false);

  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    accountType: "ALUMNI" as "ALUMNI" | "STUDENT" | "RECRUITER",
    graduationYear: "",
    department: "",
    currentJobTitle: "",
    currentCompany: "",
    isMentor: false,
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    const result = await register({
      name: form.name,
      email: form.email,
      password: form.password,
      accountType: form.accountType,
      graduationYear: form.graduationYear ? Number.parseInt(form.graduationYear, 10) : null,
      department: form.department || undefined,
      currentJobTitle: form.currentJobTitle || undefined,
      currentCompany: form.currentCompany || undefined,
      isMentor: form.isMentor,
    });
    setSubmitting(false);

    if (!result.ok) {
      toast.error(result.error || "Unable to create account");
      return;
    }

    toast.success("Welcome to the Alumni Network");
    router.push("/dashboard");
  };

  return (
    <div className="grid min-h-screen grid-cols-1 lg:grid-cols-12">
      <div className="relative hidden overflow-hidden bg-primary lg:col-span-5 lg:block">
        <Image
          src="/images/auth-library.jpg"
          alt="University reading room at dusk"
          fill
          priority
          sizes="42vw"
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
          <div className="max-w-sm">
            <h2 className="font-serif text-3xl font-medium leading-snug">
              Join thousands of graduates building together.
            </h2>
            <p className="mt-3 text-sm text-white/70">
              Create your profile once to RSVP for reunions, apply to alumni-shared roles, and connect with mentors.
            </p>
          </div>
        </div>
      </div>

      <div className="flex flex-col justify-center bg-background px-6 py-12 sm:px-12 lg:col-span-7">
        <div className="mx-auto w-full max-w-lg">
          <Link href="/" className="mb-8 inline-flex items-center gap-2 lg:hidden">
            <span className="flex h-8 w-8 items-center justify-center rounded-md bg-primary text-primary-foreground">
              <GraduationCap className="h-4 w-4" />
            </span>
            <span className="font-serif text-lg font-medium text-foreground">Alumni Network</span>
          </Link>

          <h1 className="font-serif text-3xl font-medium tracking-tight text-foreground">
            Create your account
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Tell us a bit about your class year and current path.
          </p>

          <form onSubmit={handleSubmit} className="mt-8 space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-1.5 sm:col-span-2">
                <Label htmlFor="name">Full name</Label>
                <Input
                  id="name"
                  required
                  placeholder="Jordan Ellis"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="email">Email address</Label>
                <Input
                  id="email"
                  type="email"
                  required
                  placeholder="you@example.com"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="password">Password (min 8 chars)</Label>
                <Input
                  id="password"
                  type="password"
                  minLength={8}
                  required
                  placeholder="••••••••"
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="accountType">I am joining as</Label>
                <Select
                  value={form.accountType}
                  onValueChange={(value) =>
                    setForm({ ...form, accountType: value as "ALUMNI" | "STUDENT" | "RECRUITER" })
                  }
                >
                  <SelectTrigger id="accountType">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="ALUMNI">Alumni</SelectItem>
                    <SelectItem value="STUDENT">Current Student</SelectItem>
                    <SelectItem value="RECRUITER">Recruiter / Partner</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="graduationYear">Graduation year</Label>
                <Input
                  id="graduationYear"
                  type="number"
                  min={1950}
                  max={2035}
                  placeholder="2020"
                  value={form.graduationYear}
                  onChange={(e) => setForm({ ...form, graduationYear: e.target.value })}
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="department">Department / Major</Label>
                <Input
                  id="department"
                  placeholder="Computer Science"
                  value={form.department}
                  onChange={(e) => setForm({ ...form, department: e.target.value })}
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="currentCompany">Company (optional)</Label>
                <Input
                  id="currentCompany"
                  placeholder="Acme Corp"
                  value={form.currentCompany}
                  onChange={(e) => setForm({ ...form, currentCompany: e.target.value })}
                />
              </div>

              <div className="space-y-1.5 sm:col-span-2">
                <Label htmlFor="currentJobTitle">Current title (optional)</Label>
                <Input
                  id="currentJobTitle"
                  placeholder="Software Engineer"
                  value={form.currentJobTitle}
                  onChange={(e) => setForm({ ...form, currentJobTitle: e.target.value })}
                />
              </div>
            </div>

            {form.accountType === "ALUMNI" && (
              <div className="flex items-center gap-2.5 pt-1">
                <Checkbox
                  id="isMentor"
                  checked={form.isMentor}
                  onCheckedChange={(c) => setForm({ ...form, isMentor: c === true })}
                />
                <Label htmlFor="isMentor" className="cursor-pointer text-sm">
                  I am open to mentoring students and early-career graduates
                </Label>
              </div>
            )}

            <Button type="submit" disabled={submitting} className="mt-2 w-full gap-2">
              {submitting ? "Creating account..." : "Create account"}
              {!submitting && <ArrowRight className="h-4 w-4" />}
            </Button>
          </form>

          <p className="mt-6 text-center text-sm text-muted-foreground">
            Already have an account?{" "}
            <Link href="/auth/login" className="font-medium text-foreground underline underline-offset-4">
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
