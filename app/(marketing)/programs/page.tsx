import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  Briefcase,
  Building2,
  Code2,
  FlaskConical,
  GraduationCap,
  Laptop,
  Microscope,
  ScrollText,
  Stethoscope,
  Trophy,
} from "lucide-react";
import { listingMetadata } from "@/lib/seo";
import { resolveApiOrigin } from "@/lib/api-origin";

export const metadata: Metadata = listingMetadata({
  title: "Programs & Courses — Browse by B.Tech, MBA, BCA & more",
  description:
    "Find study materials by program — B.Tech, MBA, MBBS, BCA, MCA, B.Com, and more on GetMaterials.",
  path: "/programs",
  keywords: [
    "B.Tech notes",
    "MBA study materials",
    "BCA materials",
    "college programs",
    "GetMaterials",
  ],
});

export const dynamic = "force-dynamic";

type Program = {
  key: string;
  label: string;
  durationYears?: number;
  totalSemesters?: number;
};

const PROGRAM_STYLES: Record<
  string,
  { icon: typeof GraduationCap; tint: string }
> = {
  btech: { icon: Laptop, tint: "bg-sky-50 text-sky-600" },
  mtech: { icon: Code2, tint: "bg-indigo-50 text-indigo-600" },
  mca: { icon: Code2, tint: "bg-violet-50 text-violet-600" },
  bca: { icon: Laptop, tint: "bg-blue-50 text-blue-600" },
  bsc: { icon: FlaskConical, tint: "bg-emerald-50 text-emerald-600" },
  msc: { icon: Microscope, tint: "bg-teal-50 text-teal-600" },
  mba: { icon: Briefcase, tint: "bg-amber-50 text-amber-600" },
  bba: { icon: Building2, tint: "bg-orange-50 text-orange-600" },
  diploma: { icon: ScrollText, tint: "bg-rose-50 text-rose-600" },
  phd: { icon: Trophy, tint: "bg-fuchsia-50 text-fuchsia-600" },
  mbbs: { icon: Stethoscope, tint: "bg-red-50 text-red-600" },
  other: { icon: BookOpen, tint: "bg-slate-100 text-slate-600" },
};

const FALLBACK_TINTS = [
  "bg-sky-50 text-sky-600",
  "bg-violet-50 text-violet-600",
  "bg-emerald-50 text-emerald-600",
  "bg-amber-50 text-amber-600",
  "bg-rose-50 text-rose-600",
  "bg-indigo-50 text-indigo-600",
];

function programVisual(key: string, index: number) {
  const known = PROGRAM_STYLES[key];
  if (known) return known;
  return {
    icon: GraduationCap,
    tint: FALLBACK_TINTS[index % FALLBACK_TINTS.length],
  };
}

async function loadPrograms(): Promise<Program[]> {
  try {
    const res = await fetch(`${resolveApiOrigin()}/api/programs`, {
      next: { revalidate: 120 },
    });
    if (!res.ok) return [];
    const data = await res.json();
    return data.programs || [];
  } catch {
    return [];
  }
}

export default async function ProgramsPage() {
  const programs = await loadPrograms();

  return (
    <main className="font-marketing bg-[#f5f6f8] min-h-screen">
      <section className="relative overflow-hidden bg-gradient-soft">
        <div
          className="pointer-events-none absolute inset-0 opacity-60"
          style={{
            background:
              "radial-gradient(ellipse 70% 50% at 20% 10%, rgba(177,0,255,0.12), transparent), radial-gradient(ellipse 50% 40% at 90% 80%, rgba(99,102,241,0.1), transparent)",
          }}
        />
        <div className="relative mx-auto max-w-7xl px-5 pb-12 pt-14 text-center sm:px-6 md:pb-14 md:pt-16">
          <p className="mb-3 text-sm font-bold uppercase tracking-[0.18em] text-[var(--primary)]">
            Programs
          </p>
          <h1 className="mb-4 text-4xl font-extrabold tracking-tight md:text-5xl">
            Browse by{" "}
            <span className="text-[var(--primary)]">course</span>
          </h1>
          <p className="mx-auto max-w-xl text-lg text-gray-500">
            Jump straight into materials for your program — B.Tech, MBA, BCA,
            and more.
          </p>
        </div>
      </section>

      <section className="pb-16 pt-8">
        <div className="mx-auto max-w-5xl px-5 sm:px-6">
          {programs.length === 0 ? (
            <div className="py-16 text-center">
              <GraduationCap className="mx-auto mb-3 h-10 w-10 text-slate-300" />
              <p className="font-medium text-slate-600">No programs listed yet</p>
              <Link
                href="/materials"
                className="mt-4 inline-block text-sm font-semibold text-violet-600 hover:underline"
              >
                Browse all materials
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4">
              {programs.map((program, index) => {
                const visual = programVisual(program.key, index);
                const Icon = visual.icon;
                const meta = [
                  program.durationYears ? `${program.durationYears} yr` : null,
                  program.totalSemesters
                    ? `${program.totalSemesters} sem`
                    : null,
                ]
                  .filter(Boolean)
                  .join(" · ");

                return (
                  <Link
                    key={program.key}
                    href={`/materials?program=${encodeURIComponent(program.key)}`}
                    className="group flex items-center gap-3.5 rounded-xl border border-slate-200/80 bg-white px-4 py-3.5 shadow-[0_1px_2px_rgba(15,23,42,0.04)] transition hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-[0_8px_24px_rgba(15,23,42,0.08)] sm:gap-4 sm:px-5 sm:py-4"
                  >
                    <div
                      className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-full ${visual.tint}`}
                    >
                      <Icon className="h-5 w-5" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <h2 className="truncate text-[15px] font-bold text-slate-900 sm:text-base">
                        {program.label}
                      </h2>
                      {meta ? (
                        <p className="mt-0.5 text-xs text-slate-500">{meta}</p>
                      ) : null}
                    </div>
                    <ArrowRight className="h-4 w-4 shrink-0 text-slate-300 transition group-hover:translate-x-0.5 group-hover:text-slate-500" />
                  </Link>
                );
              })}
            </div>
          )}
        </div>
      </section>
    </main>
  );
}
