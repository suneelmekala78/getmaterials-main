"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { SlidersHorizontal, X } from "lucide-react";
import MaterialsToolbar from "./MaterialsToolbar";
import MaterialsFilterSidebar from "./MaterialsFilterSidebar";
import { parseList, type QueryParam } from "@/lib/filter-list";
import { materialsHref, type MaterialsQuery } from "./query";

const FILTER_KEYS = [
  "type",
  "category",
  "subject",
  "semester",
  "college",
  "chapter",
  "program",
] as const;

function pickFilterState(current: MaterialsQuery): MaterialsQuery {
  return {
    type: current.type,
    category: current.category,
    subject: current.subject,
    semester: current.semester,
    college: current.college,
    chapter: current.chapter,
    program: current.program,
    tag: current.tag,
    q: current.q,
    sort: current.sort,
    view: current.view,
  };
}

function countActiveFilters(current: MaterialsQuery) {
  let total = 0;
  if (String(current.tag || "").trim()) total += 1;
  for (const key of FILTER_KEYS) {
    total += parseList(current[key] as QueryParam).length;
  }
  return total;
}

export default function MaterialsBrowseControls({
  current,
  subjects,
  chapters,
  colleges,
  basePath = "/materials",
}: {
  current: MaterialsQuery;
  subjects: { value: string; label: string }[];
  chapters: { value: string; label: string }[];
  colleges: { value: string; label: string }[];
  basePath?: string;
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState<MaterialsQuery>(() => pickFilterState(current));
  const activeCount = useMemo(() => countActiveFilters(current), [current]);
  const draftCount = useMemo(() => countActiveFilters(draft), [draft]);

  useEffect(() => {
    if (!open) return;
    setDraft(pickFilterState(current));
  }, [open, current]);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const applyFilters = () => {
    router.push(
      materialsHref(
        {},
        {
          ...draft,
          q: current.q,
          sort: current.sort,
          view: current.view,
        },
        basePath
      )
    );
    setOpen(false);
  };

  const clearDraft = () => {
    setDraft({
      sort: current.sort,
      view: current.view,
      q: current.q,
    });
  };

  return (
    <>
      <MaterialsToolbar
        current={current}
        basePath={basePath}
        filtersButton={
          <button
            type="button"
            onClick={() => setOpen(true)}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
          >
            <SlidersHorizontal className="h-4 w-4" />
            Filters
            {activeCount > 0 ? (
              <span className="inline-flex min-w-5 items-center justify-center rounded-full bg-[var(--primary)] px-1.5 text-[11px] font-bold text-white">
                {activeCount}
              </span>
            ) : null}
          </button>
        }
      />

      {open ? (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-slate-900/45 p-0 sm:items-center sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Filters"
          onClick={() => setOpen(false)}
        >
          <div
            className="flex max-h-[92vh] w-full max-w-2xl flex-col overflow-hidden rounded-t-3xl bg-white shadow-2xl sm:rounded-2xl"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3 border-b border-slate-100 px-5 py-4">
              <div className="min-w-0">
                <h2 className="text-lg font-bold text-slate-900">Filters</h2>
                <p className="mt-0.5 text-xs text-slate-500">
                  Choose filters, then tap Save to apply
                  {draftCount > 0 ? ` · ${draftCount} selected` : ""}
                </p>
              </div>
              <div className="flex shrink-0 items-center gap-2">
                <button
                  type="button"
                  onClick={clearDraft}
                  className="rounded-lg px-2.5 py-1.5 text-xs font-semibold text-[var(--primary)] hover:bg-violet-50"
                >
                  Clear all
                </button>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  className="flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 text-slate-600 hover:bg-slate-50"
                  aria-label="Close filters"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="min-h-0 flex-1 overflow-y-auto px-2 py-3 sm:px-3">
              <MaterialsFilterSidebar
                current={draft}
                subjects={subjects}
                chapters={chapters}
                colleges={colleges}
                basePath={basePath}
                presentation="panel"
                onDraftChange={setDraft}
              />
            </div>

            <div className="flex gap-3 border-t border-slate-100 bg-white px-5 py-4">
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="flex-1 rounded-xl border border-slate-200 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={applyFilters}
                className="flex-1 rounded-xl bg-[var(--primary)] py-2.5 text-sm font-semibold text-white hover:opacity-90"
              >
                Save filters
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
