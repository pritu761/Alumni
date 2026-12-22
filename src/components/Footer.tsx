import Link from "next/link";
import { GraduationCap } from "lucide-react";

const sections = [
  {
    title: "Community",
    links: [
      { label: "Alumni Directory", href: "/alumni" },
      { label: "Events & Reunions", href: "/events" },
      { label: "Mentorship Program", href: "/mentorship" },
      { label: "Global Search", href: "/search" },
    ],
  },
  {
    title: "Opportunities",
    links: [
      { label: "Job Board", href: "/jobs" },
      { label: "Post a Role", href: "/jobs/create" },
      { label: "Host an Event", href: "/events/create" },
      { label: "Request a Mentor", href: "/mentorship/request" },
    ],
  },
  {
    title: "Advancement",
    links: [
      { label: "Active Campaigns", href: "/donations" },
      { label: "Make a Gift", href: "/donations/donate" },
      { label: "Launch a Campaign", href: "/donations/create" },
      { label: "Member Dashboard", href: "/dashboard" },
    ],
  },
];

export function Footer() {
  return (
    <footer className="border-t border-border bg-surface/70">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-12">
          <div className="md:col-span-4">
            <Link href="/" className="inline-flex items-center gap-2.5">
              <span className="flex h-8 w-8 items-center justify-center rounded-md bg-primary text-primary-foreground">
                <GraduationCap className="h-4 w-4" strokeWidth={1.75} />
              </span>
              <span className="font-serif text-lg font-semibold tracking-tight text-foreground">
                Alumni Network
              </span>
            </Link>
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-muted-foreground">
              A lifelong home for graduates, students, and partners to connect across generations, share opportunities, and invest in what comes next.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 md:col-span-8">
            {sections.map((section) => (
              <div key={section.title}>
                <h3 className="text-xs font-semibold uppercase tracking-[0.12em] text-foreground">
                  {section.title}
                </h3>
                <ul className="mt-4 space-y-2.5">
                  {section.links.map((link) => (
                    <li key={link.href}>
                      <Link
                        href={link.href}
                        className="text-sm text-muted-foreground transition-colors hover:text-foreground"
                      >
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-12 flex flex-col items-start justify-between gap-4 border-t border-border pt-6 text-xs text-muted-foreground sm:flex-row sm:items-center">
          <p>© 2026 Alumni Network. All rights reserved.</p>
          <div className="flex items-center gap-5">
            <Link href="/auth/login" className="hover:text-foreground transition-colors">
              Sign in
            </Link>
            <Link href="/auth/register" className="hover:text-foreground transition-colors">
              Create account
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
