import { auth } from "@/lib/auth";
import { User, connectDB } from "@/lib/database";
import {
  BookOpen,
  Building2,
  Download,
  Layers,
  Search,
  Star,
  Upload,
} from "lucide-react";
import Link from "next/link";
import type { Metadata } from "next";
import MaterialsBrowseControls from "@/components/materials/MaterialsBrowseControls";
import MaterialCard from "@/components/materials/MaterialCard";
import { listingMetadata } from "@/lib/seo";
import { type QueryParam } from "@/lib/filter-list";
import { HiddenListInputs } from "@/components/filters/HiddenListInputs";
import { materialsHref } from "@/components/materials/query";
import {
  getMaterialsFilterOptions,
  getMaterialsHubStats,
  getMaterialsListing,
} from "@/lib/materials-listing";

export const metadata: Metadata = listingMetadata({
  title: "Browse Free Study Materials, Notes & PDFs",
  description:
    "Browse free study materials, handwritten notes, question papers, and video lectures uploaded by teachers on GetMaterials.",
  path: "/materials",
  keywords: [
    "free study materials",
    "download notes PDF",
    "question papers",
    "video lectures",
    "GetMaterials",
  ],
});

interface Props {
  searchParams: Promise<{
    type?: QueryParam;
    category?: QueryParam;
    subject?: QueryParam;
    q?: string;
    tag?: string;
    sort?: string;
    view?: string;
    page?: string;
    semester?: QueryParam;
    college?: QueryParam;
    chapter?: QueryParam;
    program?: QueryParam;
  }>;
}

function formatStat(value: number) {
  if (value >= 100000) return `${(value / 100000).toFixed(1)}L+`;
  if (value >= 1000) return `${(value / 1000).toFixed(value >= 10000 ? 0 : 1)}K+`;
  return `${value}+`;
}

