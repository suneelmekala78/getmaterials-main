"use client";

import { useEffect, useRef, useState } from "react";

export default function ExpandableDescription({
  html,
  collapsedMaxHeight = 140,
}: {
  html: string;
  collapsedMaxHeight?: number;
}) {
  const contentRef = useRef<HTMLDivElement>(null);
  const [expanded, setExpanded] = useState(false);
  const [needsToggle, setNeedsToggle] = useState(false);

  useEffect(() => {
    const el = contentRef.current;
    if (!el) return;
    const measure = () => {
      setNeedsToggle(el.scrollHeight > collapsedMaxHeight + 8);
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, [html, collapsedMaxHeight]);

  return (
    <div>
      <div
        ref={contentRef}
        className="material-description prose prose-sm max-w-none break-words text-slate-600 [&_*]:max-w-full [&_a]:text-violet-600 [&_ol]:list-decimal [&_ol]:pl-5 [&_ul]:list-disc [&_ul]:pl-5"
        style={
          !expanded && needsToggle
            ? {
                maxHeight: collapsedMaxHeight,
                overflow: "hidden",
                maskImage:
                  "linear-gradient(180deg, #000 55%, transparent 100%)",
                WebkitMaskImage:
                  "linear-gradient(180deg, #000 55%, transparent 100%)",
              }
            : undefined
        }
        dangerouslySetInnerHTML={{ __html: html }}
      />
      {needsToggle ? (
        <button
          type="button"
          onClick={() => setExpanded((prev) => !prev)}
          className="mt-2 text-sm font-semibold text-[var(--primary)] hover:underline"
        >
          {expanded ? "See less" : "Read more"}
        </button>
      ) : null}
    </div>
  );
}
