import { useState, useEffect } from "react";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import { toast } from "sonner";
import { Save, Eye, EyeOff } from "lucide-react";

export default function NavSettingsPage() {
  const { user, loading } = useAuth();
  const { data: settings = [], isLoading, refetch } = trpc.navSettings.getAll.useQuery();
  const updateMutation = trpc.navSettings.update.useMutation({
    onSuccess: () => { toast.success("Navigation settings saved"); refetch(); },
    onError: (e) => toast.error(e.message),
  });

  const [localSettings, setLocalSettings] = useState<{ navKey: string; label: string; visible: boolean }[]>([]);

  useEffect(() => {
    if (settings.length > 0) {
      setLocalSettings(settings.map(s => ({ navKey: s.navKey, label: s.label, visible: s.visible })));
    }
  }, [settings]);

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

  const toggle = (navKey: string) => {
    setLocalSettings(prev => prev.map(s => s.navKey === navKey ? { ...s, visible: !s.visible } : s));
  };

  const save = () => {
    updateMutation.mutate(localSettings);
  };

  const visibleCount = localSettings.filter(s => s.visible).length;

  return (
    <div className="min-h-screen bg-[#0a0a0a] pt-20 pb-24 px-6">
      <div className="max-w-2xl mx-auto">
        {/* Header */}
        <div className="flex items-start justify-between mb-8">
          <div>
            <span className="text-[#c9a84c] text-xs font-display uppercase tracking-[0.25em]">Admin</span>
            <h1 className="text-white font-display text-3xl uppercase tracking-widest mt-1">Navigation Settings</h1>
            <p className="text-white/40 text-sm mt-1">
              Toggle nav links on or off. Hidden links are also removed from all buttons and CTAs across the site.
            </p>
          </div>
          <button
            onClick={save}
            disabled={updateMutation.isPending}
            className="flex items-center gap-2 px-5 py-2.5 bg-[#c9a84c] hover:bg-[#e0be6e] text-black font-display text-xs uppercase tracking-[0.2em] rounded-lg transition-colors disabled:opacity-50 shrink-0 mt-1"
          >
            <Save size={14} />
            {updateMutation.isPending ? "Saving…" : "Save"}
          </button>
        </div>

        {/* Summary */}
        <div className="flex gap-3 mb-6">
          <div className="border border-green-500/20 rounded-xl px-4 py-2 bg-green-500/5">
            <span className="text-green-400 text-sm font-display">{visibleCount}</span>
            <span className="text-white/40 text-xs ml-1">visible</span>
          </div>
          <div className="border border-white/10 rounded-xl px-4 py-2 bg-white/[0.02]">
            <span className="text-white/50 text-sm font-display">{localSettings.length - visibleCount}</span>
            <span className="text-white/40 text-xs ml-1">hidden</span>
          </div>
        </div>

        {/* Nav items list */}
        <div className="space-y-2">
          {localSettings.map((item) => (
            <div
              key={item.navKey}
              onClick={() => toggle(item.navKey)}
              className={`flex items-center justify-between px-5 py-4 rounded-xl border cursor-pointer transition-all select-none ${
                item.visible
                  ? "border-[#c9a84c]/30 bg-[#c9a84c]/5 hover:border-[#c9a84c]/50"
                  : "border-white/10 bg-white/[0.02] hover:border-white/20 opacity-60"
              }`}
            >
              <div className="flex items-center gap-3">
                <div className={`w-5 h-5 rounded border-2 flex items-center justify-center transition-colors ${
                  item.visible ? "border-[#c9a84c] bg-[#c9a84c]" : "border-white/30 bg-transparent"
                }`}>
                  {item.visible && (
                    <svg className="w-3 h-3 text-black" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                    </svg>
                  )}
                </div>
                <div>
                  <span className={`font-display text-sm uppercase tracking-widest ${item.visible ? "text-white" : "text-white/40"}`}>
                    {item.label}
                  </span>
                  <span className="text-white/25 text-xs ml-3 font-mono">/{item.navKey}</span>
                </div>
              </div>
              <div className={`flex items-center gap-1.5 text-xs font-display uppercase tracking-widest ${
                item.visible ? "text-[#c9a84c]" : "text-white/25"
              }`}>
                {item.visible ? <Eye size={13} /> : <EyeOff size={13} />}
                {item.visible ? "Visible" : "Hidden"}
              </div>
            </div>
          ))}
        </div>

        <p className="text-white/20 text-xs mt-6 text-center">
          Changes take effect immediately after saving. Visitors will no longer see hidden nav links or any buttons linking to those pages.
        </p>
      </div>
    </div>
  );
}
