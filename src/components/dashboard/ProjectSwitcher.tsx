"use client";

import { useOverviewProgram } from "@/app/dashboard/OverviewProgramContext";
import { ChevronDown } from "lucide-react";
import Link from "next/link";
import { useState } from "react";

export function ProjectSwitcher() {
  const [open, setOpen] = useState(false);
  const { projects, selectedProjectId, setSelectedProjectId, ready, live } =
    useOverviewProgram();

  if (live) {
    const current =
      projects.find((p) => p.id === selectedProjectId) ?? projects[0];

    return (
      <div className="relative">
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          className="flex w-full max-w-md items-center justify-between gap-3 rounded-sm border border-border bg-surface-muted px-4 py-3 text-left text-sm transition-colors hover:border-border-strong"
          aria-expanded={open}
          aria-haspopup="listbox"
        >
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">
              Active program
            </p>
            {!ready ? (
              <p className="mt-1 text-muted-foreground">Loading programs…</p>
            ) : current ? (
              <>
                <p className="mt-1 font-medium text-foreground">{current.name}</p>
                <p className="text-xs text-muted-foreground">{current.location}</p>
              </>
            ) : (
              <p className="mt-1 text-muted-foreground">No programs yet</p>
            )}
          </div>
          <ChevronDown
            className={`h-4 w-4 shrink-0 text-muted-foreground transition-transform ${open ? "rotate-180" : ""}`}
          />
        </button>
        {open && ready && projects.length > 0 ? (
          <>
            <button
              type="button"
              className="fixed inset-0 z-40 cursor-default bg-transparent"
              aria-label="Close project menu"
              onClick={() => setOpen(false)}
            />
            <ul
              className="absolute left-0 right-0 top-full z-50 mt-1 max-h-64 overflow-auto rounded-sm border border-border bg-background py-1 shadow-lg"
              role="listbox"
            >
              {projects.map((p) => (
                <li
                  key={p.id}
                  role="option"
                  aria-selected={p.id === selectedProjectId}
                >
                  <button
                    type="button"
                    className="flex w-full items-start gap-2 px-4 py-2.5 text-left text-sm hover:bg-surface-highlight"
                    onClick={() => {
                      setSelectedProjectId(p.id);
                      setOpen(false);
                    }}
                  >
                    <span className="min-w-0 flex-1">
                      <span className="font-medium text-foreground">{p.name}</span>
                      <span className="mt-0.5 block text-xs text-muted-foreground">
                        {p.location}
                      </span>
                    </span>
                    <Link
                      href={`/dashboard/projects/${p.id}`}
                      className="shrink-0 text-xs font-medium text-accent hover:text-foreground"
                      onClick={(e) => e.stopPropagation()}
                    >
                      Open →
                    </Link>
                  </button>
                </li>
              ))}
            </ul>
          </>
        ) : null}
      </div>
    );
  }

  return (
    <div className="rounded-sm border border-border bg-surface-muted px-4 py-3 text-sm">
      <p className="text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">
        Active program
      </p>
      <p className="mt-1 text-muted-foreground">
        Sign in with Django (set{" "}
        <span className="font-mono text-xs text-foreground/90">
          NEXT_PUBLIC_DJANGO_API_URL
        </span>
        ) to load programs. No demo project list is shown here.
      </p>
      <Link
        href="/sign-in"
        className="mt-3 inline-block text-sm font-medium text-accent hover:text-foreground"
      >
        Sign in →
      </Link>
    </div>
  );
}
