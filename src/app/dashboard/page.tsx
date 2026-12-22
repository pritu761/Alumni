"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth-context";

export default function DashboardRedirectPage() {
  const { user, isLoading, isAuthenticated } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (isLoading) return;
    if (!isAuthenticated || !user) {
      router.replace("/auth/login?redirect=/dashboard");
      return;
    }
    if (user.role === "ADMIN") {
      router.replace("/admin");
    } else if (user.accountType === "STUDENT") {
      router.replace("/dashboard/students");
    } else if (user.accountType === "RECRUITER") {
      router.replace("/dashboard/recruiter");
    } else {
      router.replace("/dashboard/alumni");
    }
  }, [user, isLoading, isAuthenticated, router]);

  return (
    <div className="flex min-h-[60vh] items-center justify-center">
      <div className="h-6 w-6 animate-spin rounded-full border-2 border-primary border-t-transparent" />
    </div>
  );
}
