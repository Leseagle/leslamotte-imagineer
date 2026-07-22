import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import { toast } from "sonner";
import {
  Plus, Pencil, Trash2, Download, Search, X, Star, Lock,
  ChevronUp, ChevronDown, ChevronsUpDown,
} from "lucide-react";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

// ── Types ──────────────────────────────────────────────────────────────────
type Contact = {
  id: number;
  name: string | null;
  email: string | null;
  website: string | null;
  company: string | null;
  countryOfOrigin: string | null;
  content: string | null;
  contentOptions1: string | null;
  contentOptions2: string | null;
  whereIStand: string | null;
  myActionRequired: string | null;
  cost: string | null;
  lastContact: string | null;
  respondBy: string | null;
  dateEngaged: string | null;
  createdAt: string | Date;
};

type SortKey = "name" | "email" | "company" | "countryOfOrigin" | "lastContact" | "respondBy" | "dateEngaged";
type SortDir = "asc" | "desc";

const EMPTY_FORM = {
  name: "", email: "", website: "", company: "", countryOfOrigin: "",
  content: "", contentOptions1: "", contentOptions2: "",
  whereIStand: "", myActionRequired: "", cost: "",
  lastContact: "", respondBy: "", dateEngaged: "",
};

// ── Date color coding ──────────────────────────────────────────────────────
function dateColor(dateStr: string | null) {
  if (!dateStr) return null;
  const d = new Date(dateStr);
  if (isNaN(d.getTime())) return null;
  const diffDays = (Date.now() - d.getTime()) / 86400000;
  if (diffDays <= 14) return "text-green-400";
  if (diffDays <= 30) return "text-amber-400";
  return "text-red-400 font-bold";
}

function dateDot(dateStr: string | null) {
  if (!dateStr) return <span className="text-white/20">—</span>;
  const d = new Date(dateStr);
  if (isNaN(d.getTime())) return <span className="text-white/40">{dateStr}</span>;
  const diffDays = (Date.now() - d.getTime()) / 86400000;
  let dotClass = "bg-gray-500";
  let textClass = "text-white/60";
  if (diffDays <= 14) { dotClass = "bg-green-400"; textClass = "text-green-400"; }
  else if (diffDays <= 30) { dotClass = "bg-amber-400"; textClass = "text-amber-400"; }
  else { dotClass = "bg-red-400"; textClass = "text-red-400 font-bold"; }
  return (
    <span className={`flex items-center gap-1.5 ${textClass}`}>
      <span className={`w-2 h-2 rounded-full shrink-0 ${dotClass}`} />
      {dateStr}
    </span>
  );
}

// ── Sort helper ────────────────────────────────────────────────────────────
function sortContacts(list: Contact[], key: SortKey, dir: SortDir) {
  return [...list].sort((a, b) => {
    const av = (a[key] ?? "") as string;
    const bv = (b[key] ?? "") as string;
    return dir === "asc" ? av.localeCompare(bv) : bv.localeCompare(av);
  });
}

