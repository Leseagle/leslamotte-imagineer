import { useState, useMemo } from "react";
import { Link } from "wouter";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import { getLoginUrl } from "@/const";
import {
  Loader2,
  PenSquare,
  Trash2,
  Eye,
  EyeOff,
  Plus,
  Search,
  FileText,
  BookOpen,
  TrendingUp,
  Shield,
  ChevronUp,
  ChevronDown,
  ChevronsUpDown,
  ArrowLeft,
} from "lucide-react";

type Post = {
  id: number;
  title: string;
  slug: string;
  excerpt: string;
  category: string;
  readMinutes: number;
  published: boolean;
  publishedAt: Date;
  createdAt: Date;
  updatedAt: Date;
};

type SortField = "title" | "category" | "published" | "createdAt";
type SortDir = "asc" | "desc";

// ── Stat Card ─────────────────────────────────────────────────────────────────
function StatCard({
  icon: Icon,
  label,
  value,
  color,
}: {
  icon: React.ElementType;
  label: string;
  value: number | string;
  color: string;
}) {
  return (
    <div
      className="rounded-xl p-5 flex items-center gap-4"
      style={{ background: "var(--color-surface)", border: "1px solid var(--color-border)" }}
    >
      <div
        className="w-11 h-11 rounded-full flex items-center justify-center shrink-0"
        style={{ background: `${color}18`, border: `1px solid ${color}40` }}
      >
        <Icon size={20} style={{ color }} />
      </div>
      <div>
        <div className="font-display text-2xl leading-none" style={{ color: "var(--color-foreground)" }}>
          {value}
        </div>
        <div className="font-sans text-xs mt-1" style={{ color: "var(--color-muted-foreground)" }}>
          {label}
        </div>
      </div>
    </div>
  );
}

// ── Sort Icon ─────────────────────────────────────────────────────────────────
function SortIcon({ field, sortField, sortDir }: { field: SortField; sortField: SortField; sortDir: SortDir }) {
  if (sortField !== field) return <ChevronsUpDown size={12} style={{ opacity: 0.4 }} />;
  return sortDir === "asc" ? <ChevronUp size={12} /> : <ChevronDown size={12} />;
}

// ── Delete Confirm Dialog ─────────────────────────────────────────────────────
function DeleteDialog({
  post,
  onConfirm,
  onCancel,
  isPending,
}: {
  post: Post;
  onConfirm: () => void;
  onCancel: () => void;
  isPending: boolean;
}) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ background: "rgba(0,0,0,0.75)" }}
      onClick={onCancel}
    >
      <div
        className="rounded-xl p-6 max-w-md w-full"
        style={{ background: "var(--color-surface)", border: "1px solid var(--color-border)" }}
        onClick={(e) => e.stopPropagation()}
      >
        <h3 className="font-display text-xl mb-2" style={{ color: "var(--color-foreground)" }}>
          Delete Post?
        </h3>
        <p className="font-sans text-sm mb-6" style={{ color: "var(--color-muted-foreground)" }}>
          Are you sure you want to permanently delete{" "}
          <span style={{ color: "var(--color-gold)" }}>"{post.title}"</span>? This cannot be undone.
        </p>
        <div className="flex gap-3 justify-end">
          <button
            onClick={onCancel}
            className="font-sans text-sm px-4 py-2 rounded-lg transition-colors"
            style={{
              background: "transparent",
              border: "1px solid var(--color-border)",
              color: "var(--color-muted-foreground)",
            }}
          >
            Cancel
          </button>
          <button
            onClick={onConfirm}
            disabled={isPending}
            className="font-sans text-sm px-4 py-2 rounded-lg flex items-center gap-2 transition-opacity disabled:opacity-50"
            style={{ background: "oklch(0.38 0.12 10)", color: "#fff" }}
          >
            {isPending && <Loader2 size={14} className="animate-spin" />}
            Delete Post
          </button>
        </div>
      </div>
    </div>
  );
}