export default async function MaterialsPage({ searchParams }: Props) {
  const params = await searchParams;

  const [stats, filterOptions, listing, session] = await Promise.all([
    getMaterialsHubStats(),
    getMaterialsFilterOptions(),
    getMaterialsListing(params),
    auth(),
  ]);

  const userId = (session?.user as any)?.id as string | undefined;
  const bookmarkUser =
    userId != null
      ? await (async () => {
          await connectDB();
          return User.findById(userId).select("bookmarks").lean();
        })()
      : null;

  const bookmarkedIds = new Set(
    ((bookmarkUser as any)?.bookmarks || []).map((id: any) => String(id))
  );
  const view = params.view === "list" ? "list" : "grid";
  const totalPages = Math.max(1, Math.ceil(listing.totalMatching / listing.pageSize));
  const page = listing.page;
  const { materials } = listing;

  const queryForPage = (nextPage: number) =>
    materialsHref(params, { page: nextPage > 1 ? String(nextPage) : undefined });

  return (
    <main className="bg-[#fafafa] min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        <p className="text-sm text-slate-400 mb-4">
          <Link href="/" className="hover:text-[var(--primary)]">Home</Link>
          <span className="mx-1.5">›</span>
          <span className="text-slate-600">Materials</span>
        </p>

        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
          <div className="flex items-start gap-3">
            <div className="w-12 h-12 rounded-2xl bg-violet-100 text-[var(--primary)] flex items-center justify-center shrink-0">
              <BookOpen className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-3xl font-extrabold text-slate-900">Materials</h1>
              <p className="text-slate-500 mt-1">
                Explore {formatStat(stats.totalMaterials)} study materials shared by students and teachers.
              </p>
            </div>
          </div>
          <Link
            href="/upload"
            className="inline-flex items-center justify-center gap-2 border-2 border-[var(--primary)] text-[var(--primary)] font-bold px-4 py-2.5 rounded-xl text-sm hover:bg-[var(--primary)] hover:text-white transition-all"
          >
            <Upload className="w-4 h-4" />
            Upload Material
          </Link>
        </div>

        <div className="mb-8 grid grid-cols-2 gap-3 md:grid-cols-5">
          {[
            {
              icon: BookOpen,
              label: "Total Materials",
              value: formatStat(stats.totalMaterials),
              tint: "bg-violet-100 text-violet-700",
            },
            {
              icon: Building2,
              label: "Colleges",
              value: formatStat(stats.totalColleges),
              tint: "bg-sky-100 text-sky-700",
            },
            {
              icon: Layers,
              label: "Subjects",
              value: formatStat(stats.totalSubjects),
              tint: "bg-emerald-100 text-emerald-700",
            },
            {
              icon: Download,
              label: "Downloads",
              value: formatStat(stats.downloads),
              tint: "bg-amber-100 text-amber-700",
            },
            {
              icon: Star,
              label: "Avg. Rating",
              value: stats.avgRating ? Number(stats.avgRating).toFixed(1) : "—",
              tint: "bg-rose-100 text-rose-700",
            },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.label}
                className="rounded-2xl border border-slate-100 bg-white p-4 shadow-[0_8px_24px_rgba(15,23,42,0.04)]"
              >
                <div className={`mb-3 flex h-10 w-10 items-center justify-center rounded-xl ${item.tint}`}>
                  <Icon className="h-5 w-5" />
                </div>
                <p className="text-xl font-extrabold leading-none text-slate-900">{item.value}</p>
                <p className="mt-1.5 text-xs font-medium text-slate-500">{item.label}</p>
              </div>
            );
          })}
        </div>

        <form className="mb-5 flex gap-2">
          <input
            type="search"
            name="q"
            defaultValue={params.q || ""}
            placeholder="Search materials, subjects, notes..."
            className="min-w-0 flex-1 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm focus:border-violet-500 focus:outline-none focus:ring-2 focus:ring-violet-500/20"
          />
          <button
            type="submit"
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-[var(--primary)] px-4 py-2.5 text-sm font-semibold text-white transition hover:opacity-90"
          >
            <Search className="h-4 w-4" />
            <span className="hidden sm:inline">Search</span>
          </button>
          <HiddenListInputs name="type" value={params.type} />
          <HiddenListInputs name="category" value={params.category} />
          <HiddenListInputs name="subject" value={params.subject} />
          {params.tag && <input type="hidden" name="tag" value={params.tag} />}
          {params.sort && <input type="hidden" name="sort" value={params.sort} />}
          {params.view && <input type="hidden" name="view" value={params.view} />}
          <HiddenListInputs name="semester" value={params.semester} />
          <HiddenListInputs name="college" value={params.college} />
          <HiddenListInputs name="chapter" value={params.chapter} />
          <HiddenListInputs name="program" value={params.program} />
        </form>

        <MaterialsBrowseControls
          current={{
            type: params.type,
            category: params.category,
            subject: params.subject,
            q: params.q,
            tag: params.tag,
            sort: params.sort,
            view: params.view,
            semester: params.semester,
            college: params.college,
            chapter: params.chapter,
            program: params.program,
          }}
          subjects={filterOptions.subjects}
          chapters={listing.chapters}
          colleges={filterOptions.colleges}
        />

        {materials.length === 0 ? (
          <div className="mt-6 rounded-2xl border border-slate-100 bg-white p-12 text-center">
            <p className="text-slate-500">No materials match your filters.</p>
            <Link href="/materials" className="mt-2 inline-block text-sm text-[var(--primary)] hover:underline">
              Clear filters
            </Link>
          </div>
        ) : (
          <div
            className={
              view === "list"
                ? "mt-6 grid grid-cols-1 gap-4 lg:grid-cols-2"
                : "mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
            }
          >
            {materials.map((material) => (
              <MaterialCard
                key={material._id}
                material={material}
                view={view}
                bookmarked={bookmarkedIds.has(material._id)}
                loggedIn={Boolean(userId)}
              />
            ))}
          </div>
        )}

        {totalPages > 1 && (
          <div className="mt-8 flex items-center justify-center gap-1">
            {page > 1 && (
              <Link href={queryForPage(page - 1)} className="rounded-lg px-3 py-1.5 text-sm hover:bg-white">
                Prev
              </Link>
            )}
            {Array.from({ length: Math.min(totalPages, 7) }, (_, index) => {
              const n = index + 1;
              return (
                <Link
                  key={n}
                  href={queryForPage(n)}
                  className={`flex h-8 min-w-8 items-center justify-center rounded-lg px-2 text-sm font-semibold ${
                    n === page ? "bg-[var(--primary)] text-white" : "text-slate-600 hover:bg-white"
                  }`}
                >
                  {n}
                </Link>
              );
            })}
            {totalPages > 7 && <span className="px-2 text-slate-400">…</span>}
            {page < totalPages && (
              <Link href={queryForPage(page + 1)} className="rounded-lg px-3 py-1.5 text-sm hover:bg-white">
                Next
              </Link>
            )}
          </div>
        )}

        <div className="mt-10 bg-white border border-slate-200 rounded-2xl p-5">
          <h3 className="font-semibold text-xs text-slate-600 mb-1.5">Disclaimer</h3>
          <p className="text-[11px] text-slate-500 leading-relaxed">
            The study materials available on GetMaterials are sourced from publicly available online
            resources, contributed by teachers, or shared by students from various colleges and
            educational institutions. We do not claim ownership of any material unless explicitly
            stated. If any college, university, or educational institution believes that certain
            materials should not be displayed on our platform, please{" "}
            <a href="/contact" className="text-[var(--primary)] hover:underline font-medium">
              contact us
            </a>{" "}
            and we will promptly remove or modify the content as requested.
          </p>
        </div>
      </div>
    </main>
  );
}
