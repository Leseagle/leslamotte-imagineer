import { useState, useMemo } from "react";
import { useLocation } from "wouter";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import { getLoginUrl } from "@/const";
import {
  Shield, Search, Download, Trash2, Mail, Calendar,
  MessageSquare, User, ChevronUp, ChevronDown, X, Eye,
  InboxIcon,
} from "lucide-react";

type SortField = "createdAt" | "name" | "email" | "subject";
type SortDir = "asc" | "desc";

// ── CSV helpers ──────────────────────────────────────────────────────────────
function escapeCsv(val: string | null | undefined): string {
  if (val == null) return "";
  const str = String(val);
  if (str.includes(",") || str.includes('"') || str.includes("\n")) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

function downloadCsv(rows: ReturnType<typeof useRows>, filename: string) {
  const header = ["ID", "Name", "Email", "Subject", "Message", "Submitted At"];
  const lines = [
    header.join(","),
    ...rows.map((r) =>
      [
        r.id,
        escapeCsv(r.name),
        escapeCsv(r.email),
        escapeCsv(r.subject),
        escapeCsv(r.message),
        new Date(r.createdAt).toISOString(),
      ].join(",")
    ),
  ];
  const blob = new Blob([lines.join("\n")], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

// Dummy type helper for the rows
function useRows() {
  return [] as Array<{
    id: number;
    name: string;
    email: string;
    subject: string | null;
    message: string;
    createdAt: Date;
  }>;
}

// ── Stat Card ────────────────────────────────────────────────────────────────
function StatCard({
  icon: Icon,
  label,
  value,
  sub,
}: {
  icon: React.ElementType;
  label: string;
  value: number | string;
  sub?: string;
}) {
  return (
    <div
      className="dark-card p-6 flex items-start gap-4"
      style={{ borderColor: "var(--color-border)" }}
    >
      <div
        className="w-10 h-10 rounded-lg flex items-center justify-center shrink-0"
        style={{ background: "rgba(212,168,67,0.1)", color: "var(--color-gold)" }}
      >
        <Icon size={20} />
      </div>
      <div>
        <p
          className="font-display text-3xl leading-none"
          style={{ color: "var(--color-gold)" }}
        >
          {value}
        </p>
        <p
          className="font-sans text-xs uppercase tracking-widest mt-1"
          style={{ color: "var(--color-muted-foreground)" }}
        >
          {label}
        </p>
        {sub && (
          <p className="font-sans text-xs mt-0.5" style={{ color: "var(--color-muted-foreground)" }}>
            {sub}
          </p>
        )}
      </div>
    </div>
  );
}

// ── Message Preview Modal ─────────────────────────────────────────────────────
function MessageModal({
  submission,
  onClose,
}: {
  submission: {
    id: number;
    name: string;
    email: string;
    subject: string | null;
    message: string;
    createdAt: Date;
  };
  onClose: () => void;
}) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ background: "rgba(0,0,0,0.75)" }}
      onClick={onClose}
    >
      <div
        className="dark-card w-full max-w-2xl max-h-[80vh] overflow-y-auto p-8 relative"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-1.5 rounded transition-colors"
          style={{ color: "var(--color-muted-foreground)" }}
          aria-label="Close"
        >
          <X size={18} />
        </button>

        <div className="flex items-center gap-3 mb-6">
          <div
            className="w-10 h-10 rounded-full flex items-center justify-center font-display text-lg"
            style={{ background: "rgba(212,168,67,0.15)", color: "var(--color-gold)" }}
          >
            {submission.name.charAt(0).toUpperCase()}
          </div>
          <div>
            <p className="font-sans font-semibold" style={{ color: "var(--color-foreground)" }}>
              {submission.name}
            </p>
            <a
              href={`mailto:${submission.email}`}
              className="font-sans text-sm transition-colors hover:underline"
              style={{ color: "var(--color-gold)" }}
            >
              {submission.email}
            </a>
          </div>
        </div>

        <div className="gold-line mb-6" />

        {submission.subject && (
          <div className="mb-4">
            <p
              className="font-sans text-xs uppercase tracking-widest mb-1"
              style={{ color: "var(--color-muted-foreground)" }}
            >
              Subject
            </p>
            <p className="font-sans font-medium" style={{ color: "var(--color-foreground)" }}>
              {submission.subject}
            </p>
          </div>
        )}

        <div className="mb-6">
          <p
            className="font-sans text-xs uppercase tracking-widest mb-2"
            style={{ color: "var(--color-muted-foreground)" }}
          >
            Message
          </p>
          <p
            className="font-sans text-sm leading-relaxed whitespace-pre-wrap"
            style={{ color: "var(--color-foreground)" }}
          >
            {submission.message}
          </p>
        </div>

        <p
          className="font-sans text-xs"
          style={{ color: "var(--color-muted-foreground)" }}
        >
          Received {new Date(submission.createdAt).toLocaleString()}
        </p>

        <div className="flex gap-3 mt-6">
          <a
            href={`mailto:${submission.email}?subject=Re: ${encodeURIComponent(submission.subject ?? "Your message")}`}
            className="btn-outline-gold text-sm px-4 py-2"
          >
            <Mail size={14} /> Reply via Email
          </a>
          <button
            onClick={onClose}
            className="btn-outline-gold text-sm px-4 py-2"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}