// ── Main Component ────────────────────────────────────────────────────────────
export default function AdminBlog() {
  const { user, loading, isAuthenticated } = useAuth();
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState<"all" | "published" | "draft">("all");
  const [sortField, setSortField] = useState<SortField>("createdAt");
  const [sortDir, setSortDir] = useState<SortDir>("desc");
  const [deleteTarget, setDeleteTarget] = useState<Post | null>(null);

  const utils = trpc.useUtils();

  const { data: posts = [], isLoading: listLoading } = trpc.blog.adminList.useQuery(undefined, {
    enabled: isAuthenticated && user?.role === "admin",
  });

  const togglePublish = trpc.blog.adminTogglePublish.useMutation({
    onSuccess: () => utils.blog.adminList.invalidate(),
  });

  const deletePost = trpc.blog.adminDelete.useMutation({
    onSuccess: () => {
      utils.blog.adminList.invalidate();
      setDeleteTarget(null);
    },
  });

  const toggleSort = (field: SortField) => {
    if (sortField === field) setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    else { setSortField(field); setSortDir("asc"); }
  };

  const displayedRows = useMemo(() => {
    let rows = [...(posts as Post[])];
    if (search.trim()) {
      const q = search.toLowerCase();
      rows = rows.filter(
        (p) =>
          p.title.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q) ||
          p.excerpt.toLowerCase().includes(q)
      );
    }
    if (filterStatus === "published") rows = rows.filter((p) => p.published);
    if (filterStatus === "draft") rows = rows.filter((p) => !p.published);
    rows.sort((a, b) => {
      let av: string | number | boolean | Date = a[sortField] ?? "";
      let bv: string | number | boolean | Date = b[sortField] ?? "";
      if (sortField === "createdAt") { av = new Date(av as Date).getTime(); bv = new Date(bv as Date).getTime(); }
      if (av < bv) return sortDir === "asc" ? -1 : 1;
      if (av > bv) return sortDir === "asc" ? 1 : -1;
      return 0;
    });
    return rows;
  }, [posts, search, filterStatus, sortField, sortDir]);

  const stats = useMemo(() => {
    const all = posts as Post[];
    return {
      total: all.length,
      published: all.filter((p) => p.published).length,
      drafts: all.filter((p) => !p.published).length,
    };
  }, [posts]);

  // ── Auth gates ────────────────────────────────────────────────────────────
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: "var(--color-background)" }}>
        <Loader2 size={32} className="animate-spin" style={{ color: "var(--color-gold)" }} />
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-4" style={{ background: "var(--color-background)" }}>
        <Shield size={40} style={{ color: "var(--color-gold)" }} />
        <p className="font-sans" style={{ color: "var(--color-muted-foreground)" }}>Sign in to access the blog admin panel.</p>
        <a href={getLoginUrl()} className="font-sans text-sm px-5 py-2 rounded-lg" style={{ background: "oklch(0.38 0.12 10)", color: "#fff" }}>
          Sign In
        </a>
      </div>
    );
  }

  if (user?.role !== "admin") {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-4" style={{ background: "var(--color-background)" }}>
        <Shield size={40} style={{ color: "oklch(0.65 0.2 25)" }} />
        <p className="font-display text-2xl" style={{ color: "var(--color-foreground)" }}>Access Denied</p>
        <p className="font-sans text-sm" style={{ color: "var(--color-muted-foreground)" }}>This page is restricted to administrators.</p>
        <Link href="/" className="font-sans text-sm" style={{ color: "var(--color-gold)" }}>← Back to site</Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen" style={{ background: "var(--color-background)" }}>
      {/* Header */}
      <div style={{ borderBottom: "1px solid var(--color-border)", background: "var(--color-surface)" }}>
        <div className="max-w-6xl mx-auto px-6 py-5 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link href="/admin/subscribers" className="flex items-center gap-1.5 font-sans text-sm transition-colors hover:opacity-80" style={{ color: "var(--color-muted-foreground)" }}>
              <ArrowLeft size={14} /> Admin
            </Link>
            <span style={{ color: "var(--color-border)" }}>›</span>
            <div className="flex items-center gap-2">
              <BookOpen size={18} style={{ color: "var(--color-gold)" }} />
              <h1 className="font-display text-xl" style={{ color: "var(--color-foreground)" }}>Blog Admin</h1>
            </div>
          </div>
          <Link
            href="/admin/blog/new"
            className="flex items-center gap-2 font-sans text-sm px-4 py-2 rounded-lg transition-opacity hover:opacity-90"
            style={{ background: "var(--color-gold)", color: "oklch(0.06 0.004 60)" }}
          >
            <Plus size={15} /> New Post
          </Link>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-6 py-8 space-y-6">
        {/* Stats */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <StatCard icon={FileText} label="Total Posts" value={stats.total} color="oklch(0.82 0.1 75)" />
          <StatCard icon={Eye} label="Published" value={stats.published} color="oklch(0.65 0.15 145)" />
          <StatCard icon={EyeOff} label="Drafts" value={stats.drafts} color="oklch(0.65 0.1 220)" />
        </div>

        {/* Toolbar */}
        <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between">
          {/* Search */}
          <div className="relative w-full sm:w-72">
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: "var(--color-muted-foreground)" }} />
            <input
              type="text"
              placeholder="Search posts…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-4 py-2 rounded-lg font-sans text-sm outline-none transition-colors"
              style={{
                background: "var(--color-surface)",
                border: "1px solid var(--color-border)",
                color: "var(--color-foreground)",
              }}
            />
          </div>

          {/* Status filter */}
          <div className="flex gap-2">
            {(["all", "published", "draft"] as const).map((status) => (
              <button
                key={status}
                onClick={() => setFilterStatus(status)}
                className="font-sans text-xs px-3 py-1.5 rounded-full capitalize transition-colors"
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
        </div>

        {/* Table */}
        <div className="rounded-xl overflow-hidden" style={{ border: "1px solid var(--color-border)" }}>
          {/* Table Header */}
          <div
            className="grid px-4 py-3 font-sans text-xs uppercase tracking-wider"
            style={{
              gridTemplateColumns: "2.5fr 1fr 1.2fr 80px 100px",
              background: "var(--color-surface)",
              borderBottom: "1px solid var(--color-border)",
              color: "var(--color-muted-foreground)",
            }}
          >
            {(
              [
                { label: "Title", field: "title" },
                { label: "Category", field: "category" },
                { label: "Created", field: "createdAt" },
                { label: "Status", field: "published" },
                { label: "Actions", field: null },
              ] as { label: string; field: SortField | null }[]
            ).map(({ label, field }) => (
              <div
                key={label}
                className={`flex items-center gap-1 ${field ? "cursor-pointer select-none hover:text-[oklch(0.82_0.1_75)]" : ""}`}
                onClick={() => field && toggleSort(field)}
              >
                {label}
                {field && <SortIcon field={field} sortField={sortField} sortDir={sortDir} />}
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
              <BookOpen size={32} style={{ color: "var(--color-muted-foreground)", opacity: 0.4 }} />
              <p className="font-sans text-sm" style={{ color: "var(--color-muted-foreground)" }}>
                {search ? "No posts match your search." : "No posts yet. Create your first post!"}
              </p>
              {!search && (
                <Link href="/admin/blog/new" className="font-sans text-sm px-4 py-2 rounded-lg" style={{ background: "var(--color-gold)", color: "oklch(0.06 0.004 60)" }}>
                  + New Post
                </Link>
              )}
            </div>
          ) : (
            displayedRows.map((post, i) => (
              <div
                key={post.id}
                className="grid items-center px-4 py-3 transition-colors"
                style={{
                  gridTemplateColumns: "2.5fr 1fr 1.2fr 80px 100px",
                  borderBottom: i < displayedRows.length - 1 ? "1px solid var(--color-border)" : "none",
                  background: i % 2 === 0 ? "transparent" : "oklch(0.07 0.003 60 / 0.5)",
                }}
              >
                {/* Title */}
                <div className="pr-3">
                  <div className="font-sans text-sm font-medium truncate" style={{ color: "var(--color-foreground)" }} title={post.title}>
                    {post.title}
                  </div>
                  <div className="font-sans text-xs truncate mt-0.5" style={{ color: "var(--color-muted-foreground)" }}>
                    /{post.slug} · {post.readMinutes} min read
                  </div>
                </div>

                {/* Category */}
                <div>
                  <span
                    className="font-sans text-xs px-2 py-0.5 rounded"
                    style={{
                      background: "oklch(0.82 0.1 75 / 0.08)",
                      border: "1px solid oklch(0.82 0.1 75 / 0.15)",
                      color: "var(--color-gold-dim)",
                    }}
                  >
                    {post.category}
                  </span>
                </div>

                {/* Date */}
                <div className="font-sans text-xs" style={{ color: "var(--color-muted-foreground)" }}>
                  {new Date(post.createdAt).toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" })}
                </div>

                {/* Status */}
                <div>
                  <span
                    className="font-sans text-xs px-2 py-0.5 rounded"
                    style={{
                      background: post.published ? "oklch(0.65 0.15 145 / 0.12)" : "oklch(0.65 0.1 220 / 0.12)",
                      border: `1px solid ${post.published ? "oklch(0.65 0.15 145 / 0.3)" : "oklch(0.65 0.1 220 / 0.3)"}`,
                      color: post.published ? "oklch(0.65 0.15 145)" : "oklch(0.65 0.1 220)",
                    }}
                  >
                    {post.published ? "Live" : "Draft"}
                  </span>
                </div>

                {/* Actions */}
                <div className="flex items-center gap-2">
                  {/* Toggle publish */}
                  <button
                    onClick={() => togglePublish.mutate({ id: post.id, published: !post.published })}
                    disabled={togglePublish.isPending}
                    className="p-1.5 rounded transition-colors hover:opacity-80 disabled:opacity-40"
                    style={{
                      color: post.published ? "oklch(0.65 0.2 25)" : "oklch(0.65 0.15 145)",
                      background: post.published ? "oklch(0.65 0.2 25 / 0.08)" : "oklch(0.65 0.15 145 / 0.08)",
                    }}
                    title={post.published ? "Unpublish" : "Publish"}
                  >
                    {post.published ? <EyeOff size={14} /> : <Eye size={14} />}
                  </button>

                  {/* Edit */}
                  <Link
                    href={`/admin/blog/edit/${post.id}`}
                    className="p-1.5 rounded transition-colors hover:opacity-80"
                    style={{ color: "var(--color-gold)", background: "oklch(0.82 0.1 75 / 0.08)" }}
                    title="Edit post"
                  >
                    <PenSquare size={14} />
                  </Link>

                  {/* Delete */}
                  <button
                    onClick={() => setDeleteTarget(post)}
                    className="p-1.5 rounded transition-colors hover:opacity-80"
                    style={{ color: "oklch(0.65 0.2 25)", background: "oklch(0.65 0.2 25 / 0.08)" }}
                    title="Delete post"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

        {displayedRows.length > 0 && (
          <p className="font-sans text-xs text-center" style={{ color: "var(--color-muted-foreground)" }}>
            Showing {displayedRows.length} of {(posts as Post[]).length} posts
          </p>
        )}
      </div>

      {/* Delete confirmation dialog */}
      {deleteTarget && (
        <DeleteDialog
          post={deleteTarget}
          onConfirm={() => deletePost.mutate({ id: deleteTarget.id })}
          onCancel={() => setDeleteTarget(null)}
          isPending={deletePost.isPending}
        />
      )}
    </div>
  );
}
