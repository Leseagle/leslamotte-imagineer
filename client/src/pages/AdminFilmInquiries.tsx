import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import { useLocation } from "wouter";
import { Film, Search, Trash2, ExternalLink, Mail, Building2, Globe, Flag, AlertTriangle } from "lucide-react";

function StatCard({ label, value, highlight }: { label: string; value: number; highlight?: boolean }) {
  return (
    <div className={`border bg-[#0f0f0f] p-6 ${highlight ? "border-[#c9a84c]/40" : "border-[#c9a84c]/20"}`}>
      <div
        className="font-display mb-1"
        style={{
          fontSize: "clamp(1.8rem,4vw,2.8rem)",
          color: highlight ? "#c9a84c" : "white",
        }}
      >
        {value}
      </div>
      <div className="text-white/60 text-sm">{label}</div>
    </div>
  );
}

export default function AdminFilmInquiries() {
  const { user, loading: authLoading } = useAuth();
  const [, navigate] = useLocation();
  const [search, setSearch] = useState("");
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const [preview, setPreview] = useState<number | null>(null);
  const [filterPriority, setFilterPriority] = useState(false);

  const utils = trpc.useUtils();

  const { data: stats } = trpc.filmInquiry.adminStats.useQuery(undefined, {
    enabled: user?.role === "admin",
  });

  const { data: inquiries, isLoading } = trpc.filmInquiry.adminList.useQuery(
    { search: search || undefined },
    { enabled: user?.role === "admin" }
  );

  const deleteMutation = trpc.filmInquiry.adminDelete.useMutation({
    onSuccess: () => {
      utils.filmInquiry.adminList.invalidate();
      utils.filmInquiry.adminStats.invalidate();
      setDeleteId(null);
    },
  });

  const togglePriority = trpc.filmInquiry.adminTogglePriority.useMutation({
    // Optimistic update
    onMutate: async ({ id, priority }) => {
      await utils.filmInquiry.adminList.cancel();
      const prev = utils.filmInquiry.adminList.getData({ search: search || undefined });
      utils.filmInquiry.adminList.setData({ search: search || undefined }, (old) =>
        old?.map((inq) => (inq.id === id ? { ...inq, priority } : inq))
      );
      return { prev };
    },
    onError: (_err, _vars, ctx) => {
      if (ctx?.prev) {
        utils.filmInquiry.adminList.setData({ search: search || undefined }, ctx.prev);
      }
    },
    onSettled: () => {
      utils.filmInquiry.adminList.invalidate();
    },
  });

  if (authLoading) {
    return (
      <div className="min-h-screen bg-[#0a0a0a] flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-[#c9a84c]/30 border-t-[#c9a84c] rounded-full animate-spin" />
      </div>
    );
  }

  if (!user || user.role !== "admin") {
    navigate("/");
    return null;
  }

  // Apply client-side priority filter
  const displayed = filterPriority
    ? (inquiries ?? []).filter((i) => i.priority)
    : (inquiries ?? []);

  const priorityCount = (inquiries ?? []).filter((i) => i.priority).length;
  const previewItem = inquiries?.find((i) => i.id === preview);

  function exportCSV() {
    if (!inquiries) return;
    const header = "ID,Priority,First Name,Last Name,Company,Email,Website,Message,Date";
    const rows = inquiries.map((i) =>
      [
        i.id,
        i.priority ? "YES" : "NO",
        `"${(i.firstName ?? "").replace(/"/g, '""')}"`,
        `"${(i.lastName ?? "").replace(/"/g, '""')}"`,
        `"${(i.company ?? "").replace(/"/g, '""')}"`,
        `"${(i.email ?? "").replace(/"/g, '""')}"`,
        `"${(i.website ?? "").replace(/"/g, '""')}"`,
        `"${(i.message ?? "").replace(/"/g, '""')}"`,
        new Date(i.createdAt).toISOString(),
      ].join(",")
    );
    const blob = new Blob([[header, ...rows].join("\n")], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `film-inquiries-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-white">
      {/* Header */}
      <div className="border-b border-[#c9a84c]/15 bg-[#0d0d0d] px-6 py-8">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-3 mb-1">
              <Film size={20} className="text-[#c9a84c]" />
              <h1 className="font-display text-white uppercase text-2xl tracking-wide">Film Inquiries</h1>
            </div>
            <p className="text-white/40 text-sm">Film Adaptation Inquiry — Imagineer Your Future</p>
          </div>
          <button
            onClick={exportCSV}
            className="inline-flex items-center gap-2 border border-[#c9a84c]/40 text-[#c9a84c] text-xs tracking-widest uppercase px-5 py-2.5 hover:border-[#c9a84c] hover:bg-[#c9a84c]/10 transition-colors"
          >
            Export CSV
          </button>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 py-10">
        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-10">
          <StatCard label="Total Inquiries" value={stats?.total ?? 0} />
          <StatCard label="This Month" value={stats?.thisMonth ?? 0} />
          <StatCard label="This Week" value={stats?.thisWeek ?? 0} />
          <StatCard label="Priority" value={priorityCount} highlight />
        </div>

        {/* Search + Priority filter */}
        <div className="flex flex-wrap items-center gap-3 mb-6">
          <div className="relative flex-1 max-w-md">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-white/30" />
            <input
              type="text"
              placeholder="Search by name, email, or company…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-[#111] border border-[#c9a84c]/20 text-white placeholder-white/25 pl-9 pr-4 py-2.5 text-sm focus:outline-none focus:border-[#c9a84c]/50 transition-colors"
            />
          </div>

          <button
            onClick={() => setFilterPriority((f) => !f)}
            className={`inline-flex items-center gap-2 text-xs tracking-widest uppercase px-4 py-2.5 border transition-colors ${
              filterPriority
                ? "border-red-500/60 bg-red-900/20 text-red-400"
                : "border-[#c9a84c]/20 text-white/50 hover:border-[#c9a84c]/40 hover:text-white/80"
            }`}
          >
            <Flag size={12} />
            {filterPriority ? `Priority Only (${priorityCount})` : "Show Priority Only"}
          </button>

          {(search || filterPriority) && (
            <button
              onClick={() => { setSearch(""); setFilterPriority(false); }}
              className="text-white/40 hover:text-white text-xs uppercase tracking-widest transition-colors"
            >
              Clear
            </button>
          )}
        </div>

        {/* Priority banner */}
        {priorityCount > 0 && !filterPriority && (
          <div className="flex items-center gap-3 border border-red-800/40 bg-red-950/20 px-4 py-3 mb-6 text-sm">
            <AlertTriangle size={15} className="text-red-400 shrink-0" />
            <span className="text-red-300">
              <strong>{priorityCount}</strong> {priorityCount === 1 ? "inquiry needs" : "inquiries need"} urgent follow-up.
            </span>
            <button
              onClick={() => setFilterPriority(true)}
              className="ml-auto text-red-400 hover:text-red-300 text-xs uppercase tracking-widest transition-colors"
            >
              View Priority
            </button>
          </div>
        )}

        {/* Table */}
        {isLoading ? (
          <div className="flex justify-center py-20">
            <div className="w-8 h-8 border-2 border-[#c9a84c]/30 border-t-[#c9a84c] rounded-full animate-spin" />
          </div>
        ) : !displayed.length ? (
          <div className="text-center py-20 border border-[#c9a84c]/10 bg-[#0d0d0d]">
            <Film size={40} className="text-[#c9a84c]/30 mx-auto mb-4" />
            <p className="text-white/30 text-sm">
              {filterPriority ? "No priority inquiries." : search ? "No inquiries match your search." : "No film inquiries yet."}
            </p>
          </div>
        ) : (
          <div className="border border-[#c9a84c]/15 overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-[#c9a84c]/15 bg-[#0f0f0f]">
                  <th className="px-3 py-3 text-left text-[#c9a84c] text-xs tracking-[0.15em] uppercase font-medium w-10">
                    <Flag size={12} />
                  </th>
                  {["Name", "Company", "Email", "Website", "Date", "Actions"].map((h) => (
                    <th key={h} className="px-4 py-3 text-left text-[#c9a84c] text-xs tracking-[0.15em] uppercase font-medium">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {displayed.map((inq, idx) => (
                  <tr
                    key={inq.id}
                    className={`border-b border-[#c9a84c]/08 hover:bg-[#c9a84c]/04 transition-colors cursor-pointer ${
                      inq.priority
                        ? "bg-red-950/10 border-l-2 border-l-red-500/50"
                        : idx % 2 === 0
                        ? "bg-[#0a0a0a]"
                        : "bg-[#0d0d0d]"
                    }`}
                    onClick={() => setPreview(inq.id)}
                  >
                    {/* Priority toggle */}
                    <td className="px-3 py-3" onClick={(e) => e.stopPropagation()}>
                      <button
                        onClick={() => togglePriority.mutate({ id: inq.id, priority: !inq.priority })}
                        title={inq.priority ? "Remove priority" : "Mark as priority"}
                        className={`p-1.5 rounded transition-colors ${
                          inq.priority
                            ? "text-red-400 hover:text-red-300 bg-red-900/20 hover:bg-red-900/30"
                            : "text-white/20 hover:text-[#c9a84c]/60 hover:bg-[#c9a84c]/08"
                        }`}
                      >
                        <Flag size={13} fill={inq.priority ? "currentColor" : "none"} />
                      </button>
                    </td>

                    <td className="px-4 py-3 text-white font-medium">
                      <div className="flex items-center gap-2">
                        {inq.priority && (
                          <span className="inline-block w-1.5 h-1.5 rounded-full bg-red-400 shrink-0" />
                        )}
                        {inq.firstName} {inq.lastName}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-white/50">
                      {inq.company ? (
                        <span className="flex items-center gap-1">
                          <Building2 size={11} className="text-[#c9a84c]/50" />
                          {inq.company}
                        </span>
                      ) : (
                        <span className="text-white/20">—</span>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <a
                        href={`mailto:${inq.email}`}
                        onClick={(e) => e.stopPropagation()}
                        className="text-[#c9a84c] hover:text-[#e0be6e] flex items-center gap-1 transition-colors"
                      >
                        <Mail size={11} />
                        {inq.email}
                      </a>
                    </td>
                    <td className="px-4 py-3">
                      {inq.website ? (
                        <a
                          href={inq.website}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={(e) => e.stopPropagation()}
                          className="text-white/50 hover:text-white flex items-center gap-1 transition-colors"
                        >
                          <Globe size={11} />
                          <span className="truncate max-w-[120px] inline-block">
                            {inq.website.replace(/^https?:\/\//, "")}
                          </span>
                          <ExternalLink size={10} />
                        </a>
                      ) : (
                        <span className="text-white/20">—</span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-white/40 text-xs whitespace-nowrap">
                      {new Date(inq.createdAt).toLocaleDateString()}
                    </td>
                    <td className="px-4 py-3" onClick={(e) => e.stopPropagation()}>
                      <button
                        onClick={() => setDeleteId(inq.id)}
                        className="text-white/30 hover:text-red-400 transition-colors p-1"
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

      {/* Preview modal */}
      {previewItem && (
        <div
          className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4"
          onClick={() => setPreview(null)}
        >
          <div
            className="bg-[#0f0f0f] border max-w-lg w-full p-8 relative"
            style={{
              borderColor: previewItem.priority ? "rgba(239,68,68,0.4)" : "rgba(201,168,76,0.3)",
            }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Corner accents */}
            <div className="absolute -top-2 -left-2 w-6 h-6 border-t-2 border-l-2 border-[#c9a84c]" />
            <div className="absolute -top-2 -right-2 w-6 h-6 border-t-2 border-r-2 border-[#c9a84c]" />
            <div className="absolute -bottom-2 -left-2 w-6 h-6 border-b-2 border-l-2 border-[#c9a84c]" />
            <div className="absolute -bottom-2 -right-2 w-6 h-6 border-b-2 border-r-2 border-[#c9a84c]" />

            {/* Priority badge */}
            {previewItem.priority && (
              <div className="flex items-center gap-2 bg-red-900/30 border border-red-700/40 text-red-300 text-xs tracking-widest uppercase px-3 py-1.5 rounded-full w-fit mb-4">
                <Flag size={11} fill="currentColor" />
                Urgent Follow-Up
              </div>
            )}

            <div className="text-[#c9a84c] text-xs tracking-[0.2em] uppercase mb-2">Film Inquiry</div>
            <h3 className="font-display text-white text-xl uppercase tracking-wide mb-6">
              {previewItem.firstName} {previewItem.lastName}
            </h3>

            <div className="space-y-3 text-sm mb-6">
              {previewItem.company && (
                <div className="flex gap-3">
                  <span className="text-[#c9a84c]/60 w-20 shrink-0">Company</span>
                  <span className="text-white/80">{previewItem.company}</span>
                </div>
              )}
              <div className="flex gap-3">
                <span className="text-[#c9a84c]/60 w-20 shrink-0">Email</span>
                <a href={`mailto:${previewItem.email}`} className="text-[#c9a84c] hover:underline">
                  {previewItem.email}
                </a>
              </div>
              {previewItem.website && (
                <div className="flex gap-3">
                  <span className="text-[#c9a84c]/60 w-20 shrink-0">Website</span>
                  <a
                    href={previewItem.website}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[#c9a84c] hover:underline flex items-center gap-1"
                  >
                    {previewItem.website} <ExternalLink size={10} />
                  </a>
                </div>
              )}
              <div className="flex gap-3">
                <span className="text-[#c9a84c]/60 w-20 shrink-0">Date</span>
                <span className="text-white/60">{new Date(previewItem.createdAt).toLocaleString()}</span>
              </div>
              {previewItem.message && (
                <div className="pt-3 border-t border-[#c9a84c]/10">
                  <div className="text-[#c9a84c]/60 text-xs uppercase tracking-widest mb-2">Message</div>
                  <p className="text-white/70 leading-relaxed whitespace-pre-wrap">{previewItem.message}</p>
                </div>
              )}
            </div>

            <div className="flex flex-wrap gap-3">
              <a
                href={`mailto:${previewItem.email}?subject=Re: Film Adaptation Inquiry`}
                className="flex-1 inline-flex items-center justify-center gap-2 bg-[#5c1a1a] text-white text-xs tracking-widest uppercase px-4 py-3 hover:bg-[#7a2222] transition-colors"
              >
                <Mail size={13} />
                Reply
              </a>
              <button
                onClick={() => {
                  togglePriority.mutate({ id: previewItem.id, priority: !previewItem.priority });
                  setPreview(null);
                }}
                className={`inline-flex items-center gap-2 text-xs tracking-widest uppercase px-4 py-3 border transition-colors ${
                  previewItem.priority
                    ? "border-red-700/50 text-red-400 hover:bg-red-900/20"
                    : "border-[#c9a84c]/30 text-[#c9a84c] hover:bg-[#c9a84c]/10"
                }`}
              >
                <Flag size={12} fill={previewItem.priority ? "currentColor" : "none"} />
                {previewItem.priority ? "Remove Priority" : "Mark Priority"}
              </button>
              <button
                onClick={() => setPreview(null)}
                className="border border-white/20 text-white/60 text-xs tracking-widest uppercase px-4 py-3 hover:border-white/40 transition-colors"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete confirmation */}
      {deleteId !== null && (
        <div
          className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4"
          onClick={() => setDeleteId(null)}
        >
          <div
            className="bg-[#0f0f0f] border border-red-900/40 max-w-sm w-full p-8 text-center"
            onClick={(e) => e.stopPropagation()}
          >
            <Trash2 size={32} className="text-red-400 mx-auto mb-4" />
            <h3 className="font-display text-white text-xl uppercase mb-3">Delete Inquiry?</h3>
            <p className="text-white/40 text-sm mb-6">This action cannot be undone.</p>
            <div className="flex gap-3 justify-center">
              <button
                onClick={() => deleteMutation.mutate({ id: deleteId })}
                disabled={deleteMutation.isPending}
                className="bg-red-900 text-white text-xs tracking-widest uppercase px-6 py-3 hover:bg-red-800 disabled:opacity-50 transition-colors"
              >
                {deleteMutation.isPending ? "Deleting…" : "Delete"}
              </button>
              <button
                onClick={() => setDeleteId(null)}
                className="border border-white/20 text-white/60 text-xs tracking-widest uppercase px-6 py-3 hover:border-white/40 transition-colors"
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