// ── Main Page ─────────────────────────────────────────────────────────────────
export default function AdminContact() {
  const { user, loading } = useAuth();
  const [, navigate] = useLocation();

  const [search, setSearch] = useState("");
  const [sortField, setSortField] = useState<SortField>("createdAt");
  const [sortDir, setSortDir] = useState<SortDir>("desc");
  const [preview, setPreview] = useState<number | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<number | null>(null);

  const statsQuery = trpc.contact.adminStats.useQuery(undefined, {
    enabled: !!user && user.role === "admin",
  });

  const listQuery = trpc.contact.adminList.useQuery(
    { search: search || undefined },
    { enabled: !!user && user.role === "admin" }
  );

  const deleteMutation = trpc.contact.adminDelete.useMutation({
    onSuccess: () => {
      listQuery.refetch();
      statsQuery.refetch();
      setConfirmDelete(null);
    },
  });

  const utils = trpc.useUtils();

  // Sort client-side
  const rows = useMemo(() => {
    if (!listQuery.data) return [];
    return [...listQuery.data].sort((a, b) => {
      let aVal: string | number | Date = a[sortField] ?? "";
      let bVal: string | number | Date = b[sortField] ?? "";
      if (sortField === "createdAt") {
        aVal = new Date(aVal as Date).getTime();
        bVal = new Date(bVal as Date).getTime();
      } else {
        aVal = String(aVal).toLowerCase();
        bVal = String(bVal).toLowerCase();
      }
      if (aVal < bVal) return sortDir === "asc" ? -1 : 1;
      if (aVal > bVal) return sortDir === "asc" ? 1 : -1;
      return 0;
    });
  }, [listQuery.data, sortField, sortDir]);

  const previewRow = rows.find((r) => r.id === preview) ?? null;
  const confirmRow = rows.find((r) => r.id === confirmDelete) ?? null;

  const toggleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    } else {
      setSortField(field);
      setSortDir("asc");
    }
  };

  const SortIcon = ({ field }: { field: SortField }) => {
    if (sortField !== field) return null;
    return sortDir === "asc" ? (
      <ChevronUp size={12} className="inline ml-1" />
    ) : (
      <ChevronDown size={12} className="inline ml-1" />
    );
  };

  // ── Auth gates ───────────────────────────────────────────────────────────
  if (loading) {
    return (
      <div
        className="min-h-screen flex items-center justify-center"
        style={{ background: "var(--color-background)" }}
      >
        <div
          className="w-8 h-8 rounded-full border-2 border-t-transparent animate-spin"
          style={{ borderColor: "var(--color-gold)" }}
        />
      </div>
    );
  }

  if (!user) {
    return (
      <div
        className="min-h-screen flex flex-col items-center justify-center gap-6 px-4"
        style={{ background: "var(--color-background)" }}
      >
        <Shield size={48} style={{ color: "var(--color-gold)" }} />
        <h1
          className="font-display text-3xl tracking-widest"
          style={{ color: "var(--color-foreground)" }}
        >
          SIGN IN REQUIRED
        </h1>
        <a href={getLoginUrl()} className="btn-outline-gold">
          Sign In
        </a>
      </div>
    );
  }

  if (user.role !== "admin") {
    return (
      <div
        className="min-h-screen flex flex-col items-center justify-center gap-6 px-4"
        style={{ background: "var(--color-background)" }}
      >
        <Shield size={48} style={{ color: "var(--color-destructive)" }} />
        <h1
          className="font-display text-3xl tracking-widest"
          style={{ color: "var(--color-foreground)" }}
        >
          ACCESS DENIED
        </h1>
        <p className="font-sans text-sm" style={{ color: "var(--color-muted-foreground)" }}>
          This page is restricted to administrators.
        </p>
        <button onClick={() => navigate("/")} className="btn-outline-gold">
          Go Home
        </button>
      </div>
    );
  }

  const stats = statsQuery.data;

  return (
    <div
      className="min-h-screen pt-24 pb-20"
      style={{ background: "var(--color-background)" }}
    >
      <div className="container max-w-6xl mx-auto">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 mb-10">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <Shield size={16} style={{ color: "var(--color-gold)" }} />
              <span
                className="font-sans text-xs uppercase tracking-widest"
                style={{ color: "var(--color-gold)" }}
              >
                Admin
              </span>
            </div>
            <h1
              className="font-display text-4xl md:text-5xl tracking-widest"
              style={{ color: "var(--color-foreground)" }}
            >
              CONTACT SUBMISSIONS
            </h1>
            <p
              className="font-sans text-sm mt-2"
              style={{ color: "var(--color-muted-foreground)" }}
            >
              All messages received through the Contact and Speaking inquiry forms.
            </p>
          </div>
          <div className="flex gap-3">
            <button
              onClick={() => navigate("/admin/subscribers")}
              className="btn-outline-gold text-sm px-4 py-2"
            >
              <Mail size={14} /> Subscribers
            </button>
            <button
              onClick={() =>
                downloadCsv(
                  rows as ReturnType<typeof useRows>,
                  `contact-submissions-${new Date().toISOString().slice(0, 10)}.csv`
                )
              }
              className="btn-outline-gold text-sm px-4 py-2"
              disabled={rows.length === 0}
            >
              <Download size={14} /> Export CSV
            </button>
          </div>
        </div>

        <div className="gold-line mb-10" />

        {/* Stats */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-10">
          <StatCard
            icon={InboxIcon}
            label="Total Submissions"
            value={stats?.total ?? "—"}
          />
          <StatCard
            icon={Calendar}
            label="This Month"
            value={stats?.thisMonth ?? "—"}
          />
          <StatCard
            icon={MessageSquare}
            label="This Week"
            value={stats?.thisWeek ?? "—"}
          />
        </div>

        {/* Search */}
        <div className="flex flex-col sm:flex-row gap-3 mb-6">
          <div className="relative flex-1">
            <Search
              size={15}
              className="absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              style={{ color: "var(--color-muted-foreground)" }}
            />
            <input
              type="text"
              placeholder="Search by name, email, subject, or message…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-4 py-2.5 rounded font-sans text-sm border"
              style={{
                background: "var(--color-card)",
                borderColor: "var(--color-border)",
                color: "var(--color-foreground)",
                outline: "none",
              }}
              onFocus={(e) => (e.target.style.borderColor = "var(--color-gold)")}
              onBlur={(e) => (e.target.style.borderColor = "var(--color-border)")}
            />
          </div>
          <span
            className="font-sans text-sm self-center shrink-0"
            style={{ color: "var(--color-muted-foreground)" }}
          >
            {rows.length} result{rows.length !== 1 ? "s" : ""}
          </span>
        </div>

        {/* Table */}
        <div
          className="dark-card overflow-hidden"
          style={{ borderColor: "var(--color-border)" }}
        >
          {listQuery.isLoading ? (
            <div className="flex items-center justify-center py-20">
              <div
                className="w-8 h-8 rounded-full border-2 border-t-transparent animate-spin"
                style={{ borderColor: "var(--color-gold)" }}
              />
            </div>
          ) : rows.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20 gap-4">
              <InboxIcon size={40} style={{ color: "var(--color-muted-foreground)" }} />
              <p className="font-sans text-sm" style={{ color: "var(--color-muted-foreground)" }}>
                {search ? "No submissions match your search." : "No contact submissions yet."}
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full" style={{ borderCollapse: "collapse" }}>
                <thead>
                  <tr style={{ borderBottom: "1px solid var(--color-border)" }}>
                    {(
                      [
                        { key: "name", label: "Name" },
                        { key: "email", label: "Email" },
                        { key: "subject", label: "Subject" },
                        { key: "createdAt", label: "Date" },
                      ] as { key: SortField; label: string }[]
                    ).map(({ key, label }) => (
                      <th
                        key={key}
                        onClick={() => toggleSort(key)}
                        className="text-left px-4 py-3 font-sans text-xs uppercase tracking-widest cursor-pointer select-none transition-colors"
                        style={{ color: "var(--color-muted-foreground)" }}
                        onMouseEnter={(e) =>
                          ((e.target as HTMLElement).style.color = "var(--color-gold)")
                        }
                        onMouseLeave={(e) =>
                          ((e.target as HTMLElement).style.color =
                            "var(--color-muted-foreground)")
                        }
                      >
                        {label}
                        <SortIcon field={key} />
                      </th>
                    ))}
                    <th className="text-left px-4 py-3 font-sans text-xs uppercase tracking-widest"
                      style={{ color: "var(--color-muted-foreground)" }}>
                      Preview
                    </th>
                    <th className="px-4 py-3" />
                  </tr>
                </thead>
                <tbody>
                  {rows.map((row, i) => (
                    <tr
                      key={row.id}
                      style={{
                        borderBottom:
                          i < rows.length - 1 ? "1px solid var(--color-border)" : "none",
                        background: i % 2 === 0 ? "transparent" : "rgba(255,255,255,0.015)",
                      }}
                    >
                      {/* Name */}
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <div
                            className="w-7 h-7 rounded-full flex items-center justify-center font-display text-sm shrink-0"
                            style={{
                              background: "rgba(212,168,67,0.12)",
                              color: "var(--color-gold)",
                            }}
                          >
                            {row.name.charAt(0).toUpperCase()}
                          </div>
                          <span
                            className="font-sans text-sm font-medium"
                            style={{ color: "var(--color-foreground)" }}
                          >
                            {row.name}
                          </span>
                        </div>
                      </td>

                      {/* Email */}
                      <td className="px-4 py-3">
                        <a
                          href={`mailto:${row.email}`}
                          className="font-sans text-sm transition-colors hover:underline"
                          style={{ color: "var(--color-gold-dim)" }}
                        >
                          {row.email}
                        </a>
                      </td>

                      {/* Subject */}
                      <td className="px-4 py-3">
                        <span
                          className="font-sans text-sm"
                          style={{ color: "var(--color-muted-foreground)" }}
                        >
                          {row.subject ?? (
                            <em style={{ opacity: 0.5 }}>No subject</em>
                          )}
                        </span>
                      </td>

                      {/* Date */}
                      <td className="px-4 py-3">
                        <span
                          className="font-sans text-xs"
                          style={{ color: "var(--color-muted-foreground)" }}
                        >
                          {new Date(row.createdAt).toLocaleDateString(undefined, {
                            year: "numeric",
                            month: "short",
                            day: "numeric",
                          })}
                        </span>
                      </td>

                      {/* Preview button */}
                      <td className="px-4 py-3">
                        <button
                          onClick={() => setPreview(row.id)}
                          className="flex items-center gap-1.5 px-3 py-1.5 rounded font-sans text-xs font-medium transition-colors"
                          style={{
                            color: "var(--color-gold)",
                            background: "rgba(212,168,67,0.08)",
                            border: "1px solid rgba(212,168,67,0.2)",
                          }}
                        >
                          <Eye size={12} /> View
                        </button>
                      </td>

                      {/* Delete */}
                      <td className="px-4 py-3">
                        <button
                          onClick={() => setConfirmDelete(row.id)}
                          className="p-1.5 rounded transition-colors"
                          style={{ color: "var(--color-muted-foreground)" }}
                          onMouseEnter={(e) =>
                            ((e.currentTarget as HTMLElement).style.color =
                              "var(--color-destructive)")
                          }
                          onMouseLeave={(e) =>
                            ((e.currentTarget as HTMLElement).style.color =
                              "var(--color-muted-foreground)")
                          }
                          aria-label="Delete submission"
                          title="Delete"
                        >
                          <Trash2 size={14} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Footer note */}
        <p
          className="font-sans text-xs mt-4 text-center"
          style={{ color: "var(--color-muted-foreground)" }}
        >
          Click any row's <strong>View</strong> button to read the full message and reply directly via email.
          Use <strong>Export CSV</strong> to download the current filtered view.
        </p>
      </div>

      {/* Message Preview Modal */}
      {previewRow && (
        <MessageModal submission={previewRow} onClose={() => setPreview(null)} />
      )}

      {/* Delete Confirmation Modal */}
      {confirmRow && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          style={{ background: "rgba(0,0,0,0.75)" }}
          onClick={() => setConfirmDelete(null)}
        >
          <div
            className="dark-card w-full max-w-sm p-8 text-center"
            onClick={(e) => e.stopPropagation()}
          >
            <Trash2 size={32} className="mx-auto mb-4" style={{ color: "var(--color-destructive)" }} />
            <h3
              className="font-display text-xl tracking-widest mb-2"
              style={{ color: "var(--color-foreground)" }}
            >
              DELETE SUBMISSION?
            </h3>
            <p
              className="font-sans text-sm mb-6"
              style={{ color: "var(--color-muted-foreground)" }}
            >
              From <strong style={{ color: "var(--color-foreground)" }}>{confirmRow.name}</strong> — this cannot be undone.
            </p>
            <div className="flex gap-3 justify-center">
              <button
                onClick={() => deleteMutation.mutate({ id: confirmRow.id })}
                disabled={deleteMutation.isPending}
                className="btn-outline-gold text-sm px-5 py-2"
                style={{ background: "var(--color-destructive)" }}
              >
                {deleteMutation.isPending ? "Deleting…" : "Delete"}
              </button>
              <button
                onClick={() => setConfirmDelete(null)}
                className="btn-outline-gold text-sm px-5 py-2"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
