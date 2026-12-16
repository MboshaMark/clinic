"use client";

import { useState } from "react";
import Link from "next/link";
import NextImage from "next/image";
import { Mail, ExternalLink, Edit3, ArrowRight, X, Save } from "lucide-react";
import { useToast } from "./ToastProvider";
import { GitHubIcon } from "./GitHubIcon";

export type TeamMember = {
  id: number;
  slug: string;
  displayName: string;
  roleTitle: string;
  studentIdPlaceholder: string;
  emailPlaceholder: string;
  profileLinkPlaceholder: string;
  responsibilities: string;
  bio: string;
  avatarColor: string;
  initials: string;
  avatarImage?: string;
};

export function TeamMembersClient({
  initialMembers,
}: {
  initialMembers: TeamMember[];
}) {
  const { showToast } = useToast();
  const [members, setMembers] = useState<TeamMember[]>(initialMembers);
  const [editing, setEditing] = useState<TeamMember | null>(null);
  const [saving, setSaving] = useState(false);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    setSaving(true);
    try {
      const res = await fetch("/api/hci/team", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(editing),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || "Failed to save member profile.", "error");
      } else {
        setMembers((prev) =>
          prev.map((m) => (m.slug === editing.slug ? data.member : m))
        );
        setEditing(null);
        showToast("Team member profile updated.", "success");
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {members.map((m) => (
          <div
            key={m.slug}
            className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs flex flex-col justify-between gap-4"
          >
            <div className="space-y-4">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-4">
                  <div
                    className="h-14 w-14 rounded-2xl border-2 border-slate-200 overflow-hidden shrink-0 shadow-sm"
                    style={{ backgroundColor: m.avatarColor }}
                    aria-hidden="true"
                  >
                    {m.avatarImage ? (
                      <NextImage
                        src={m.avatarImage}
                        alt={m.displayName}
                        width={56}
                        height={56}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <span className="h-full w-full text-white font-heading font-extrabold text-lg flex items-center justify-center">
                        {m.initials}
                      </span>
                    )}
                  </div>
                  <div className="min-w-0">
                    <h3 className="font-heading font-bold text-slate-900 text-base break-words">
                      {m.displayName}
                    </h3>
                    <p className="text-sm font-medium text-sky-700">
                      {m.roleTitle}
                    </p>
                    <p className="text-xs font-mono text-slate-500 mt-0.5">
                      {m.studentIdPlaceholder}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setEditing({ ...m })}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 text-xs font-semibold text-slate-700 shrink-0"
                >
                  <Edit3 className="h-3.5 w-3.5" />
                  Edit
                </button>
              </div>

              <p className="text-sm text-slate-600 leading-relaxed">
                {m.responsibilities}
              </p>

              <div className="space-y-1.5 text-xs text-slate-600 bg-slate-50 rounded-xl p-3 border border-slate-100">
                <p className="flex items-center gap-2 break-all">
                  <Mail className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                  <a
                    href={`mailto:${m.emailPlaceholder}`}
                    className="text-sky-700 hover:underline font-medium"
                  >
                    {m.emailPlaceholder}
                  </a>
                </p>
                <p className="flex items-center gap-2 break-all">
                  <GitHubIcon className="h-3.5 w-3.5 text-slate-600 shrink-0" />
                  {m.profileLinkPlaceholder.startsWith("http") ? (
                    <a
                      href={m.profileLinkPlaceholder}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-teal-700 hover:underline font-medium"
                    >
                      <span>{m.profileLinkPlaceholder}</span>
                      <ExternalLink className="h-3 w-3 shrink-0" />
                    </a>
                  ) : (
                    <span>{m.profileLinkPlaceholder}</span>
                  )}
                </p>
              </div>
            </div>

            <Link
              href={`/hci/part-1/${m.slug}`}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-sky-700 hover:text-teal-700 pt-2 border-t border-slate-100"
            >
              <span>Open Individual Developer Profile</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        ))}
      </div>

      {/* Edit Modal */}
      {editing && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
        >
          <form
            onSubmit={handleSave}
            className="bg-white rounded-3xl border border-slate-200 shadow-2xl max-w-lg w-full p-6 space-y-4 max-h-[90vh] overflow-y-auto"
          >
            <div className="flex items-start justify-between">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-teal-700">
                  Edit Team Profile
                </p>
                <h2 className="font-heading text-xl font-bold text-slate-900">
                  Update Team Member Details
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="text-slate-400 hover:text-slate-700 p-1"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="grid grid-cols-4 gap-3">
              <div className="col-span-3">
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Full Name
                </label>
                <input
                  type="text"
                  required
                  value={editing.displayName}
                  onChange={(e) =>
                    setEditing({ ...editing, displayName: e.target.value })
                  }
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Initials
                </label>
                <input
                  type="text"
                  maxLength={3}
                  value={editing.initials}
                  onChange={(e) =>
                    setEditing({ ...editing, initials: e.target.value.toUpperCase() })
                  }
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-center font-bold"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Project Role Title
              </label>
              <input
                type="text"
                required
                value={editing.roleTitle}
                onChange={(e) =>
                  setEditing({ ...editing, roleTitle: e.target.value })
                }
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Student ID
                </label>
                <input
                  type="text"
                  value={editing.studentIdPlaceholder}
                  onChange={(e) =>
                    setEditing({
                      ...editing,
                      studentIdPlaceholder: e.target.value,
                    })
                  }
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Email Address
                </label>
                <input
                  type="text"
                  value={editing.emailPlaceholder}
                  onChange={(e) =>
                    setEditing({ ...editing, emailPlaceholder: e.target.value })
                  }
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                GitHub / Portfolio Link
              </label>
              <input
                type="text"
                value={editing.profileLinkPlaceholder}
                onChange={(e) =>
                  setEditing({
                    ...editing,
                    profileLinkPlaceholder: e.target.value,
                  })
                }
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Key Responsibilities
              </label>
              <textarea
                rows={3}
                value={editing.responsibilities}
                onChange={(e) =>
                  setEditing({ ...editing, responsibilities: e.target.value })
                }
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Biography
              </label>
              <textarea
                rows={3}
                value={editing.bio}
                onChange={(e) =>
                  setEditing({ ...editing, bio: e.target.value })
                }
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="px-4 py-2 rounded-xl border border-slate-300 text-sm font-semibold text-slate-700"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-sm font-semibold disabled:opacity-60"
              >
                <Save className="h-4 w-4" />
                {saving ? "Saving..." : "Save Profile"}
              </button>
            </div>
          </form>
        </div>
      )}
    </>
  );
}
