"use client";

import { useState, useEffect, Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import useSWR from "swr";
import { toast } from "sonner";
import { ArrowLeft, HeartHandshake } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { PageHeader } from "@/components/PageHeader";
import { RouteGuard } from "@/components/RouteGuard";
import { useAuth } from "@/lib/auth-context";
import { apiFetcher } from "@/lib/fetcher";
import { formatCurrency } from "@/lib/format";

interface CampaignOption {
  id: number;
  title: string;
  goalAmount: number;
  raisedAmount: number;
}

const PRESET_AMOUNTS = [25, 50, 100, 250, 500, 1000];

function DonateFormInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user } = useAuth();
  const { data } = useSWR<{ campaigns: CampaignOption[] }>("/api/campaigns", apiFetcher);

  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({
    campaignId: "",
    amount: "100",
    donorName: "",
    donorEmail: "",
    message: "",
    isAnonymous: false,
  });

  useEffect(() => {
    const campaignId = searchParams.get("campaignId");
    const amount = searchParams.get("amount");
    setForm((prev) => ({
      ...prev,
      campaignId: campaignId || prev.campaignId,
      amount: amount || prev.amount,
      donorName: prev.donorName || user?.name || "",
      donorEmail: prev.donorEmail || user?.email || "",
    }));
  }, [searchParams, user]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const numericAmount = Number.parseFloat(form.amount);
    if (Number.isNaN(numericAmount) || numericAmount <= 0) {
      toast.error("Please enter a valid donation amount");
      return;
    }

    setSubmitting(true);
    try {
      const response = await fetch("/api/donations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          campaignId: form.campaignId && form.campaignId !== "general" ? Number.parseInt(form.campaignId, 10) : null,
          amount: numericAmount,
          currency: "USD",
          donorName: form.donorName,
          donorEmail: form.donorEmail,
          message: form.message,
          isAnonymous: form.isAnonymous,
        }),
      });
      const result = await response.json();
      if (!response.ok) {
        toast.error(result.error || "Unable to complete gift");
        return;
      }
      toast.success(`Thank you for your gift of ${formatCurrency(numericAmount)}`);
      router.push("/donations");
    } catch {
      toast.error("Unable to reach server");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <PageHeader
        eyebrow="Giving"
        title="Make a gift"
        description="Choose a campus fund and submit your contribution securely in USD."
        action={
          <Button variant="outline" asChild className="gap-2">
            <Link href="/donations">
              <ArrowLeft className="h-4 w-4" /> Back to campaigns
            </Link>
          </Button>
        }
      />

      <div className="mx-auto max-w-2xl px-4 py-10 sm:px-6 lg:px-8">
        <Card>
          <CardHeader>
            <CardTitle className="font-serif text-xl font-medium">Contribution details</CardTitle>
            <CardDescription>Gifts update campaign progress immediately.</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="space-y-1.5">
                <Label htmlFor="campaignId">Designation</Label>
                <Select
                  value={form.campaignId || "general"}
                  onValueChange={(v) => setForm({ ...form, campaignId: v })}
                >
                  <SelectTrigger id="campaignId">
                    <SelectValue placeholder="Choose a fund" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="general">General Alumni Support Fund</SelectItem>
                    {data?.campaigns.map((c) => (
                      <SelectItem key={c.id} value={String(c.id)}>
                        {c.title}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>Select amount (USD)</Label>
                <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
                  {PRESET_AMOUNTS.map((amt) => (
                    <Button
                      key={amt}
                      type="button"
                      size="sm"
                      variant={Number(form.amount) === amt ? "default" : "outline"}
                      onClick={() => setForm({ ...form, amount: String(amt) })}
                      className="tabular-nums"
                    >
                      ${amt}
                    </Button>
                  ))}
                </div>
                <Input
                  id="amount"
                  type="number"
                  min={1}
                  step="0.01"
                  required
                  value={form.amount}
                  onChange={(e) => setForm({ ...form, amount: e.target.value })}
                  placeholder="Custom amount"
                  aria-label="Custom donation amount in USD"
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label htmlFor="donorName">Your name</Label>
                  <Input
                    id="donorName"
                    value={form.donorName}
                    onChange={(e) => setForm({ ...form, donorName: e.target.value })}
                    disabled={form.isAnonymous}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="donorEmail">Receipt email</Label>
                  <Input
                    id="donorEmail"
                    type="email"
                    value={form.donorEmail}
                    onChange={(e) => setForm({ ...form, donorEmail: e.target.value })}
                  />
                </div>
              </div>

              <div className="flex items-center gap-2.5">
                <Checkbox
                  id="isAnonymous"
                  checked={form.isAnonymous}
                  onCheckedChange={(c) => setForm({ ...form, isAnonymous: c === true })}
                />
                <Label htmlFor="isAnonymous" className="cursor-pointer">
                  List this contribution anonymously on the public donor feed
                </Label>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="message">Note or dedication (optional)</Label>
                <Textarea
                  id="message"
                  rows={3}
                  placeholder="Share why this initiative matters to you..."
                  value={form.message}
                  onChange={(e) => setForm({ ...form, message: e.target.value })}
                />
              </div>

              <Button type="submit" disabled={submitting} className="w-full gap-2">
                <HeartHandshake className="h-4 w-4" />
                {submitting ? "Processing..." : `Complete gift of ${formatCurrency(Number(form.amount) || 0)}`}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

export default function DonatePage() {
  return (
    <RouteGuard>
      <Suspense fallback={<div className="min-h-[40vh]" />}>
        <DonateFormInner />
      </Suspense>
    </RouteGuard>
  );
}
