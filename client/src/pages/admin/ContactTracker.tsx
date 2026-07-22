import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { Plus, Pencil, Trash2, Search, X, ExternalLink, Download, ChevronUp, ChevronDown, ChevronsUpDown, MessageSquare, Send, Star } from "lucide-react";

type TrackerRow = {
  id: number;
  name: string | null;
  email: string | null;
  company: string | null;
  website: string | null;
  countryOfOrigin: string | null;
  content: string | null;
  contentOptions1: string | null;
  contentOptions2: string | null;
  whereIStand: string | null;
  myActionRequired: string | null;
  cost: string | null;
  priority: boolean | number;
  status: "active" | "follow-up" | "closed";
  respondBy: Date | string | null;
  lastContact: Date | string | null;
  dateEngaged: Date | string | null;
  createdAt: Date;
  updatedAt: Date;
};

type FormData = {
  name: string;
  email: string;
  company: string;
  website: string;
  countryOfOrigin: string;
  content: string;
  contentOptions1: string;
  contentOptions2: string;
  whereIStand: string;
  myActionRequired: string;
  cost: string;
  status: "active" | "follow-up" | "closed";
  respondBy: string;
  lastContact: string;
  dateEngaged: string;
};

const EMPTY_FORM: FormData = {
  name: "",
  email: "",
  company: "",
  website: "",
  countryOfOrigin: "",
  content: "",
  contentOptions1: "",
  contentOptions2: "",
  whereIStand: "",
  myActionRequired: "",
  cost: "",
  status: "active" as "active" | "follow-up" | "closed",
  respondBy: "",
  lastContact: "",
  dateEngaged: "",
};

