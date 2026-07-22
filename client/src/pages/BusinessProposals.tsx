import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import { Trash2, X, AlertTriangle } from "lucide-react";
import { toast } from "sonner";

// This page is accessible only via a private secret URL — no nav links anywhere on the site.
// Share the URL privately: /proposals/pzpks2zcujnkljytrf9zl4hm

interface Proposal {
  id: number;
  name: string;
  companyName: string;
  email: string;
  phone: string;
  createdAt: Date | string;
}

function DeleteConfirmDialog({
  proposal,
  onConfirm,
  onCancel,
  isPending,
}: {
  proposal: Proposal;
  onConfirm: () => void;
  onCancel: () => void;
  isPending: boolean;
}) {
  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={onCancel} />
      <div className="relative bg-[#111] border border-red-500/30 rounded-2xl p-6 max-w-md w-full shadow-2xl">
        <button onClick={onCancel} className="absolute top-4 right-4 text-white/30 hover:text-white transition-colors">
          <X size={18} />
        </button>
        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 rounded-full bg-red-900/30 border border-red-500/30 flex items-center justify-center shrink-0">
            <AlertTriangle size={18} className="text-red-400" />
          </div>
          <div>
            <h3 className="text-white font-display text-base uppercase tracking-widest">Delete Proposal?</h3>
            <p className="text-white/40 text-xs mt-0.5">This action cannot be undone.</p>
          </div>
        </div>
        <div className="bg-white/[0.03] border border-white/10 rounded-xl p-4 mb-5">
          <p className="text-white font-display text-sm uppercase tracking-wide">{proposal.name}</p>
          <p className="text-[#c9a84c] text-xs mt-0.5">{proposal.companyName}</p>
          <p className="text-white/40 text-xs mt-1">{proposal.email}</p>
        </div>
        <p className="text-white/50 text-sm mb-5">
          Are you sure you want to permanently delete this business proposal? This record will be removed from the database and cannot be recovered.
        </p>
        <div className="flex gap-3">
          <button
            onClick={onCancel}
            className="flex-1 py-2.5 border border-white/20 text-white/60 hover:text-white hover:border-white/40 font-display text-xs uppercase tracking-widest rounded-xl transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={onConfirm}
            disabled={isPending}
            className="flex-1 py-2.5 bg-red-600 hover:bg-red-500 text-white font-display text-xs uppercase tracking-widest rounded-xl transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
          >
            <Trash2 size={13} />
            {isPending ? "Deleting…" : "Yes, Delete"}
          </button>
        </div>
      </div>
    </div>
  );
}

export default function BusinessProposalsPage() {
  const { user, loading } = useAuth();
  const [deleteTarget, setDeleteTarget] = useState<Proposal | null>(null);
  const { data: proposals = [], isLoading, refetch } = trpc.businessProposal.adminList.useQuery(
    undefined,
    { enabled: !!user && user.role === "admin" }
  );
  const deleteMutation = trpc.businessProposal.adminDelete.useMutation({
    onSuccess: () => {
      toast.success("Proposal permanently deleted");
      setDeleteTarget(null);
      refetch();
    },
    onError: (e) => toast.error(e.message),
  });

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
        <div className="text-center max-w-sm">
          <div className="text-[#c9a84c] text-5xl mb-4">⊘</div>
          <h1 className="text-white font-display text-xl uppercase tracking-widest mb-2">Access Restricted</h1>
          <p className="text-white/40 text-sm">This page requires administrator access. Please sign in with an authorized account.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0a0a0a] pt-20 pb-24 px-6">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <span className="text-[#c9a84c] text-xs font-display uppercase tracking-[0.25em]">Private</span>
          <h1 className="text-white font-display text-3xl uppercase tracking-widest mt-1">Business Proposals</h1>
          <p className="text-white/40 text-sm mt-1">{proposals.length} submission{proposals.length !== 1 ? "s" : ""} received</p>
        </div>

        {proposals.length === 0 ? (
          <div className="text-center py-24 text-white/20">
            <p className="font-display uppercase tracking-widest text-sm">No proposals yet.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {proposals.map((p) => (
              <div key={p.id} className="border border-white/10 rounded-xl p-6 bg-white/[0.02] hover:border-[#c9a84c]/30 transition-all">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-3 mb-1">
                      <span className="text-white font-display text-base uppercase tracking-wide">{p.name}</span>
                      <span className="text-[#c9a84c] text-xs font-display uppercase tracking-widest border border-[#c9a84c]/30 px-2 py-0.5 rounded-full">{p.companyName}</span>
                    </div>
                    <div className="flex flex-wrap gap-4 text-sm text-white/50 mt-1">
                      <a href={`mailto:${p.email}`} className="hover:text-[#c9a84c] transition-colors">{p.email}</a>
                      <a href={`tel:${p.phone}`} className="hover:text-[#c9a84c] transition-colors">{p.phone}</a>
                    </div>
                    <p className="text-white/25 text-xs mt-2">
                      Submitted {new Date(p.createdAt).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric", hour: "2-digit", minute: "2-digit" })}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <a href={`mailto:${p.email}?subject=Re: Business Proposal from ${encodeURIComponent(p.companyName)}`}
                      className="px-4 py-1.5 text-xs font-display uppercase tracking-widest border border-[#c9a84c]/40 text-[#c9a84c] rounded-lg hover:bg-[#c9a84c]/10 transition-colors">
                      Reply
                    </a>
                    <button
                      onClick={() => setDeleteTarget(p as Proposal)}
                      className="p-2 text-white/20 hover:text-red-400 transition-colors rounded-lg hover:bg-red-900/20"
                      title="Delete proposal"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Delete confirmation dialog */}
      {deleteTarget && (
        <DeleteConfirmDialog
          proposal={deleteTarget}
          onConfirm={() => deleteMutation.mutate({ id: deleteTarget.id })}
          onCancel={() => setDeleteTarget(null)}
          isPending={deleteMutation.isPending}
        />
      )}
    </div>
  );
}
