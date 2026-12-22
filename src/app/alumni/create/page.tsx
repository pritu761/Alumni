"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { toast } from "sonner";
import { ArrowLeft, Save } from "lucide-react";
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

function ProfileEditorForm() {
  const { user, refreshUser } = useAuth();
  const router = useRouter();
  const [saving, setSaving] = useState(false);

  const [form, setForm] = useState({
    name: "",
    accountType: "ALUMNI" as "ALUMNI" | "STUDENT" | "RECRUITER",
    graduationYear: "",
    department: "",
    currentJobTitle: "",
    currentCompany: "",
    location: "",
    bio: "",
    skills: "",
    linkedIn: "",
    github: "",
    website: "",
    isMentor: false,
  });

  useEffect(() => {
    if (!user) return;
    setForm({
      name: user.name || "",
      accountType: user.accountType || "ALUMNI",
      graduationYear: user.graduationYear ? String(user.graduationYear) : "",
      department: user.department || "",
      currentJobTitle: user.currentJobTitle || "",
      currentCompany: user.currentCompany || "",
      location: user.location || "",
      bio: user.bio || "",
      skills: user.skills?.join(", ") || "",
      linkedIn: user.linkedIn || "",
      github: user.github || "",
      website: user.website || "",
      isMentor: Boolean(user.isMentor),
    });
  }, [user]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const response = await fetch("/api/auth/me", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          name: form.name,
          accountType: form.accountType,
          graduationYear: form.graduationYear ? Number.parseInt(form.graduationYear, 10) : null,
          department: form.department,
          currentJobTitle: form.currentJobTitle,
          currentCompany: form.currentCompany,
          location: form.location,
          bio: form.bio,
          skills: form.skills,
          linkedIn: form.linkedIn,
          github: form.github,
          website: form.website,
          isMentor: form.isMentor,
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        toast.error(data.error || "Failed to update profile");
        return;
      }
      await refreshUser();
      toast.success("Your profile has been updated");
      router.push("/alumni");
    } catch {
      toast.error("Unable to save changes right now");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <PageHeader
        eyebrow="Profile"
        title="Update your directory profile"
        description="Keep your career details, skills, and mentorship availability current for fellow members."
        action={
          <Button variant="outline" asChild className="gap-2">
            <Link href="/alumni">
              <ArrowLeft className="h-4 w-4" /> Back to directory
            </Link>
          </Button>
        }
      />

      <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 lg:px-8">
        <form onSubmit={handleSubmit} className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="font-serif text-xl font-medium">Basic information</CardTitle>
              <CardDescription>Displayed on your public member card in the directory.</CardDescription>
            </CardHeader>
            <CardContent className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-1.5 sm:col-span-2">
                <Label htmlFor="name">Full name</Label>
                <Input
                  id="name"
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="accountType">Role in community</Label>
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
                    <SelectItem value="STUDENT">Student</SelectItem>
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
                  placeholder="e.g. 2019"
                  value={form.graduationYear}
                  onChange={(e) => setForm({ ...form, graduationYear: e.target.value })}
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="department">Department / Major</Label>
                <Input
                  id="department"
                  placeholder="e.g. Computer Science"
                  value={form.department}
                  onChange={(e) => setForm({ ...form, department: e.target.value })}
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="location">Location</Label>
                <Input
                  id="location"
                  placeholder="e.g. Boston, MA"
                  value={form.location}
                  onChange={(e) => setForm({ ...form, location: e.target.value })}
                />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="font-serif text-xl font-medium">Career & mentorship</CardTitle>
              <CardDescription>Help peers and students understand what you work on.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label htmlFor="currentJobTitle">Current title</Label>
                  <Input
                    id="currentJobTitle"
                    placeholder="e.g. Senior Product Manager"
                    value={form.currentJobTitle}
                    onChange={(e) => setForm({ ...form, currentJobTitle: e.target.value })}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="currentCompany">Company or organization</Label>
                  <Input
                    id="currentCompany"
                    placeholder="e.g. Stripe"
                    value={form.currentCompany}
                    onChange={(e) => setForm({ ...form, currentCompany: e.target.value })}
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="bio">Short bio</Label>
                <Textarea
                  id="bio"
                  rows={4}
                  placeholder="Share a brief overview of your background and interests..."
                  value={form.bio}
                  onChange={(e) => setForm({ ...form, bio: e.target.value })}
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="skills">Skills (comma-separated)</Label>
                <Input
                  id="skills"
                  placeholder="TypeScript, Product Strategy, Data Science"
                  value={form.skills}
                  onChange={(e) => setForm({ ...form, skills: e.target.value })}
                />
              </div>

              <div className="flex items-start gap-3 rounded-lg border border-border bg-surface/60 p-4">
                <Checkbox
                  id="isMentor"
                  checked={form.isMentor}
                  onCheckedChange={(checked) => setForm({ ...form, isMentor: checked === true })}
                />
                <div className="space-y-0.5">
                  <Label htmlFor="isMentor" className="cursor-pointer font-medium">
                    Available as a mentor
                  </Label>
                  <p className="text-xs text-muted-foreground">
                    List yourself in the mentorship directory so students and fellow alumni can request guidance.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="font-serif text-xl font-medium">External links</CardTitle>
            </CardHeader>
            <CardContent className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div className="space-y-1.5">
                <Label htmlFor="linkedIn">LinkedIn URL</Label>
                <Input
                  id="linkedIn"
                  type="url"
                  placeholder="https://linkedin.com/in/..."
                  value={form.linkedIn}
                  onChange={(e) => setForm({ ...form, linkedIn: e.target.value })}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="github">GitHub URL</Label>
                <Input
                  id="github"
                  type="url"
                  placeholder="https://github.com/..."
                  value={form.github}
                  onChange={(e) => setForm({ ...form, github: e.target.value })}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="website">Website</Label>
                <Input
                  id="website"
                  type="url"
                  placeholder="https://..."
                  value={form.website}
                  onChange={(e) => setForm({ ...form, website: e.target.value })}
                />
              </div>
            </CardContent>
          </Card>

          <div className="flex justify-end gap-3">
            <Button type="button" variant="outline" asChild>
              <Link href="/alumni">Cancel</Link>
            </Button>
            <Button type="submit" disabled={saving} className="gap-2">
              <Save className="h-4 w-4" />
              {saving ? "Saving..." : "Save profile"}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function AlumniCreatePage() {
  return (
    <RouteGuard>
      <ProfileEditorForm />
    </RouteGuard>
  );
}
