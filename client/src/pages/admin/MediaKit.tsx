import { useState, useRef } from "react";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import { toast } from "sonner";
import { Upload, Trash2, FileText, Image, Package, Loader2, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Link } from "wouter";

const CATEGORIES = ["headshot", "logo", "bio", "press-release", "other"] as const;
type Category = typeof CATEGORIES[number];
const CATEGORY_LABELS: Record<Category, string> = {
  headshot: "Headshot",
  logo: "Logo",
  bio: "Bio",
  "press-release": "Press Release",
  other: "Other",
};

type Asset = {
  id: number;
  title: string;
  category: Category;
  description?: string | null;
  fileUrl: string;
  fileKey: string;
  fileType?: string | null;
  thumbnailUrl?: string | null;
  sortOrder?: number | null;
  createdAt: Date;
};

const EMPTY_FORM = { title: "", category: "other" as Category, description: "", sortOrder: 0 };

export default function AdminMediaKit() {
  const { user, loading } = useAuth();
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [file, setFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const { data: assets = [], refetch } = trpc.mediaKit.list.useQuery();
  const createMutation = trpc.mediaKit.create.useMutation({
    onSuccess: () => { refetch(); setModalOpen(false); setForm(EMPTY_FORM); setFile(null); toast.success("Asset added"); },
    onError: (e) => toast.error(e.message),
  });
  const deleteMutation = trpc.mediaKit.delete.useMutation({
    onSuccess: () => { refetch(); setDeleteId(null); toast.success("Asset deleted"); },
    onError: (e) => toast.error(e.message),
  });

  if (loading) return <div className="min-h-screen bg-[#0a0a0a] flex items-center justify-center text-white/40">Loading…</div>;
  if (!user || user.role !== "admin") return <div className="min-h-screen bg-[#0a0a0a] flex items-center justify-center text-white/40">Access denied.</div>;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!file) { toast.error("Please select a file"); return; }
    if (!form.title.trim()) { toast.error("Title is required"); return; }

    setUploading(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/media-kit/upload", { method: "POST", body: fd });
      if (!res.ok) { const err = await res.json(); throw new Error(err.error ?? "Upload failed"); }
      const { url, key, fileType } = await res.json();
      await createMutation.mutateAsync({
        title: form.title.trim(),
        category: form.category,
        description: form.description.trim() || undefined,
        fileUrl: url,
        fileKey: key,
        fileType,
        sortOrder: form.sortOrder,
      });
    } catch (err: any) {
      toast.error(err.message ?? "Failed to add asset");
    } finally {
      setUploading(false);
    }
  }

  function isImage(fileType?: string | null) { return fileType?.startsWith("image/"); }

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-white pt-16 md:pt-20">
      {/* Header */}
      <div className="px-6 pt-8 pb-4 flex items-center justify-between border-b border-white/10 flex-wrap gap-4">
        <div>
          <div className="flex items-center gap-2 text-white/30 text-xs font-display uppercase tracking-widest mb-1">
            <Link href="/admin/contact-tracker" className="hover:text-white/60 transition-colors">Admin</Link>
            <span>/</span>
            <span className="text-[#c9a84c]">Media Kit</span>
          </div>
          <h1 className="font-display text-2xl uppercase tracking-widest text-white">Media Kit Assets</h1>
          <p className="text-white/40 text-sm mt-1">{assets.length} asset{assets.length !== 1 ? "s" : ""} · visible at <a href="/media-kit" className="text-[#c9a84c] hover:underline">/media-kit</a></p>
        </div>
        <Button onClick={() => setModalOpen(true)} className="bg-[#c9a84c] hover:bg-[#e0be6e] text-black font-display tracking-widest uppercase text-xs gap-2">
          <Plus size={14} /> Add Asset
        </Button>
      </div>

      {/* Grid */}
      <div className="px-6 py-8">
        {assets.length === 0 ? (
          <div className="text-center py-24 text-white/30">
            <Package size={40} className="mx-auto mb-4 opacity-30" />
            <p className="font-display uppercase tracking-widest text-sm">No assets yet. Click "Add Asset" to upload the first one.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {(assets as Asset[]).map((asset) => (
              <div key={asset.id} className="bg-white/5 border border-white/10 rounded-xl overflow-hidden group">
                {isImage(asset.fileType) || asset.thumbnailUrl ? (
                  <div className="h-36 bg-black/40 overflow-hidden">
                    <img src={asset.thumbnailUrl ?? asset.fileUrl} alt={asset.title} className="w-full h-full object-cover" />
                  </div>
                ) : (
                  <div className="h-36 bg-black/40 flex items-center justify-center">
                    <FileText size={32} className="text-white/20" />
                  </div>
                )}
                <div className="p-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex-1 min-w-0">
                      <p className="text-white text-xs font-display uppercase tracking-wide truncate">{asset.title}</p>
                      <p className="text-white/40 text-[10px] mt-0.5">{CATEGORY_LABELS[asset.category]}</p>
                    </div>
                    <button
                      onClick={() => setDeleteId(asset.id)}
                      className="text-white/20 hover:text-red-400 transition-colors p-1 shrink-0"
                      title="Delete"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                  {asset.description && (
                    <p className="text-white/30 text-[10px] mt-1 line-clamp-2">{asset.description}</p>
                  )}
                  <a href={asset.fileUrl} target="_blank" rel="noopener noreferrer" download className="mt-2 flex items-center gap-1 text-[#c9a84c] text-[10px] font-display uppercase tracking-widest hover:text-[#e0be6e]">
                    <Upload size={10} /> View / Download
                  </a>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Add Asset Modal */}
      <Dialog open={modalOpen} onOpenChange={setModalOpen}>
        <DialogContent className="bg-[#111] border-white/10 text-white max-w-lg">
          <DialogHeader>
            <DialogTitle className="font-display uppercase tracking-widest text-[#c9a84c]">Add Media Kit Asset</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4 mt-2">
            <div>
              <label className="text-white/50 text-xs uppercase tracking-widest font-display block mb-1">Title *</label>
              <input
                className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-[#c9a84c]/50"
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                placeholder="e.g. Les LaMotte Headshot 2024"
                required
              />
            </div>
            <div>
              <label className="text-white/50 text-xs uppercase tracking-widest font-display block mb-1">Category *</label>
              <select
                className="w-full bg-[#1a1a1a] border border-white/10 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-[#c9a84c]/50"
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value as Category })}
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>{CATEGORY_LABELS[c]}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-white/50 text-xs uppercase tracking-widest font-display block mb-1">Description</label>
              <textarea
                className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-[#c9a84c]/50 resize-none"
                rows={2}
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                placeholder="Optional description for press use"
              />
            </div>
            <div>
              <label className="text-white/50 text-xs uppercase tracking-widest font-display block mb-1">File * (PDF, Word, or Image — max 20 MB)</label>
              <div
                className="border border-dashed border-white/20 rounded-lg p-4 text-center cursor-pointer hover:border-[#c9a84c]/40 transition-colors"
                onClick={() => fileRef.current?.click()}
              >
                {file ? (
                  <p className="text-white/70 text-sm">{file.name} ({(file.size / 1024 / 1024).toFixed(2)} MB)</p>
                ) : (
                  <div className="text-white/30">
                    <Upload size={20} className="mx-auto mb-1" />
                    <p className="text-xs">Click to select file</p>
                  </div>
                )}
                <input
                  ref={fileRef}
                  type="file"
                  accept=".pdf,.doc,.docx,image/*"
                  className="hidden"
                  onChange={(e) => setFile(e.target.files?.[0] ?? null)}
                />
              </div>
            </div>
            <div>
              <label className="text-white/50 text-xs uppercase tracking-widest font-display block mb-1">Sort Order</label>
              <input
                type="number"
                className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-[#c9a84c]/50"
                value={form.sortOrder}
                onChange={(e) => setForm({ ...form, sortOrder: Number(e.target.value) })}
                placeholder="0"
              />
            </div>
            <div className="flex justify-end gap-3 pt-2">
              <Button type="button" variant="outline" onClick={() => setModalOpen(false)} className="border-white/20 text-white/60 hover:text-white bg-transparent text-xs uppercase tracking-widest font-display">
                Cancel
              </Button>
              <Button type="submit" disabled={uploading || createMutation.isPending} className="bg-[#c9a84c] hover:bg-[#e0be6e] text-black font-display tracking-widest uppercase text-xs gap-2">
                {(uploading || createMutation.isPending) ? <><Loader2 size={13} className="animate-spin" /> Uploading…</> : <><Upload size={13} /> Upload Asset</>}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* Delete confirm */}
      <Dialog open={deleteId !== null} onOpenChange={() => setDeleteId(null)}>
        <DialogContent className="bg-[#111] border-white/10 text-white max-w-sm">
          <DialogHeader>
            <DialogTitle className="font-display uppercase tracking-widest text-red-400">Delete Asset?</DialogTitle>
          </DialogHeader>
          <p className="text-white/50 text-sm mt-2">This will permanently remove the asset from the media kit. This cannot be undone.</p>
          <div className="flex justify-end gap-3 mt-4">
            <Button variant="outline" onClick={() => setDeleteId(null)} className="border-white/20 text-white/60 bg-transparent text-xs uppercase tracking-widest font-display">Cancel</Button>
            <Button onClick={() => deleteId !== null && deleteMutation.mutate({ id: deleteId })} disabled={deleteMutation.isPending} className="bg-red-600 hover:bg-red-500 text-white text-xs uppercase tracking-widest font-display">
              {deleteMutation.isPending ? "Deleting…" : "Delete"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
