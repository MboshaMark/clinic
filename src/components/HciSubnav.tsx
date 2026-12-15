"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { HCI_DELIVERABLES } from "@/lib/constants";
import { BookOpen } from "lucide-react";

export function HciSubnav() {
  const pathname = usePathname();
  return (
    <div className="no-print mb-8 bg-slate-50 border border-slate-200 rounded-2xl p-2">
      <div className="flex flex-wrap items-center gap-1.5">
        <Link
          href="/hci"
          className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-colors ${
            pathname === "/hci"
              ? "bg-slate-900 text-white shadow-sm"
              : "text-slate-700 hover:bg-white hover:text-sky-700"
          }`}
        >
          <BookOpen className="h-4 w-4" />
          <span>Overview</span>
        </Link>
        {HCI_DELIVERABLES.map((item) => {
          const active = pathname.startsWith(item.slug);
          return (
            <Link
              key={item.slug}
              href={item.slug}
              className={`px-3 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-colors ${
                active
                  ? "bg-sky-600 text-white shadow-sm"
                  : "text-slate-700 hover:bg-white hover:text-sky-700"
              }`}
            >
              {item.shortTitle}:{" "}
              <span className="hidden md:inline font-medium">{item.title.split("&")[0].trim()}</span>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
