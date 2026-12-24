"use client";
import { useState } from "react";
import { copy, type Lang } from "@/lib/content";
export function ProjectFilters({ lang }: { lang: Lang }) {
  const { l } = copy(lang),
    [filter, setFilter] = useState(0);
  return (
    <>
      <div className="filter">
        {l(["All", "Residential", "Commercial"], ["الكل", "سكني", "تجاري"]).map(
          (s, i) => (
            <button
              key={s}
              onClick={() => setFilter(i)}
              aria-pressed={filter === i}
            >
              {s}
            </button>
          ),
        )}
      </div>
      <h2 className="mt-8" aria-live="polite">
        {
          l(
            [
              "No projects published yet",
              "No residential projects published yet",
              "No commercial projects published yet",
            ],
            [
              "لا توجد مشاريع منشورة بعد",
              "لا توجد مشاريع سكنية منشورة بعد",
              "لا توجد مشاريع تجارية منشورة بعد",
            ],
          )[filter]
        }
      </h2>
    </>
  );
}