// ── CSV export ─────────────────────────────────────────────────────────────
function exportCSV(contacts: Contact[]) {
  const headers = [
    "Name","Email","Website","Company","Country","Content","Options 1","Options 2",
    "Where I Stand","My Action Required","Cost","Last Contact","Respond By","Date Engaged",
  ];
  const esc = (v: string | null) => `"${(v ?? "").replace(/"/g, '""')}"`;
  const rows = contacts.map(c => [
    esc(c.name), esc(c.email), esc(c.website), esc(c.company), esc(c.countryOfOrigin),
    esc(c.content), esc(c.contentOptions1), esc(c.contentOptions2),
    esc(c.whereIStand), esc(c.myActionRequired), esc(c.cost),
    esc(c.lastContact), esc(c.respondBy), esc(c.dateEngaged),
  ].join(","));
  const csv = [headers.join(","), ...rows].join("\n");
  const blob = new Blob([csv], { type: "text/csv" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `private-contacts-${new Date().toISOString().slice(0, 10)}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

// ── SortIcon ───────────────────────────────────────────────────────────────
function SortIcon({ col, sortKey, sortDir }: { col: SortKey; sortKey: SortKey; sortDir: SortDir }) {
  if (col !== sortKey) return <ChevronsUpDown size={12} className="text-white/20 ml-1" />;
  return sortDir === "asc"
    ? <ChevronUp size={12} className="text-[#c9a84c] ml-1" />
    : <ChevronDown size={12} className="text-[#c9a84c] ml-1" />;
}

// ── Main Page ──────────────────────────────────────────────────────────────
export default function PrivateContactsPage() {
  const { user, loading } = useAuth();
  const utils = trpc.useUtils();

  const { data: contacts = [], isLoading } = trpc.privateContacts.list.useQuery();

  const createMutation = trpc.privateContacts.create.useMutation({
    onSuccess: () => { utils.privateContacts.list.invalidate(); toast.success("Contact added"); setModalOpen(false); },
    onError: (e) => toast.error(e.message),
  });
  const updateMutation = trpc.privateContacts.update.useMutation({
    onSuccess: () => { utils.privateContacts.list.invalidate(); toast.success("Contact updated"); setModalOpen(false); },
    onError: (e) => toast.error(e.message),
  });
  const deleteMutation = trpc.privateContacts.delete.useMutation({
    onSuccess: () => { utils.privateContacts.list.invalidate(); toast.success("Contact deleted"); setDeleteTarget(null); },
    onError: (e) => toast.error(e.message),
  });

  // ── UI state ──────────────────────────────────────────────────────────────
  const [search, setSearch] = useState("");
  const [sortKey, setSortKey] = useState<SortKey>("name");
  const [sortDir, setSortDir] = useState<SortDir>("asc");
  const [modalOpen, setModalOpen] = useState(false);
  const [editContact, setEditContact] = useState<Contact | null>(null);
  const [form, setForm] = useState({ ...EMPTY_FORM });
  const [deleteTarget, setDeleteTarget] = useState<Contact | null>(null);

  // ── Auth guard ────────────────────────────────────────────────────────────
  if (loading || isLoading) {
    return (
      <div className="min-h-screen bg-[#0a0a0a] flex items-center justify-center">
        <div className="text-white/40 font-display uppercase tracking-widest text-sm animate-pulse">Loading…</div>
      </div>
    );
  }
  if (!user || user.role !== "admin") {
    return (
      <div className="min-h-screen bg-[#0a0a0a] flex items-center justify-center px-6">
        <div className="text-center">
          <h1 className="text-white font-display text-xl uppercase tracking-widest mb-2">Access Denied</h1>
          <p className="text-white/40 text-sm">Administrator access required.</p>
        </div>
      </div>
    );
  }

  // ── Filter + sort ─────────────────────────────────────────────────────────
  const q = search.toLowerCase();
  const filtered = contacts.filter(c =>
    !q ||
    (c.name ?? "").toLowerCase().includes(q) ||
    (c.email ?? "").toLowerCase().includes(q) ||
    (c.company ?? "").toLowerCase().includes(q) ||
    (c.countryOfOrigin ?? "").toLowerCase().includes(q)
  );
  const sorted = sortContacts(filtered, sortKey, sortDir);

  const toggleSort = (key: SortKey) => {
    if (sortKey === key) setSortDir(d => d === "asc" ? "desc" : "asc");
    else { setSortKey(key); setSortDir("asc"); }
  };

  // ── Modal helpers ─────────────────────────────────────────────────────────
  const openAdd = () => {
    setEditContact(null);
    setForm({ ...EMPTY_FORM });
    setModalOpen(true);
  };
  const openEdit = (c: Contact) => {
    setEditContact(c);
    setForm({
      name: c.name ?? "", email: c.email ?? "", website: c.website ?? "",
      company: c.company ?? "", countryOfOrigin: c.countryOfOrigin ?? "",
      content: c.content ?? "", contentOptions1: c.contentOptions1 ?? "",
      contentOptions2: c.contentOptions2 ?? "", whereIStand: c.whereIStand ?? "",
      myActionRequired: c.myActionRequired ?? "", cost: c.cost ?? "",
      lastContact: c.lastContact ?? "", respondBy: c.respondBy ?? "",
      dateEngaged: c.dateEngaged ?? "",
    });
    setModalOpen(true);
  };
  const handleSave = () => {
    if (editContact) {
      updateMutation.mutate({ id: editContact.id, ...form });
    } else {
      createMutation.mutate(form);
    }
  };
  const f = (k: keyof typeof EMPTY_FORM) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setForm(prev => ({ ...prev, [k]: e.target.value }));

  const isPending = createMutation.isPending || updateMutation.isPending;

  return (
    <div className="min-h-screen bg-[#0a0a0a] pt-20 pb-24 px-4">
      <div className="max-w-7xl mx-auto">

        {/* ── Header ──────────────────────────────────────────────────────── */}
        <div className="flex items-start justify-between mb-6 gap-4 flex-wrap">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <Lock size={14} className="text-[#c9a84c]" />
              <span className="text-[#c9a84c] text-xs font-display uppercase tracking-[0.25em]">Admin · Private</span>
            </div>
            <h1 className="text-white font-display text-3xl uppercase tracking-widest">Private Contacts</h1>
            <p className="text-white/40 text-sm mt-1">Confidential contact database — admin only.</p>
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            <button
              onClick={() => exportCSV(sorted)}
              className="flex items-center gap-2 px-4 py-2 border border-white/20 text-white/60 hover:text-white hover:border-white/40 rounded-lg text-xs font-display uppercase tracking-widest transition-colors"
            >
              <Download size={13} /> Export CSV
            </button>
            <button
              onClick={openAdd}
              className="flex items-center gap-2 px-5 py-2.5 bg-[#c9a84c] hover:bg-[#e0be6e] text-black font-display text-xs uppercase tracking-[0.2em] rounded-lg transition-colors"
            >
              <Plus size={14} /> Add Contact
            </button>
          </div>
        </div>

        {/* ── Summary cards ────────────────────────────────────────────────── */}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mb-6">
          {[
            { label: "Total", value: contacts.length, color: "text-white" },
            { label: "Showing", value: sorted.length, color: "text-[#c9a84c]" },
            { label: "With Email", value: contacts.filter(c => c.email).length, color: "text-blue-400" },
          ].map(card => (
            <div key={card.label} className="border border-white/10 rounded-xl px-4 py-3 bg-white/[0.02]">
              <div className={`text-2xl font-display ${card.color}`}>{card.value}</div>
              <div className="text-white/40 text-xs mt-0.5">{card.label}</div>
            </div>
          ))}
        </div>

        {/* ── Search bar ───────────────────────────────────────────────────── */}
        <div className="relative mb-4">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-white/30" />
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search by name, email, company, or country…"
            className="w-full bg-white/[0.04] border border-white/10 rounded-lg pl-9 pr-9 py-2.5 text-sm text-white placeholder:text-white/25 focus:outline-none focus:border-[#c9a84c]/50"
          />
          {search && (
            <button onClick={() => setSearch("")} className="absolute right-3 top-1/2 -translate-y-1/2 text-white/30 hover:text-white">
              <X size={14} />
            </button>
          )}
        </div>

        {/* ── Table ────────────────────────────────────────────────────────── */}
        <div className="overflow-x-auto rounded-xl border border-white/10">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-white/10 bg-white/[0.03]">
                {(["name","email","company","countryOfOrigin","lastContact","respondBy","dateEngaged"] as SortKey[]).map(col => (
                  <th
                    key={col}
                    onClick={() => toggleSort(col)}
                    className="px-4 py-3 text-left text-xs font-display uppercase tracking-widest text-white/40 cursor-pointer hover:text-white/70 select-none whitespace-nowrap"
                  >
                    <span className="flex items-center">
                      {col === "countryOfOrigin" ? "Country" :
                       col === "lastContact" ? "Last Contact" :
                       col === "respondBy" ? "Respond By" :
                       col === "dateEngaged" ? "Date Engaged" :
                       col.charAt(0).toUpperCase() + col.slice(1)}
                      <SortIcon col={col} sortKey={sortKey} sortDir={sortDir} />
                    </span>
                  </th>
                ))}
                <th className="px-4 py-3 text-left text-xs font-display uppercase tracking-widest text-white/40 whitespace-nowrap">Cost</th>
                <th className="px-4 py-3 text-right text-xs font-display uppercase tracking-widest text-white/40">Actions</th>
              </tr>
            </thead>
            <tbody>
              {sorted.length === 0 ? (
                <tr>
                  <td colSpan={9} className="px-4 py-12 text-center text-white/30 text-sm">
                    {search ? "No contacts match your search." : "No private contacts yet. Click \"Add Contact\" to get started."}
                  </td>
                </tr>
              ) : sorted.map((c, i) => (
                <tr
                  key={c.id}
                  className={`border-b border-white/[0.05] hover:bg-white/[0.03] transition-colors ${i % 2 === 0 ? "" : "bg-white/[0.01]"}`}
                >
                  <td className="px-4 py-3 text-white font-medium whitespace-nowrap max-w-[160px] truncate">{c.name || <span className="text-white/20">—</span>}</td>
                  <td className="px-4 py-3 text-white/60 whitespace-nowrap max-w-[180px] truncate">{c.email || <span className="text-white/20">—</span>}</td>
                  <td className="px-4 py-3 text-white/60 whitespace-nowrap max-w-[140px] truncate">{c.company || <span className="text-white/20">—</span>}</td>
                  <td className="px-4 py-3 text-white/60 whitespace-nowrap">{c.countryOfOrigin || <span className="text-white/20">—</span>}</td>
                  <td className="px-4 py-3 whitespace-nowrap">{dateDot(c.lastContact)}</td>
                  <td className="px-4 py-3 whitespace-nowrap">{dateDot(c.respondBy)}</td>
                  <td className="px-4 py-3 whitespace-nowrap">{dateDot(c.dateEngaged)}</td>
                  <td className="px-4 py-3 text-white/60 whitespace-nowrap">{c.cost || <span className="text-white/20">—</span>}</td>
                  <td className="px-4 py-3 text-right whitespace-nowrap">
                    <div className="flex items-center justify-end gap-1">
                      <button
                        onClick={() => openEdit(c)}
                        className="p-1.5 rounded text-white/40 hover:text-[#c9a84c] hover:bg-[#c9a84c]/10 transition-colors"
                        title="Edit"
                      >
                        <Pencil size={13} />
                      </button>
                      <button
                        onClick={() => setDeleteTarget(c)}
                        className="p-1.5 rounded text-white/40 hover:text-red-400 hover:bg-red-400/10 transition-colors"
                        title="Delete"
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* ── Add / Edit Modal ──────────────────────────────────────────────── */}
        <Dialog open={modalOpen} onOpenChange={setModalOpen}>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto bg-[#111] border-white/10 text-white z-[200]">
            <DialogHeader>
              <DialogTitle className="font-display uppercase tracking-widest text-white">
                {editContact ? "Edit Contact" : "Add Private Contact"}
              </DialogTitle>
            </DialogHeader>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 py-2">
              {([
                ["name","Name","text"],["email","Email","email"],
                ["website","Website","url"],["company","Company","text"],
                ["countryOfOrigin","Country","text"],["cost","Cost","text"],
                ["lastContact","Last Contact","date"],["respondBy","Respond By","date"],
                ["dateEngaged","Date Engaged","date"],
              ] as [keyof typeof EMPTY_FORM, string, string][]).map(([key, label, type]) => (
                <div key={key}>
                  <Label className="text-white/60 text-xs mb-1">{label}</Label>
                  <Input
                    type={type}
                    value={form[key]}
                    onChange={f(key)}
                    className="bg-white/[0.05] border-white/10 text-white placeholder:text-white/20 focus:border-[#c9a84c]/50"
                  />
                </div>
              ))}
            </div>
            {([
              ["content","Content / Notes"],
              ["contentOptions1","Content Options 1"],
              ["contentOptions2","Content Options 2"],
              ["whereIStand","Where I Stand"],
              ["myActionRequired","My Action Required"],
            ] as [keyof typeof EMPTY_FORM, string][]).map(([key, label]) => (
              <div key={key}>
                <Label className="text-white/60 text-xs mb-1">{label}</Label>
                <Textarea
                  value={form[key]}
                  onChange={f(key)}
                  rows={2}
                  className="bg-white/[0.05] border-white/10 text-white placeholder:text-white/20 focus:border-[#c9a84c]/50 resize-none"
                />
              </div>
            ))}
            <DialogFooter className="mt-2">
              <Button variant="outline" onClick={() => setModalOpen(false)} className="border-white/20 text-white/60 hover:text-white">
                Cancel
              </Button>
              <Button
                onClick={handleSave}
                disabled={isPending}
                className="bg-[#c9a84c] hover:bg-[#e0be6e] text-black font-display uppercase tracking-widest"
              >
                {isPending ? "Saving…" : editContact ? "Save Changes" : "Add Contact"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* ── Delete Confirmation Modal ─────────────────────────────────────── */}
        <Dialog open={!!deleteTarget} onOpenChange={open => !open && setDeleteTarget(null)}>
          <DialogContent className="max-w-sm bg-[#111] border-white/10 text-white z-[200]">
            <DialogHeader>
              <DialogTitle className="font-display uppercase tracking-widest text-white">Delete Contact?</DialogTitle>
            </DialogHeader>
            <p className="text-white/60 text-sm py-2">
              Are you sure you want to permanently delete{" "}
              <span className="text-white font-medium">{deleteTarget?.name || "this contact"}</span>?
              This cannot be undone.
            </p>
            <DialogFooter>
              <Button variant="outline" onClick={() => setDeleteTarget(null)} className="border-white/20 text-white/60 hover:text-white">
                Cancel
              </Button>
              <Button
                onClick={() => deleteTarget && deleteMutation.mutate({ id: deleteTarget.id })}
                disabled={deleteMutation.isPending}
                className="bg-red-600 hover:bg-red-500 text-white"
              >
                {deleteMutation.isPending ? "Deleting…" : "Delete"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

      </div>
    </div>
  );
}
