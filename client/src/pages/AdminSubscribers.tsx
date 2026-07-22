import { useState, useMemo } from "react";
import { Link } from "wouter";
import {
  Users,
  UserCheck,
  UserX,
  TrendingUp,
  Search,
  Download,
  RefreshCw,
  ChevronUp,
  ChevronDown,
  ArrowLeft,
  Shield,
  ToggleLeft,
  ToggleRight,
  Loader2,
  AlertCircle,
  Trash2,
  AlertTriangle,
  X,
} from "lucide-react";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import { getLoginUrl } from "@/const";

// ── Types ──────────────────────────────────────────────────────────────────
type Subscriber = {
  id: number;
  email: string;
  firstName: string | null;
  source: string | null;
  active: boolean;
  marketingConsent: boolean;
  createdAt: Date;
};

type SortField = "email" | "firstName" | "source" | "createdAt" | "active";
type SortDir = "asc" | "desc";

// ── CSV export helper ──────────────────────────────────────────────────────
function exportToCSV(subscribers: Subscriber[]) {
  const header = ["ID", "Email", "First Name", "Source", "Status", "Marketing Consent", "Subscribed At"];
  const rows = subscribers.map((s) => [
    s.id,
    s.email,
    s.firstName ?? "",
    s.source ?? "",
    s.active ? "Active" : "Inactive",
    s.marketingConsent ? "Yes" : "No",
    new Date(s.createdAt).toISOString(),
  ]);

  const csvContent = [header, ...rows]
    .map((row) =>
      row
        .map((cell) => {
          const str = String(cell);
          // Escape cells that contain commas, quotes, or newlines
          if (str.includes(",") || str.includes('"') || str.includes("\n")) {
            return `"${str.replace(/"/g, '""')}"`;
          }
          return str;
        })
        .join(",")
    )
    .join("\n");

  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `imagineer-subscribers-${new Date().toISOString().slice(0, 10)}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

// ── Stat Card ──────────────────────────────────────────────────────────────
function StatCard({
  icon: Icon,
  label,
  value,
  accent,
}: {
  icon: React.ElementType;
  label: string;
  value: number | string;
  accent?: string;
}) {
  return (
    <div
      className="rounded-xl p-5 flex items-center gap-4"
      style={{
        background: "var(--color-card)",
        border: "1px solid var(--color-border)",
      }}
    >
      <div
        className="w-11 h-11 rounded-full flex items-center justify-center shrink-0"
        style={{
          background: accent ? `${accent}18` : "oklch(0.82 0.1 75 / 0.1)",
          border: `1px solid ${accent ?? "oklch(0.82 0.1 75 / 0.3)"}`,
        }}
      >
        <Icon size={20} style={{ color: accent ?? "var(--color-gold)" }} />
      </div>
      <div>
        <div
          className="font-display text-2xl leading-none"
          style={{ color: accent ?? "var(--color-gold)" }}
        >
          {value}
        </div>
        <div className="font-sans text-xs mt-1" style={{ color: "var(--color-muted-foreground)" }}>
          {label}
        </div>
      </div>
    </div>
  );
}

// ── Main Component ─────────────────────────────────────────────────────────
export default function AdminSubscribers() {
  const { user, isAuthenticated, loading: authLoading } = useAuth();

  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [sortField, setSortField] = useState<SortField>("createdAt");
  const [sortDir, setSortDir] = useState<SortDir>("desc");
  const [filterStatus, setFilterStatus] = useState<"all" | "active" | "inactive">("all");

  // Debounce search
  const handleSearchChange = (val: string) => {
    setSearch(val);
    clearTimeout((window as any).__searchTimer);
    (window as any).__searchTimer = setTimeout(() => setDebouncedSearch(val), 300);
  };

  const utils = trpc.useUtils();

  const { data: stats, isLoading: statsLoading } = trpc.newsletter.adminStats.useQuery(
    undefined,
    { enabled: isAuthenticated && user?.role === "admin" }
  );

  const { data: subscribers = [], isLoading: listLoading, refetch } = trpc.newsletter.adminList.useQuery(
    { search: debouncedSearch || undefined },
    { enabled: isAuthenticated && user?.role === "admin" }
  );

  const deactivate = trpc.newsletter.adminDeactivate.useMutation({
    onSuccess: () => {
      utils.newsletter.adminList.invalidate();
      utils.newsletter.adminStats.invalidate();
    },
  });

  const reactivate = trpc.newsletter.adminReactivate.useMutation({
    onSuccess: () => {
      utils.newsletter.adminList.invalidate();
      utils.newsletter.adminStats.invalidate();
    },
  });

  const [deleteTarget, setDeleteTarget] = useState<Subscriber | null>(null);
  const deleteMutation = trpc.newsletter.adminDelete.useMutation({
    onSuccess: () => {
      utils.newsletter.adminList.invalidate();
      utils.newsletter.adminStats.invalidate();
      setDeleteTarget(null);
    },
  });

  // Client-side sort + filter
  const displayedRows = useMemo(() => {
    let rows = [...(subscribers as Subscriber[])];

    // Status filter
    if (filterStatus === "active") rows = rows.filter((r) => r.active);
    if (filterStatus === "inactive") rows = rows.filter((r) => !r.active);

    // Sort
    rows.sort((a, b) => {
      let av: string | number | boolean | Date = a[sortField] ?? "";
      let bv: string | number | boolean | Date = b[sortField] ?? "";
      if (sortField === "createdAt") {
        av = new Date(av as Date).getTime();
        bv = new Date(bv as Date).getTime();
      }
      if (av < bv) return sortDir === "asc" ? -1 : 1;
      if (av > bv) return sortDir === "asc" ? 1 : -1;
      return 0;
    });

    return rows;
  }, [subscribers, sortField, sortDir, filterStatus]);

  const toggleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    } else {
      setSortField(field);
      setSortDir("asc");
    }
  };

  const SortIcon = ({ field }: { field: SortField }) => {
    if (sortField !== field)
      return <ChevronUp size={12} style={{ opacity: 0.3 }} />;
    return sortDir === "asc" ? <ChevronUp size={12} /> : <ChevronDown size={12} />;
  };

  // ── Auth guards ────────────────────────────────────────────────────────
  if (authLoading) {
    return (
      <div
        className="min-h-screen pt-20 flex items-center justify-center"
        style={{ background: "var(--color-background)" }}
      >
        <Loader2 size={32} className="animate-spin" style={{ color: "var(--color-gold)" }} />
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div
        className="min-h-screen pt-20 flex items-center justify-center"
        style={{ background: "var(--color-background)" }}
      >
        <div className="text-center">
          <Shield size={40} className="mx-auto mb-4" style={{ color: "var(--color-gold)" }} />
          <h2 className="font-display text-2xl mb-3" style={{ color: "var(--color-foreground)" }}>
            SIGN IN REQUIRED
          </h2>
          <a href={getLoginUrl()} className="btn-outline-gold inline-flex">
            Sign In
          </a>
        </div>
      </div>
    );
  }

  if (user?.role !== "admin") {
    return (
      <div
        className="min-h-screen pt-20 flex items-center justify-center"
        style={{ background: "var(--color-background)" }}
      >
        <div className="text-center max-w-sm">
          <AlertCircle size={40} className="mx-auto mb-4" style={{ color: "oklch(0.65 0.2 25)" }} />
          <h2 className="font-display text-2xl mb-3" style={{ color: "var(--color-foreground)" }}>
            ACCESS DENIED
          </h2>
          <p className="font-sans text-sm mb-6" style={{ color: "var(--color-muted-foreground)" }}>
            This page is restricted to site administrators.
          </p>
          <Link href="/" className="btn-outline-gold inline-flex">
            Back to Home
          </Link>
        </div>
      </div>
    );
  }

  // ── Admin UI ───────────────────────────────────────────────────────────
  return (
    <div className="min-h-screen pt-20" style={{ background: "var(--color-background)" }}>
      {/* Header */}
      <section
        className="py-10 border-b"
        style={{
          background:
            "linear-gradient(135deg, oklch(0.09 0.005 60) 0%, oklch(0.07 0.004 60) 100%)",
          borderColor: "var(--color-border)",
        }}
      >
        <div className="container">
          <Link
            href="/"
            className="inline-flex items-center gap-2 font-sans text-xs mb-4 transition-colors"
            style={{ color: "var(--color-muted-foreground)" }}
          >
            <ArrowLeft size={14} /> Back to Site
          </Link>
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <Shield size={16} style={{ color: "var(--color-gold)" }} />
                <span className="gold-badge" style={{ fontSize: "0.6rem" }}>Admin Panel</span>
              </div>
              <h1
                className="font-display"
                style={{ fontSize: "clamp(1.8rem, 4vw, 3rem)", color: "var(--color-foreground)" }}
              >
                NEWSLETTER{" "}
                <span style={{ color: "var(--color-gold)" }}>SUBSCRIBERS</span>
              </h1>
            </div>
            <div className="flex items-center gap-3">
              <button
                onClick={() => refetch()}
                className="flex items-center gap-2 px-4 py-2 rounded-lg font-sans text-xs transition-all"
                style={{
                  background: "oklch(0.82 0.1 75 / 0.08)",
                  border: "1px solid oklch(0.82 0.1 75 / 0.2)",
                  color: "var(--color-gold)",
                }}
              >
                <RefreshCw size={13} /> Refresh
              </button>
              <button
                onClick={() => exportToCSV(displayedRows)}
                disabled={displayedRows.length === 0}
                className="flex items-center gap-2 px-4 py-2 rounded-lg font-sans text-xs font-semibold tracking-wide transition-all disabled:opacity-40 disabled:cursor-not-allowed"
                style={{
                  background: "oklch(0.38 0.12 10)",
                  border: "1px solid oklch(0.45 0.12 10)",
                  color: "oklch(0.95 0.005 75)",
                }}
                onMouseEnter={(e) => {
                  if (displayedRows.length > 0)
                    (e.currentTarget as HTMLButtonElement).style.background = "oklch(0.44 0.13 10)";
                }}
                onMouseLeave={(e) => {
                  (e.currentTarget as HTMLButtonElement).style.background = "oklch(0.38 0.12 10)";
                }}
              >
                <Download size={13} /> Export CSV ({displayedRows.length})
              </button>
            </div>
          </div>
        </div>
      </section>

      <div className="container py-10 space-y-8">
        {/* Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard
            icon={Users}
            label="Total Subscribers"
            value={statsLoading ? "—" : (stats?.total ?? 0)}
          />
          <StatCard
            icon={UserCheck}
            label="Active"
            value={statsLoading ? "—" : (stats?.active ?? 0)}
            accent="oklch(0.65 0.15 145)"
          />
          <StatCard
            icon={UserX}
            label="Inactive"
            value={statsLoading ? "—" : (stats?.inactive ?? 0)}
            accent="oklch(0.65 0.2 25)"
          />
          <StatCard
            icon={TrendingUp}
            label="This Month"
            value={statsLoading ? "—" : (stats?.thisMonth ?? 0)}
            accent="oklch(0.7 0.15 220)"
          />
        </div>

        {/* Toolbar */}
        <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center">
          {/* Search */}
          <div className="relative flex-1 max-w-sm">
            <Search
              size={14}
              className="absolute left-3 top-1/2 -translate-y-1/2"
              style={{ color: "var(--color-muted-foreground)" }}
            />
            <input
              type="text"
              placeholder="Search by email or name…"
              value={search}
              onChange={(e) => handleSearchChange(e.target.value)}
              className="w-full pl-9 pr-4 py-2.5 rounded-lg font-sans text-sm outline-none transition-all"
              style={{
                background: "var(--color-card)",
                border: "1px solid var(--color-border)",
                color: "var(--color-foreground)",
              }}
              onFocus={(e) => {
                e.currentTarget.style.borderColor = "oklch(0.82 0.1 75 / 0.5)";
              }}
              onBlur={(e) => {
                e.currentTarget.style.borderColor = "var(--color-border)";
              }}
            />
          </div>

          {/* Status filter */}
          <div className="flex items-center gap-1 rounded-lg p-1" style={{ background: "var(--color-card)", border: "1px solid var(--color-border)" }}>
            {(["all", "active", "inactive"] as const).map((status) => (
              <button
                key={status}
                onClick={() => setFilterStatus(status)}
                className="px-3 py-1.5 rounded font-sans text-xs font-medium capitalize transition-all"
                style={{
                  background: filterStatus === status ? "oklch(0.82 0.1 75 / 0.15)" : "transparent",
                  color: filterStatus === status ? "var(--color-gold)" : "var(--color-muted-foreground)",
                  border: filterStatus === status ? "1px solid oklch(0.82 0.1 75 / 0.3)" : "1px solid transparent",
                }}
              >
                {status}
              </button>
            ))}
          </div>

          <p className="font-sans text-xs ml-auto" style={{ color: "var(--color-muted-foreground)" }}>
            {displayedRows.length} result{displayedRows.length !== 1 ? "s" : ""}
          </p>
        </div>

        {/* Table */}
        <div
          className="rounded-xl overflow-hidden"
          style={{ border: "1px solid var(--color-border)" }}
        >
          {/* Table header */}
          <div
            className="grid font-sans text-xs font-semibold tracking-widest uppercase px-4 py-3"
            style={{
              gridTemplateColumns: "2fr 1.2fr 1fr 1.2fr 80px 80px",
              background: "oklch(0.08 0.004 60)",
              borderBottom: "1px solid var(--color-border)",
              color: "var(--color-muted-foreground)",
            }}
          >
            {(
              [
                { label: "Email", field: "email" },
                { label: "First Name", field: "firstName" },
                { label: "Source", field: "source" },
                { label: "Subscribed", field: "createdAt" },
                { label: "Status", field: "active" },
                { label: "Marketing", field: null },
                { label: "Action", field: null },
              ] as { label: string; field: SortField | null }[]
            ).map(({ label, field }) => (
              <div
                key={label}
                className={`flex items-center gap-1 ${field ? "cursor-pointer select-none hover:text-[oklch(0.82_0.1_75)]" : ""}`}
                onClick={() => field && toggleSort(field)}
              >
                {label}
                {field && <SortIcon field={field} />}
              </div>
            ))}
          </div>

          {/* Rows */}
          {listLoading ? (
            <div className="flex items-center justify-center py-16">
              <Loader2 size={24} className="animate-spin" style={{ color: "var(--color-gold)" }} />
            </div>
          ) : displayedRows.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 gap-3">
              <Users size={32} style={{ color: "var(--color-muted-foreground)", opacity: 0.4 }} />
              <p className="font-sans text-sm" style={{ color: "var(--color-muted-foreground)" }}>
                {search ? "No subscribers match your search." : "No subscribers yet."}
              </p>
            </div>
          ) : (
            displayedRows.map((sub, i) => (
              <div
                key={sub.id}
                className="grid items-center px-4 py-3 transition-colors"
                style={{
                  gridTemplateColumns: "2fr 1.2fr 1fr 1.2fr 80px 80px 80px",
                  borderBottom:
                    i < displayedRows.length - 1 ? "1px solid var(--color-border)" : "none",
                  background: i % 2 === 0 ? "transparent" : "oklch(0.07 0.003 60 / 0.5)",
                  opacity: sub.active ? 1 : 0.55,
                }}
              >
                {/* Email */}
                <div
                  className="font-sans text-sm truncate pr-3"
                  style={{ color: "var(--color-foreground)" }}
                  title={sub.email}
                >
                  {sub.email}
                </div>

                {/* First Name */}
                <div
                  className="font-sans text-sm truncate pr-3"
                  style={{ color: "var(--color-muted-foreground)" }}
                >
                  {sub.firstName || <span style={{ opacity: 0.4 }}>—</span>}
                </div>

                {/* Source */}
                <div>
                  <span
                    className="font-sans text-xs px-2 py-0.5 rounded"
                    style={{
                      background: "oklch(0.82 0.1 75 / 0.08)",
                      border: "1px solid oklch(0.82 0.1 75 / 0.15)",
                      color: "var(--color-gold-dim)",
                    }}
                  >
                    {sub.source || "footer"}
                  </span>
                </div>

                {/* Date */}
                <div className="font-sans text-xs" style={{ color: "var(--color-muted-foreground)" }}>
                  {new Date(sub.createdAt).toLocaleDateString(undefined, {
                    year: "numeric",
                    month: "short",
                    day: "numeric",
                  })}
                </div>

                {/* Status badge */}
                <div>
                  <span
                    className="font-sans text-xs px-2 py-0.5 rounded"
                    style={{
                      background: sub.active
                        ? "oklch(0.65 0.15 145 / 0.12)"
                        : "oklch(0.65 0.2 25 / 0.12)",
                      border: `1px solid ${sub.active ? "oklch(0.65 0.15 145 / 0.3)" : "oklch(0.65 0.2 25 / 0.3)"}`,
                      color: sub.active ? "oklch(0.65 0.15 145)" : "oklch(0.65 0.2 25)",
                    }}
                  >
                    {sub.active ? "Active" : "Inactive"}
                  </span>
                </div>

                {/* Marketing consent badge */}
                <div>
                  <span
                    className="font-sans text-xs px-2 py-0.5 rounded"
                    style={{
                      background: sub.marketingConsent
                        ? "oklch(0.82 0.1 75 / 0.1)"
                        : "oklch(0.5 0.004 60 / 0.15)",
                      border: `1px solid ${sub.marketingConsent ? "oklch(0.82 0.1 75 / 0.3)" : "oklch(0.5 0.004 60 / 0.2)"}`,
                      color: sub.marketingConsent ? "var(--color-gold)" : "var(--color-muted-foreground)",
                    }}
                    title={sub.marketingConsent ? "Opted in to marketing emails" : "Has not opted in to marketing emails"}
                  >
                    {sub.marketingConsent ? "Opted In" : "No"}
                  </span>
                </div>

                {/* Toggle action */}
                <div className="flex items-center gap-2">
                  <button
                    onClick={() =>
                      sub.active
                        ? deactivate.mutate({ id: sub.id })
                        : reactivate.mutate({ id: sub.id })
                    }
                    disabled={deactivate.isPending || reactivate.isPending}
                    className="flex items-center gap-1 font-sans text-xs transition-colors disabled:opacity-40"
                    style={{
                      color: sub.active ? "oklch(0.65 0.2 25)" : "oklch(0.65 0.15 145)",
                    }}
                    title={sub.active ? "Deactivate subscriber" : "Reactivate subscriber"}
                  >
                    {sub.active ? (
                      <>
                        <ToggleRight size={15} /> Off
                      </>
                    ) : (
                      <>
                        <ToggleLeft size={15} /> On
                      </>
                    )}
                  </button>
                  <button
                    onClick={() => setDeleteTarget(sub)}
                    className="p-1 rounded transition-colors"
                    style={{ color: "oklch(0.45 0.05 0)" }}
                    onMouseEnter={(e) => (e.currentTarget.style.color = "oklch(0.65 0.2 25)")}
                    onMouseLeave={(e) => (e.currentTarget.style.color = "oklch(0.45 0.05 0)")}
                    title="Permanently delete subscriber"
                  >
                    <Trash2 size={13} />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Export note */}
        <p className="font-sans text-xs text-center" style={{ color: "var(--color-muted-foreground)", opacity: 0.6 }}>
          CSV export includes all currently displayed rows based on active search and filter.
          Timestamps are in ISO 8601 UTC format.
        </p>
      </div>

      {/* Delete Confirmation Dialog */}
      {deleteTarget && (
        <div
          className="fixed inset-0 z-[200] flex items-center justify-center p-4"
          style={{ background: "rgba(0,0,0,0.7)" }}
          onClick={() => setDeleteTarget(null)}
        >
          <div
            className="rounded-2xl p-8 max-w-sm w-full"
            style={{ background: "var(--color-card)", border: "1px solid var(--color-border)" }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-full flex items-center justify-center" style={{ background: "oklch(0.65 0.2 25 / 0.15)", border: "1px solid oklch(0.65 0.2 25 / 0.3)" }}>
                <AlertTriangle size={20} style={{ color: "oklch(0.65 0.2 25)" }} />
              </div>
              <h3 className="font-display text-lg" style={{ color: "var(--color-foreground)" }}>CONFIRM DELETE</h3>
              <button onClick={() => setDeleteTarget(null)} className="ml-auto" style={{ color: "var(--color-muted-foreground)" }}>
                <X size={18} />
              </button>
            </div>
            <p className="font-sans text-sm mb-2" style={{ color: "var(--color-muted-foreground)" }}>
              Permanently delete this subscriber?
            </p>
            <p className="font-sans text-sm font-semibold mb-6" style={{ color: "var(--color-foreground)" }}>
              {deleteTarget.email}
            </p>
            <p className="font-sans text-xs mb-6" style={{ color: "oklch(0.65 0.2 25)" }}>
              This action cannot be undone.
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setDeleteTarget(null)}
                className="flex-1 py-2.5 rounded-lg font-sans text-sm transition-all"
                style={{ background: "var(--color-secondary)", color: "var(--color-secondary-foreground)", border: "1px solid var(--color-border)" }}
              >
                Cancel
              </button>
              <button
                onClick={() => deleteMutation.mutate({ id: deleteTarget.id })}
                disabled={deleteMutation.isPending}
                className="flex-1 py-2.5 rounded-lg font-sans text-sm font-semibold transition-all disabled:opacity-50"
                style={{ background: "oklch(0.38 0.12 10)", color: "oklch(0.95 0.005 75)", border: "1px solid oklch(0.45 0.12 10)" }}
              >
                {deleteMutation.isPending ? "Deleting…" : "Delete Permanently"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