function exportCSV(rows: TrackerRow[]) {
  const headers = [
    "Name", "Email", "Company", "Website", "Country of Origin",
    "Content", "Content Options 1", "Content Options 2",
    "Where I Stand", "My Action Required", "Cost", "Status",
    "Last Contact", "Respond By", "Date Engaged", "Created At",
  ];
  const escape = (v: unknown) => {
    const s = v == null ? "" : String(v instanceof Date ? v.toLocaleDateString() : v);
    return `"${s.replace(/"/g, '""')}"`;
  };
  const csvRows = [
    headers.map(h => `"${h}"`).join(","),
    ...rows.map(r => [
      r.name, r.email, r.company, r.website, r.countryOfOrigin,
      r.content, r.contentOptions1, r.contentOptions2,
      r.whereIStand, r.myActionRequired, r.cost, r.status,
      r.lastContact, r.respondBy, r.dateEngaged, r.createdAt,
    ].map(escape).join(",")),
  ];
  const blob = new Blob([csvRows.join("\n")], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `contact-tracker-${new Date().toISOString().slice(0, 10)}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

function fmt(d: Date | string | null | undefined) {
  if (!d) return "—";
  try { return new Date(d as string).toLocaleDateString(); } catch { return String(d); }
}
function lastContactAge(d: Date | string | null | undefined): "fresh" | "warn" | "overdue" | "none" {
  if (!d) return "none";
  try {
    const days = (Date.now() - new Date(d as string).getTime()) / (1000 * 60 * 60 * 24);
    if (days > 30) return "overdue";
    if (days > 14) return "warn";
    return "fresh";
  } catch { return "none"; }
}
function truncate(s: string | null | undefined, n = 40) {
  if (!s) return "—";
  return s.length > n ? s.slice(0, n) + "…" : s;
}

export default function ContactTracker() {
  const { user, loading: authLoading } = useAuth();
  const [, setLocation] = useLocation();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | "active" | "follow-up" | "closed">("all");
  const [companyFilter, setCompanyFilter] = useState("all");
  const [countryFilter, setCountryFilter] = useState("all");
  const [sortKey, setSortKey] = useState<keyof TrackerRow | null>("dateEngaged");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("desc");
  const [modalOpen, setModalOpen] = useState(false);
  const [editRow, setEditRow] = useState<TrackerRow | null>(null);
  const [form, setForm] = useState<FormData>(EMPTY_FORM);
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const [notesContactId, setNotesContactId] = useState<number | null>(null);
  const [notesContactName, setNotesContactName] = useState<string>("");
  const [newNote, setNewNote] = useState("");

  const utils = trpc.useUtils();
  const { data: rows = [], isLoading } = trpc.contactTracker.list.useQuery();

  const createMut = trpc.contactTracker.create.useMutation({
    onSuccess: () => { utils.contactTracker.list.invalidate(); setModalOpen(false); toast.success("Contact added"); },
    onError: (e) => toast.error(e.message),
  });
  const updateMut = trpc.contactTracker.update.useMutation({
    onSuccess: () => { utils.contactTracker.list.invalidate(); setModalOpen(false); toast.success("Contact updated"); },
    onError: (e) => toast.error(e.message),
  });
  const { data: notes = [], refetch: refetchNotes } = trpc.contactTracker.listNotes.useQuery(
    { contactId: notesContactId ?? 0 },
    { enabled: notesContactId !== null }
  );
  const togglePriorityMut = trpc.contactTracker.update.useMutation({
    onSuccess: () => utils.contactTracker.list.invalidate(),
    onError: (e) => toast.error(e.message),
  });

  const addNoteMut = trpc.contactTracker.addNote.useMutation({
    onSuccess: () => { refetchNotes(); setNewNote(""); toast.success("Note added"); },
    onError: (e) => toast.error(e.message),
  });
  const deleteNoteMut = trpc.contactTracker.deleteNote.useMutation({
    onSuccess: () => { refetchNotes(); toast.success("Note deleted"); },
    onError: (e) => toast.error(e.message),
  });

  const deleteMut = trpc.contactTracker.delete.useMutation({
    onSuccess: () => { utils.contactTracker.list.invalidate(); setDeleteId(null); toast.success("Contact deleted"); },
    onError: (e) => toast.error(e.message),
  });

  if (authLoading) return <div className="flex items-center justify-center min-h-screen text-white">Loading…</div>;
  if (!user || user.role !== "admin") { setLocation("/"); return null; }

  function handleSort(key: keyof TrackerRow) {
    if (sortKey === key) setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    else { setSortKey(key); setSortDir("asc"); }
  }

  function SortIcon({ col }: { col: keyof TrackerRow }) {
    if (sortKey !== col) return <ChevronsUpDown size={11} className="inline ml-1 opacity-30" />;
    return sortDir === "asc"
      ? <ChevronUp size={11} className="inline ml-1 text-[#c9a84c]" />
      : <ChevronDown size={11} className="inline ml-1 text-[#c9a84c]" />;
  }

  const companies = ["all", ...Array.from(new Set(rows.map((r: TrackerRow) => r.company).filter(Boolean) as string[])).sort()];
  const countries = ["all", ...Array.from(new Set(rows.map((r: TrackerRow) => r.countryOfOrigin).filter(Boolean) as string[])).sort()];

  const filtered = rows.filter((r: TrackerRow) => {
    const q = search.toLowerCase();
    const matchesSearch = !q || [r.name, r.email, r.company, r.countryOfOrigin, r.whereIStand, r.myActionRequired]
      .some((v) => v?.toLowerCase().includes(q));
    const matchesStatus = statusFilter === "all" || r.status === statusFilter;
    const matchesCompany = companyFilter === "all" || r.company === companyFilter;
    const matchesCountry = countryFilter === "all" || r.countryOfOrigin === countryFilter;
    return matchesSearch && matchesStatus && matchesCompany && matchesCountry;
  }).sort((a: TrackerRow, b: TrackerRow) => {
    const ap = a.priority ? 1 : 0;
    const bp = b.priority ? 1 : 0;
    if (ap !== bp) return bp - ap;
    if (!sortKey) return 0;
    const av = a[sortKey];
    const bv = b[sortKey];
    if (av == null && bv == null) return 0;
    if (av == null) return sortDir === "asc" ? 1 : -1;
    if (bv == null) return sortDir === "asc" ? -1 : 1;
    const aStr = av instanceof Date ? av.getTime() : String(av);
    const bStr = bv instanceof Date ? bv.getTime() : String(bv);
    if (typeof aStr === "number" && typeof bStr === "number") {
      return sortDir === "asc" ? aStr - bStr : bStr - aStr;
    }
    // date strings like "2024-01-15" sort lexicographically correctly
    return sortDir === "asc"
      ? String(aStr).localeCompare(String(bStr))
      : String(bStr).localeCompare(String(aStr));
  });

  function openAdd() { setEditRow(null); setForm(EMPTY_FORM); setModalOpen(true); }
  function openEdit(r: TrackerRow) {
    setEditRow(r);
    const toDateStr = (d: Date | string | null | undefined) => {
      if (!d) return "";
      try { return new Date(d as string).toISOString().slice(0, 10); } catch { return ""; }
    };
    setForm({
      name: r.name ?? "",
      email: r.email ?? "",
      company: r.company ?? "",
      website: r.website ?? "",
      countryOfOrigin: r.countryOfOrigin ?? "",
      content: r.content ?? "",
      contentOptions1: r.contentOptions1 ?? "",
      contentOptions2: r.contentOptions2 ?? "",
      whereIStand: r.whereIStand ?? "",
      myActionRequired: r.myActionRequired ?? "",
      cost: r.cost ?? "",
      status: r.status ?? "active",
      respondBy: toDateStr(r.respondBy),
      lastContact: toDateStr(r.lastContact),
      dateEngaged: toDateStr(r.dateEngaged),
    });
    setModalOpen(true);
  }

  function handleSave() {
    const payload = Object.fromEntries(
      Object.entries(form).map(([k, v]) => [k, v === "" ? undefined : v])
    );
    if (editRow) updateMut.mutate({ id: editRow.id, ...payload });
    else createMut.mutate(payload);
  }

  const f = (key: keyof FormData) => (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => setForm((prev) => ({ ...prev, [key]: e.target.value }));

  const isSaving = createMut.isPending || updateMut.isPending;

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-white pb-16 pt-16 md:pt-20">
      {/* Header */}
      <div className="border-b border-white/10 bg-[#111] px-6 py-5 flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-display uppercase tracking-widest text-[#c9a84c]">Contact Tracker</h1>
          <p className="text-white/40 text-sm mt-0.5">{rows.length} record{rows.length !== 1 ? "s" : ""}</p>
        </div>
          <div className="flex items-center gap-3 flex-wrap">
          {/* Status filter */}
          <div className="flex items-center gap-1 bg-white/5 border border-white/10 rounded-md p-1">
            {(["all", "active", "follow-up", "closed"] as const).map((s) => (
              <button
                key={s}
                onClick={() => setStatusFilter(s)}
                className={`px-3 py-1 rounded text-xs font-display uppercase tracking-widest transition-colors ${
                  statusFilter === s
                    ? s === "active" ? "bg-emerald-600/80 text-white" : s === "follow-up" ? "bg-amber-600/80 text-white" : s === "closed" ? "bg-white/20 text-white" : "bg-[#c9a84c] text-black"
                    : "text-white/40 hover:text-white/70"
                }`}
              >
                {s === "all" ? "All" : s.charAt(0).toUpperCase() + s.slice(1)}
              </button>
            ))}
          </div>
          <div className="relative">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-white/30" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search…"
              className="pl-8 w-56 bg-white/5 border-white/10 text-white placeholder:text-white/30 text-sm"
            />
            {search && <button onClick={() => setSearch("")} className="absolute right-2 top-1/2 -translate-y-1/2 text-white/30 hover:text-white"><X size={12} /></button>}
          </div>
          {/* Company filter */}
          <select
            value={companyFilter}
            onChange={(e) => setCompanyFilter(e.target.value)}
            className="bg-white/5 border border-white/10 text-white/70 rounded-md px-3 py-2 text-xs font-display uppercase tracking-widest cursor-pointer hover:border-white/30 transition-colors"
          >
            {companies.map((c) => (
              <option key={c} value={c} className="bg-[#111] text-white normal-case tracking-normal">
                {c === "all" ? "All Companies" : c}
              </option>
            ))}
          </select>
          {/* Country filter */}
          <select
            value={countryFilter}
            onChange={(e) => setCountryFilter(e.target.value)}
            className="bg-white/5 border border-white/10 text-white/70 rounded-md px-3 py-2 text-xs font-display uppercase tracking-widest cursor-pointer hover:border-white/30 transition-colors"
          >
            {countries.map((c) => (
              <option key={c} value={c} className="bg-[#111] text-white normal-case tracking-normal">
                {c === "all" ? "All Countries" : c}
              </option>
            ))}
          </select>
          <Button
            onClick={() => exportCSV(filtered)}
            variant="outline"
            className="border-white/20 text-white/60 hover:text-white hover:border-white/40 bg-transparent gap-2 text-xs uppercase tracking-widest font-display"
          >
            <Download size={14} /> Download CSV
          </Button>

        </div>
      </div>

      {/* Summary Dashboard */}
      {!isLoading && rows.length > 0 && (() => {
        const totalActive = rows.filter((r: TrackerRow) => r.status === "active").length;
        const totalFollowUp = rows.filter((r: TrackerRow) => r.status === "follow-up").length;
        const totalOverdue = rows.filter((r: TrackerRow) => lastContactAge(r.lastContact) === "overdue").length;
        const totalPriority = rows.filter((r: TrackerRow) => r.priority).length;
        const totalAll = rows.length;
        return (
          <div className="px-6 pt-5 pb-2 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
            <div className="bg-white/5 border border-white/10 rounded-xl px-4 py-4 flex flex-col gap-1 cursor-pointer hover:border-white/30 transition-colors" onClick={() => { setStatusFilter("all"); setCompanyFilter("all"); setCountryFilter("all"); setSearch(""); }} title="Clear all filters">
              <span className="text-white/40 text-xs uppercase tracking-widest font-display">Total</span>
              <span className="text-3xl font-display text-white">{totalAll}</span>
              <span className="text-white/30 text-xs">click to reset filters</span>
            </div>
            <div className="bg-emerald-950/40 border border-emerald-800/30 rounded-xl px-4 py-4 flex flex-col gap-1 cursor-pointer hover:border-emerald-600/50 transition-colors" onClick={() => { setStatusFilter("active"); setCompanyFilter("all"); setCountryFilter("all"); setSearch(""); }} title="Filter by Active">
              <span className="text-emerald-400/70 text-xs uppercase tracking-widest font-display">Active</span>
              <span className="text-3xl font-display text-emerald-400">{totalActive}</span>
              <span className="text-emerald-400/40 text-xs">contacts</span>
            </div>
            <div className="bg-amber-950/40 border border-amber-800/30 rounded-xl px-4 py-4 flex flex-col gap-1 cursor-pointer hover:border-amber-600/50 transition-colors" onClick={() => { setStatusFilter("follow-up"); setCompanyFilter("all"); setCountryFilter("all"); setSearch(""); }} title="Filter by Follow-up">
              <span className="text-amber-400/70 text-xs uppercase tracking-widest font-display">Follow-up</span>
              <span className="text-3xl font-display text-amber-400">{totalFollowUp}</span>
              <span className="text-amber-400/40 text-xs">contacts</span>
            </div>
            <div className="bg-red-950/40 border border-red-800/30 rounded-xl px-4 py-4 flex flex-col gap-1">
              <span className="text-red-400/70 text-xs uppercase tracking-widest font-display">Overdue</span>
              <span className="text-3xl font-display text-red-400">{totalOverdue}</span>
              <span className="text-red-400/40 text-xs">no contact &gt;30 days</span>
            </div>
            <div className="bg-[#c9a84c]/10 border border-[#c9a84c]/20 rounded-xl px-4 py-4 flex flex-col gap-1">
              <span className="text-[#c9a84c]/70 text-xs uppercase tracking-widest font-display flex items-center gap-1"><Star size={10} className="fill-[#c9a84c] text-[#c9a84c]" /> Priority</span>
              <span className="text-3xl font-display text-[#c9a84c]">{totalPriority}</span>
              <span className="text-[#c9a84c]/40 text-xs">starred contacts</span>
            </div>
          </div>
        );
      })()}

      {/* Table */}
      <div className="px-4 pt-4 overflow-x-auto">
        {isLoading ? (
          <div className="text-center text-white/40 py-20">Loading…</div>
        ) : filtered.length === 0 ? (
          <div className="text-center text-white/30 py-20">
            {search ? "No contacts match your search." : "No contacts yet. Click \"Add Contact\" to get started."}
          </div>
        ) : (
          <table className="w-full text-sm border-collapse min-w-[1200px]">
            <thead>
              <tr className="border-b border-white/10 text-white/40 text-xs tracking-widest uppercase">
                {([
                  ["name", "Name"],
                  ["email", "Email"],
                  ["company", "Company"],
                  ["countryOfOrigin", "Country"],
                  ["lastContact", "Last Contact"],
                  ["respondBy", "Respond By"],
                  ["dateEngaged", "Date Engaged"],
                  ["cost", "Cost"],
                  ["whereIStand", "Where I Stand"],
                  ["myActionRequired", "Action Required"],
                  ["status", "Status"],
                ] as [keyof TrackerRow, string][]).map(([key, label]) => (
                  <th
                    key={key}
                    className="text-left py-3 px-3 font-normal cursor-pointer select-none hover:text-white/70 transition-colors whitespace-nowrap"
                    onClick={() => handleSort(key)}
                  >
                    {label}<SortIcon col={key} />
                  </th>
                ))}
                <th className="text-left py-3 px-3 font-normal">Website</th>
                <th className="py-3 px-3 font-normal text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((r: TrackerRow) => (
                <tr key={r.id} className="border-b border-white/5 hover:bg-white/[0.03] transition-colors">
                  <td className="py-3 px-3">
                    <div className="flex items-center gap-2">
                      <button onClick={() => togglePriorityMut.mutate({ id: r.id, priority: !r.priority })} title={r.priority ? "Remove priority" : "Mark as priority"} className="flex-shrink-0 transition-colors">
                        <Star size={14} className={r.priority ? "fill-[#c9a84c] text-[#c9a84c]" : "text-white/20 hover:text-[#c9a84c]/60"} />
                      </button>
                      <span className={`font-medium ${r.priority ? "text-[#c9a84c]" : "text-white"}`}>{r.name || "—"}</span>
                    </div>
                  </td>
                  <td className="py-3 px-3 text-white/60">{r.email || "—"}</td>
                  <td className="py-3 px-3 text-white/60">{r.company || "—"}</td>
                  <td className="py-3 px-3 text-white/60">{r.countryOfOrigin || "—"}</td>
                  <td className="py-3 px-3">
                    {(() => {
                      const age = lastContactAge(r.lastContact);
                      if (age === "none") return <span className="text-white/30">—</span>;
                      if (age === "overdue") return (
                        <span className="inline-flex items-center gap-1.5 text-red-400 font-medium" title="No contact in over 30 days">
                          <span className="w-1.5 h-1.5 rounded-full bg-red-400 inline-block" />
                          {fmt(r.lastContact)}
                        </span>
                      );
                      if (age === "warn") return (
                        <span className="inline-flex items-center gap-1.5 text-amber-400" title="No contact in over 14 days">
                          <span className="w-1.5 h-1.5 rounded-full bg-amber-400 inline-block" />
                          {fmt(r.lastContact)}
                        </span>
                      );
                      return <span className="text-emerald-400">{fmt(r.lastContact)}</span>;
                    })()}
                  </td>
                  <td className="py-3 px-3">
                    {r.respondBy ? (
                      <Badge variant="outline" className="border-[#c9a84c]/50 text-[#c9a84c] text-xs">{fmt(r.respondBy)}</Badge>
                    ) : "—"}
                  </td>
                  <td className="py-3 px-3 text-white/60">{fmt(r.dateEngaged)}</td>
                  <td className="py-3 px-3 text-[#c9a84c]">{r.cost || "—"}</td>
                  <td className="py-3 px-3 text-white/60 max-w-[160px]">{truncate(r.whereIStand)}</td>
                  <td className="py-3 px-3 text-white/60 max-w-[160px]">{truncate(r.myActionRequired)}</td>
                  <td className="py-3 px-3">
                    <select
                      value={r.status}
                      onChange={(e) => updateMut.mutate({ id: r.id, status: e.target.value as "active" | "follow-up" | "closed" })}
                      className={`text-xs font-display uppercase tracking-widest rounded px-2 py-1 border-0 cursor-pointer ${
                        r.status === "active" ? "bg-emerald-600/20 text-emerald-400" :
                        r.status === "follow-up" ? "bg-amber-600/20 text-amber-400" :
                        "bg-white/10 text-white/50"
                      }`}
                    >
                      <option value="active">Active</option>
                      <option value="follow-up">Follow-up</option>
                      <option value="closed">Closed</option>
                    </select>
                  </td>
                  <td className="py-3 px-3">
                    {r.website ? (
                      <a href={r.website} target="_blank" rel="noopener noreferrer" className="text-[#c9a84c]/70 hover:text-[#c9a84c] flex items-center gap-1 text-xs">
                        <ExternalLink size={11} /> Link
                      </a>
                    ) : "—"}
                  </td>
                  <td className="py-3 px-3 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <button onClick={() => { setNotesContactId(r.id); setNotesContactName(r.name ?? "Contact"); }} className="text-white/40 hover:text-blue-400 transition-colors" title="Notes"><MessageSquare size={14} /></button>
                      <button onClick={() => openEdit(r)} className="text-white/40 hover:text-[#c9a84c] transition-colors" title="Edit"><Pencil size={14} /></button>
                      <button onClick={() => setDeleteId(r.id)} className="text-white/40 hover:text-red-400 transition-colors" title="Delete"><Trash2 size={14} /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Floating Action Button */}
      <button
        onClick={openAdd}
        title="Add Contact"
        className="fixed bottom-8 right-8 z-40 flex items-center gap-2 bg-[#c9a84c] hover:bg-[#e0be6e] text-black font-display uppercase tracking-widest text-xs px-5 py-3.5 rounded-full shadow-lg shadow-[#c9a84c]/30 transition-all hover:scale-105 active:scale-95"
      >
        <Plus size={16} />
        <span>Add Contact</span>
      </button>

      {/* Add / Edit Modal */}
      <Dialog open={modalOpen} onOpenChange={setModalOpen}>
        <DialogContent className="bg-[#111] border-white/10 text-white max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="font-display uppercase tracking-widest text-[#c9a84c]">
              {editRow ? "Edit Contact" : "Add Contact"}
            </DialogTitle>
          </DialogHeader>

          <div className="grid grid-cols-2 gap-4 py-2">
            {/* Row 1 */}
            <div className="space-y-1">
              <Label className="text-white/60 text-xs uppercase tracking-widest">Name</Label>
              <Input value={form.name ?? ""} onChange={f("name")} className="bg-white/5 border-white/10 text-white" placeholder="Full name" />
            </div>
            <div className="space-y-1">
              <Label className="text-white/60 text-xs uppercase tracking-widest">Email</Label>
              <Input value={form.email ?? ""} onChange={f("email")} className="bg-white/5 border-white/10 text-white" placeholder="email@example.com" type="email" />
            </div>
            {/* Row 2 */}
            <div className="space-y-1">
              <Label className="text-white/60 text-xs uppercase tracking-widest">Company</Label>
              <Input value={form.company ?? ""} onChange={f("company")} className="bg-white/5 border-white/10 text-white" placeholder="Company name" />
            </div>
            <div className="space-y-1">
              <Label className="text-white/60 text-xs uppercase tracking-widest">Country of Origin</Label>
              <Input value={form.countryOfOrigin ?? ""} onChange={f("countryOfOrigin")} className="bg-white/5 border-white/10 text-white" placeholder="e.g. USA" />
            </div>
            {/* Row 3 */}
            <div className="space-y-1 col-span-2">
              <Label className="text-white/60 text-xs uppercase tracking-widest">Website</Label>
              <Input value={form.website ?? ""} onChange={f("website")} className="bg-white/5 border-white/10 text-white" placeholder="https://…" />
            </div>
            {/* Dates row */}
            <div className="space-y-1">
              <Label className="text-white/60 text-xs uppercase tracking-widest">Last Contact</Label>
              <Input value={form.lastContact ?? ""} onChange={f("lastContact")} className="bg-white/5 border-white/10 text-white" type="date" />
            </div>
            <div className="space-y-1">
              <Label className="text-white/60 text-xs uppercase tracking-widest">Respond By</Label>
              <Input value={form.respondBy ?? ""} onChange={f("respondBy")} className="bg-white/5 border-white/10 text-white" type="date" />
            </div>
            <div className="space-y-1">
              <Label className="text-white/60 text-xs uppercase tracking-widest">Date Engaged</Label>
              <Input value={form.dateEngaged ?? ""} onChange={f("dateEngaged")} className="bg-white/5 border-white/10 text-white" type="date" />
            </div>
            <div className="space-y-1">
              <Label className="text-white/60 text-xs uppercase tracking-widest">Cost</Label>
              <Input value={form.cost ?? ""} onChange={f("cost")} className="bg-white/5 border-white/10 text-white" placeholder="e.g. $500" />
            </div>
            <div className="space-y-1">
              <Label className="text-white/60 text-xs uppercase tracking-widest">Status</Label>
              <select
                value={form.status}
                onChange={(e) => setForm(prev => ({ ...prev, status: e.target.value as "active" | "follow-up" | "closed" }))}
                className="w-full bg-white/5 border border-white/10 text-white rounded-md px-3 py-2 text-sm"
              >
                <option value="active">Active</option>
                <option value="follow-up">Follow-up</option>
                <option value="closed">Closed</option>
              </select>
            </div>
            {/* Text areas */}
            <div className="space-y-1 col-span-2">
              <Label className="text-white/60 text-xs uppercase tracking-widest">Content</Label>
              <Textarea value={form.content ?? ""} onChange={f("content")} className="bg-white/5 border-white/10 text-white resize-none" rows={3} placeholder="Content description…" />
            </div>
            <div className="space-y-1 col-span-2">
              <Label className="text-white/60 text-xs uppercase tracking-widest">Content Included / Options (1)</Label>
              <Textarea value={form.contentOptions1 ?? ""} onChange={f("contentOptions1")} className="bg-white/5 border-white/10 text-white resize-none" rows={2} placeholder="First set of content options…" />
            </div>
            <div className="space-y-1 col-span-2">
              <Label className="text-white/60 text-xs uppercase tracking-widest">Content Included / Options (2)</Label>
              <Textarea value={form.contentOptions2 ?? ""} onChange={f("contentOptions2")} className="bg-white/5 border-white/10 text-white resize-none" rows={2} placeholder="Second set of content options…" />
            </div>
            <div className="space-y-1 col-span-2">
              <Label className="text-white/60 text-xs uppercase tracking-widest">Where I Stand</Label>
              <Textarea value={form.whereIStand ?? ""} onChange={f("whereIStand")} className="bg-white/5 border-white/10 text-white resize-none" rows={2} placeholder="Current status / position…" />
            </div>
            <div className="space-y-1 col-span-2">
              <Label className="text-white/60 text-xs uppercase tracking-widest">My Action Required</Label>
              <Textarea value={form.myActionRequired ?? ""} onChange={f("myActionRequired")} className="bg-white/5 border-white/10 text-white resize-none" rows={2} placeholder="Next steps / actions needed…" />
            </div>
          </div>

          <DialogFooter className="gap-2 pt-2">
            <Button variant="outline" onClick={() => setModalOpen(false)} className="border-white/10 text-white/60 hover:text-white bg-transparent">Cancel</Button>
            <Button onClick={handleSave} disabled={isSaving} className="bg-[#c9a84c] hover:bg-[#e0be6e] text-black font-display tracking-widest uppercase text-xs">
              {isSaving ? "Saving…" : editRow ? "Save Changes" : "Add Contact"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Notes Panel */}
      <Dialog open={notesContactId !== null} onOpenChange={() => { setNotesContactId(null); setNewNote(""); }}>
        <DialogContent className="bg-[#111] border-white/10 text-white max-w-lg max-h-[90vh] flex flex-col">
          <DialogHeader>
            <DialogTitle className="font-display uppercase tracking-widest text-blue-400 flex items-center gap-2">
              <MessageSquare size={16} /> Notes — {notesContactName}
            </DialogTitle>
          </DialogHeader>

          {/* Add note form */}
          <div className="flex gap-2 py-2">
            <Textarea
              value={newNote}
              onChange={(e) => setNewNote(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && (e.metaKey || e.ctrlKey) && newNote.trim() && notesContactId !== null) {
                  addNoteMut.mutate({ contactId: notesContactId, note: newNote.trim() });
                }
              }}
              placeholder="Add a note… (Ctrl+Enter to submit)"
              className="bg-white/5 border-white/10 text-white resize-none flex-1"
              rows={3}
            />
            <Button
              onClick={() => notesContactId !== null && newNote.trim() && addNoteMut.mutate({ contactId: notesContactId, note: newNote.trim() })}
              disabled={addNoteMut.isPending || !newNote.trim()}
              className="bg-blue-600 hover:bg-blue-500 text-white self-end px-3"
            >
              <Send size={14} />
            </Button>
          </div>

          {/* Notes history */}
          <div className="flex-1 overflow-y-auto space-y-3 py-2 min-h-0">
            {notes.length === 0 ? (
              <p className="text-white/30 text-sm text-center py-8">No notes yet. Add the first one above.</p>
            ) : (
              notes.map((n: { id: number; note: string; createdAt: Date | string }) => (
                <div key={n.id} className="bg-white/5 rounded-lg px-4 py-3 group relative">
                  <p className="text-white/80 text-sm whitespace-pre-wrap leading-relaxed">{n.note}</p>
                  <div className="flex items-center justify-between mt-2">
                    <span className="text-white/30 text-xs">
                      {new Date(n.createdAt as string).toLocaleString()}
                    </span>
                    <button
                      onClick={() => deleteNoteMut.mutate({ id: n.id })}
                      className="text-white/20 hover:text-red-400 transition-colors opacity-0 group-hover:opacity-100"
                      title="Delete note"
                    >
                      <Trash2 size={12} />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </DialogContent>
      </Dialog>

      {/* Delete Confirm */}
      <Dialog open={deleteId !== null} onOpenChange={() => setDeleteId(null)}>
        <DialogContent className="bg-[#111] border-white/10 text-white max-w-sm">
          <DialogHeader>
            <DialogTitle className="font-display uppercase tracking-widest text-red-400">Delete Contact</DialogTitle>
          </DialogHeader>
          <p className="text-white/60 text-sm">Are you sure you want to permanently delete this contact record? This cannot be undone.</p>
          <DialogFooter className="gap-2 pt-2">
            <Button variant="outline" onClick={() => setDeleteId(null)} className="border-white/10 text-white/60 hover:text-white bg-transparent">Cancel</Button>
            <Button onClick={() => deleteId !== null && deleteMut.mutate({ id: deleteId })} disabled={deleteMut.isPending} className="bg-red-600 hover:bg-red-500 text-white">
              {deleteMut.isPending ? "Deleting…" : "Delete"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
