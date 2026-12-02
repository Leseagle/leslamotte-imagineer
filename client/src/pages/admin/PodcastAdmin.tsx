import { useEffect, useState } from "react";
import { Link } from "wouter";
import {
  Mic,
  Upload,
  Rss,
  Copy,
  ExternalLink,
  Plus,
  Trash2,
  Edit3,
  CheckCircle2,
  Eye,
  EyeOff,
  ArrowLeft,
  Loader2,
  Headphones,
  Save,
  X,
  Video,
} from "lucide-react";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import { toast } from "sonner";

const CATEGORIES = [
  "Motivation",
  "Faith & Creativity",
  "SolarTrek",
  "Publishing",
  "Entrepreneurship",
  "Q&A",
  "Music",
];

interface EpisodeFormState {
  id?: number;
  episodeNumber: number;
  title: string;
  description: string;
  category: string;
  duration: string;
  publishedAt: string;
  audioUrl: string;
  audioFileKey: string;
  audioSizeBytes: number | null;
  audioMimeType: string;
  videoUrl: string;
  coverImageUrl: string;
  externalUrl: string;
  published: boolean;
}

const emptyForm = (nextNumber: number): EpisodeFormState => ({
  episodeNumber: nextNumber,
  title: "",
  description: "",
  category: "Motivation",
  duration: "35:00",
  publishedAt: new Date().toISOString().slice(0, 10),
  audioUrl: "",
  audioFileKey: "",
  audioSizeBytes: null,
  audioMimeType: "",
  videoUrl: "",
  coverImageUrl: "",
  externalUrl: "",
  published: true,
});

export default function PodcastAdmin() {
  useEffect(() => {
    document.title = "Podcast Manager — Les LaMotte Admin";
    window.scrollTo(0, 0);
  }, []);

  const { user, loading: authLoading } = useAuth();
  const isAdmin = user?.role === "admin";
  const utils = trpc.useUtils();

  const episodesQuery = trpc.podcast.adminList.useQuery(undefined, { enabled: isAdmin });
  const createMutation = trpc.podcast.create.useMutation({
    onSuccess: () => {
      toast.success("Podcast episode saved!");
      utils.podcast.adminList.invalidate();
      utils.podcast.listPublished.invalidate();
      setShowForm(false);
    },
    onError: (err) => toast.error(err.message || "Failed to save episode."),
  });
  const updateMutation = trpc.podcast.update.useMutation({
    onSuccess: () => {
      toast.success("Podcast episode updated!");
      utils.podcast.adminList.invalidate();
      utils.podcast.listPublished.invalidate();
      setShowForm(false);
    },
    onError: (err) => toast.error(err.message || "Failed to update episode."),
  });
  const deleteMutation = trpc.podcast.delete.useMutation({
    onSuccess: () => {
      toast.success("Episode deleted.");
      utils.podcast.adminList.invalidate();
      utils.podcast.listPublished.invalidate();
    },
    onError: (err) => toast.error(err.message || "Failed to delete episode."),
  });

  const episodes = episodesQuery.data ?? [];
  const nextEpisodeNumber = episodes.reduce((max, ep) => Math.max(max, ep.episodeNumber), 0) + 1;

  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState<EpisodeFormState>(() => emptyForm(13));
  const [uploadingAudio, setUploadingAudio] = useState(false);
  const [uploadingVideo, setUploadingVideo] = useState(false);
  const [uploadingCover, setUploadingCover] = useState(false);

  const rssUrl =
    typeof window !== "undefined" && window.location.origin.includes("leslamotte.com")
      ? "https://leslamotte.com/api/podcast/rss.xml"
      : `${typeof window !== "undefined" ? window.location.origin : "https://leslamotte.com"}/api/podcast/rss.xml`;

  const copyRssUrl = () => {
    navigator.clipboard?.writeText(rssUrl);
    toast.success("Copied Podcast RSS Feed URL!");
  };

  const openNewForm = () => {
    setForm(emptyForm(nextEpisodeNumber));
    setShowForm(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const openEditForm = (ep: (typeof episodes)[number]) => {
    setForm({
      id: ep.id,
      episodeNumber: ep.episodeNumber,
      title: ep.title,
      description: ep.description,
      category: ep.category,
      duration: ep.duration,
      publishedAt: new Date(ep.publishedAt).toISOString().slice(0, 10),
      audioUrl: ep.audioUrl ?? "",
      audioFileKey: ep.audioFileKey ?? "",
      audioSizeBytes: ep.audioSizeBytes ?? null,
      audioMimeType: ep.audioMimeType ?? "",
      videoUrl: ep.videoUrl ?? "",
      coverImageUrl: ep.coverImageUrl ?? "",
      externalUrl: ep.externalUrl ?? "",
      published: ep.published,
    });
    setShowForm(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleFileUpload = async (file: File, kind: "audio" | "video" | "cover") => {
    if (kind === "audio") setUploadingAudio(true);
    else if (kind === "video") setUploadingVideo(true);
    else setUploadingCover(true);

    try {
      const fd = new FormData();
      fd.append("kind", kind);
      fd.append("file", file);
      const res = await fetch("/api/podcast/upload", {
        method: "POST",
        body: fd,
        credentials: "include",
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Upload failed");
      }
      if (kind === "audio") {
        setForm((prev) => ({
          ...prev,
          audioUrl: data.url,
          audioFileKey: data.key,
          audioSizeBytes: data.sizeBytes,
          audioMimeType: data.mimeType,
        }));
        toast.success(`Uploaded audio: ${data.originalName}`);
      } else if (kind === "video") {
        setForm((prev) => ({
          ...prev,
          videoUrl: data.url,
          audioSizeBytes: prev.audioSizeBytes ?? data.sizeBytes,
        }));
        toast.success(`Uploaded MP4 video: ${data.originalName}`);
      } else {
        setForm((prev) => ({ ...prev, coverImageUrl: data.url }));
        toast.success(`Uploaded cover art: ${data.originalName}`);
      }
    } catch (err: any) {
      toast.error(err?.message || "Upload failed.");
    } finally {
      if (kind === "audio") setUploadingAudio(false);
      else if (kind === "video") setUploadingVideo(false);
      else setUploadingCover(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title.trim() || !form.description.trim()) {
      toast.error("Title and description are required.");
      return;
    }
    const payload = {
      episodeNumber: Number(form.episodeNumber) || 1,
      title: form.title.trim(),
      description: form.description.trim(),
      category: form.category,
      duration: form.duration.trim() || "30:00",
      publishedAt: form.publishedAt ? `${form.publishedAt}T12:00:00Z` : undefined,
      audioUrl: form.audioUrl.trim() || null,
      audioFileKey: form.audioFileKey.trim() || null,
      audioSizeBytes: form.audioSizeBytes,
      audioMimeType: form.audioMimeType.trim() || null,
      videoUrl: form.videoUrl.trim() || null,
      coverImageUrl: form.coverImageUrl.trim() || null,
      externalUrl: form.externalUrl.trim() || null,
      published: form.published,
    };

    if (form.id) {
      updateMutation.mutate({ id: form.id, ...payload });
    } else {
      createMutation.mutate(payload);
    }
  };

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center pt-24" style={{ background: "var(--color-background)" }}>
        <Loader2 size={30} className="animate-spin" style={{ color: "var(--color-gold)" }} />
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="min-h-screen flex items-center justify-center px-4 pt-24" style={{ background: "var(--color-background)" }}>
        <div className="max-w-md w-full rounded-xl border p-8 text-center" style={{ background: "var(--color-card)", borderColor: "var(--color-border)" }}>
          <Mic size={36} className="mx-auto mb-4" style={{ color: "var(--color-gold)" }} />
          <h1 className="font-display text-3xl tracking-wider mb-2" style={{ color: "var(--color-foreground)" }}>
            ADMIN ACCESS REQUIRED
          </h1>
          <p className="font-sans text-sm mb-6" style={{ color: "var(--color-muted-foreground)" }}>
            Please sign in through the Admin Control Center to manage podcast episodes.
          </p>
          <Link href="/admin" className="btn-outline-gold inline-flex justify-center px-6 py-2.5">
            Go to Admin Sign-In
          </Link>
        </div>
      </div>
    );
  }

  const audioCount = episodes.filter((e) => Boolean(e.audioUrl)).length;
  const videoCount = episodes.filter((e) => Boolean(e.videoUrl)).length;

  return (
    <div className="min-h-screen pt-28 pb-20" style={{ background: "var(--color-background)" }}>
      <div className="container max-w-5xl">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-6 mb-8 border-b" style={{ borderColor: "var(--color-border)" }}>
          <div>
            <Link
              href="/admin"
              className="inline-flex items-center gap-1.5 font-sans text-xs uppercase tracking-widest mb-2"
              style={{ color: "var(--color-gold)" }}
            >
              <ArrowLeft size={13} /> Back to Admin Control Center
            </Link>
            <h1 className="font-display text-4xl tracking-wider" style={{ color: "var(--color-foreground)" }}>
              PODCAST &amp; RADIO MANAGER
            </h1>
            <p className="font-sans text-sm mt-1" style={{ color: "var(--color-muted-foreground)" }}>
              Upload MP4 video &amp; MP3 audio podcast episodes, record in Riverside.fm, and publish automatically to your site &amp; RSS feed.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <Link
              href="/podcast"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded border font-sans text-xs"
              style={{ borderColor: "var(--color-border)", color: "var(--color-muted-foreground)" }}
            >
              <ExternalLink size={13} /> View Live Podcast Page
            </Link>
            <button type="button" onClick={openNewForm} className="btn-outline-gold py-2 px-4 text-xs">
              <Plus size={14} /> New Episode
            </button>
          </div>
        </div>

        {/* RSS Feed Box */}
        <div
          className="rounded-xl border p-5 mb-8"
          style={{
            background: "linear-gradient(135deg, rgba(212,168,67,0.1), rgba(22,20,16,0.95))",
            borderColor: "rgba(212,168,67,0.4)",
          }}
        >
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 font-sans text-xs uppercase tracking-widest mb-1" style={{ color: "var(--color-gold)" }}>
                <Rss size={14} /> Live Podcast RSS Feed (Apple Podcasts &amp; Spotify Ready)
              </div>
              <div className="font-mono text-xs sm:text-sm break-all" style={{ color: "var(--color-foreground)" }}>
                {rssUrl}
              </div>
              <p className="font-sans text-xs mt-1.5" style={{ color: "var(--color-muted-foreground)" }}>
                {episodes.length} total episodes ({videoCount} with video, {audioCount} with audio). Paste this RSS URL into Apple Podcasts Connect or Spotify for Creators.
              </p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button type="button" onClick={copyRssUrl} className="btn-outline-gold py-2 px-4 text-xs">
                <Copy size={13} /> Copy RSS URL
              </button>
              <a
                href="/api/podcast/rss.xml"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded border font-sans text-xs"
                style={{ borderColor: "var(--color-border)", color: "var(--color-muted-foreground)" }}
              >
                <ExternalLink size={13} /> Preview XML
              </a>
            </div>
          </div>
        </div>

        {/* Recording Studio Shortcuts (Riverside.fm, YouTube & Mac) */}
        <div
          className="rounded-xl border p-5 mb-8 flex flex-col md:flex-row md:items-center justify-between gap-4"
          style={{ background: "var(--color-card)", borderColor: "var(--color-border)" }}
        >
          <div>
            <div className="flex items-center gap-2 font-sans text-xs uppercase tracking-widest mb-1" style={{ color: "var(--color-gold)" }}>
              <Video size={14} /> Record Video &amp; Audio Episodes
            </div>
            <p className="font-sans text-xs leading-relaxed" style={{ color: "var(--color-muted-foreground)" }}>
              Record HD MP4 video podcasts solo or with remote guests in <strong style={{ color: "var(--color-foreground)" }}>Riverside.fm</strong> (free tier) or on your Mac with QuickTime / Zoom — then upload the MP4 right below or paste a YouTube link.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <a
              href="https://riverside.fm"
              target="_blank"
              rel="noopener noreferrer"
              className="btn-outline-gold py-2 px-4 text-xs"
            >
              <Video size={13} /> Open Riverside Studio
            </a>
            <a
              href="https://studio.youtube.com"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded border font-sans text-xs"
              style={{ borderColor: "var(--color-border)", color: "var(--color-muted-foreground)" }}
            >
              <ExternalLink size={13} /> YouTube Studio
            </a>
          </div>
        </div>

        {/* Add / Edit Form */}
        {showForm && (
          <form
            onSubmit={handleSubmit}
            className="rounded-xl border p-6 mb-8 space-y-5"
            style={{ background: "var(--color-card)", borderColor: "rgba(212,168,67,0.45)" }}
          >
            <div className="flex items-center justify-between">
              <h2 className="font-display text-2xl tracking-wider" style={{ color: "var(--color-gold)" }}>
                {form.id ? `EDIT EPISODE #${form.episodeNumber}` : `NEW PODCAST EPISODE #${form.episodeNumber}`}
              </h2>
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="p-1.5 rounded border"
                style={{ borderColor: "var(--color-border)", color: "var(--color-muted-foreground)" }}
              >
                <X size={16} />
              </button>
            </div>

            <div className="grid sm:grid-cols-4 gap-4">
              <div>
                <label className="block font-sans text-xs uppercase tracking-widest mb-1" style={{ color: "var(--color-muted-foreground)" }}>
                  Episode #
                </label>
                <input
                  type="number"
                  min={1}
                  required
                  value={form.episodeNumber}
                  onChange={(e) => setForm({ ...form, episodeNumber: Number(e.target.value) })}
                  className="w-full px-3 py-2 rounded border font-sans text-sm"
                  style={{ background: "var(--color-input)", borderColor: "var(--color-border)", color: "var(--color-foreground)" }}
                />
              </div>
              <div className="sm:col-span-3">
                <label className="block font-sans text-xs uppercase tracking-widest mb-1" style={{ color: "var(--color-muted-foreground)" }}>
                  Episode Title
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g., Imagineering Your Next Chapter"
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  className="w-full px-3 py-2 rounded border font-sans text-sm"
                  style={{ background: "var(--color-input)", borderColor: "var(--color-border)", color: "var(--color-foreground)" }}
                />
              </div>
            </div>

            <div className="grid sm:grid-cols-3 gap-4">
              <div>
                <label className="block font-sans text-xs uppercase tracking-widest mb-1" style={{ color: "var(--color-muted-foreground)" }}>
                  Category
                </label>
                <select
                  value={form.category}
                  onChange={(e) => setForm({ ...form, category: e.target.value })}
                  className="w-full px-3 py-2 rounded border font-sans text-sm"
                  style={{ background: "var(--color-input)", borderColor: "var(--color-border)", color: "var(--color-foreground)" }}
                >
                  {CATEGORIES.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block font-sans text-xs uppercase tracking-widest mb-1" style={{ color: "var(--color-muted-foreground)" }}>
                  Duration (e.g. 42:00)
                </label>
                <input
                  type="text"
                  value={form.duration}
                  onChange={(e) => setForm({ ...form, duration: e.target.value })}
                  className="w-full px-3 py-2 rounded border font-sans text-sm"
                  style={{ background: "var(--color-input)", borderColor: "var(--color-border)", color: "var(--color-foreground)" }}
                />
              </div>
              <div>
                <label className="block font-sans text-xs uppercase tracking-widest mb-1" style={{ color: "var(--color-muted-foreground)" }}>
                  Publish Date
                </label>
                <input
                  type="date"
                  value={form.publishedAt}
                  onChange={(e) => setForm({ ...form, publishedAt: e.target.value })}
                  className="w-full px-3 py-2 rounded border font-sans text-sm"
                  style={{ background: "var(--color-input)", borderColor: "var(--color-border)", color: "var(--color-foreground)" }}
                />
              </div>
            </div>

            <div>
              <label className="block font-sans text-xs uppercase tracking-widest mb-1" style={{ color: "var(--color-muted-foreground)" }}>
                Show Notes / Description
              </label>
              <textarea
                rows={3}
                required
                placeholder="Describe what listeners will hear in this episode…"
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                className="w-full px-3 py-2 rounded border font-sans text-sm"
                style={{ background: "var(--color-input)", borderColor: "var(--color-border)", color: "var(--color-foreground)" }}
              />
            </div>

            {/* Video Upload (MP4/MOV/WebM) + YouTube/Vimeo URL */}
            <div className="rounded-lg border p-4 space-y-3" style={{ borderColor: "rgba(212,168,67,0.35)", background: "rgba(212,168,67,0.04)" }}>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <div className="font-sans text-xs uppercase tracking-widest font-semibold flex items-center gap-1.5" style={{ color: "var(--color-gold)" }}>
                    <Video size={13} /> Podcast Video (MP4, MOV, WebM up to 500 MB — or YouTube/Vimeo Link)
                  </div>
                  <div className="font-sans text-xs" style={{ color: "var(--color-muted-foreground)" }}>
                    Upload an MP4 straight from Riverside / QuickTime / Zoom, or paste a YouTube or Vimeo link for unlimited 4K video streaming.
                  </div>
                </div>
                <label className="btn-outline-gold py-2 px-4 text-xs cursor-pointer">
                  {uploadingVideo ? <Loader2 size={13} className="animate-spin" /> : <Upload size={13} />}
                  {uploadingVideo ? "Uploading Video…" : "Upload MP4 Video"}
                  <input
                    type="file"
                    accept="video/mp4,video/webm,video/quicktime,video/x-m4v,.mp4,.mov,.webm,.m4v"
                    className="hidden"
                    disabled={uploadingVideo}
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) handleFileUpload(file, "video");
                    }}
                  />
                </label>
              </div>
              <input
                type="text"
                placeholder="Or paste an MP4 URL, YouTube URL (https://youtu.be/...), or Vimeo link"
                value={form.videoUrl}
                onChange={(e) => setForm({ ...form, videoUrl: e.target.value })}
                className="w-full px-3 py-2 rounded border font-sans text-xs"
                style={{ background: "var(--color-input)", borderColor: "var(--color-border)", color: "var(--color-foreground)" }}
              />
              {form.videoUrl && /\.(mp4|webm|mov|m4v)(\?|$)/i.test(form.videoUrl) && (
                <video controls playsInline src={form.videoUrl} className="w-full max-h-64 rounded border mt-1" style={{ borderColor: "var(--color-border)" }} />
              )}
            </div>

            {/* Audio Upload + Direct URL */}
            <div className="rounded-lg border p-4 space-y-3" style={{ borderColor: "var(--color-border)", background: "rgba(255,255,255,0.02)" }}>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <div className="font-sans text-xs uppercase tracking-widest font-semibold" style={{ color: "var(--color-gold)" }}>
                    Podcast Audio File (MP3, M4A, WAV — up to 200 MB)
                  </div>
                  <div className="font-sans text-xs" style={{ color: "var(--color-muted-foreground)" }}>
                    Uploading an MP3 plays it right on your website AND publishes it to your RSS feed.
                  </div>
                </div>
                <label className="btn-outline-gold py-2 px-4 text-xs cursor-pointer">
                  {uploadingAudio ? <Loader2 size={13} className="animate-spin" /> : <Upload size={13} />}
                  {uploadingAudio ? "Uploading Audio…" : "Upload Audio File"}
                  <input
                    type="file"
                    accept="audio/*"
                    className="hidden"
                    disabled={uploadingAudio}
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) handleFileUpload(file, "audio");
                    }}
                  />
                </label>
              </div>
              <input
                type="text"
                placeholder="Or paste an existing MP3 URL (https://...)"
                value={form.audioUrl}
                onChange={(e) => setForm({ ...form, audioUrl: e.target.value })}
                className="w-full px-3 py-2 rounded border font-sans text-xs"
                style={{ background: "var(--color-input)", borderColor: "var(--color-border)", color: "var(--color-foreground)" }}
              />
              {form.audioUrl && (
                <audio controls src={form.audioUrl} className="w-full h-10 mt-1" />
              )}
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block font-sans text-xs uppercase tracking-widest mb-1" style={{ color: "var(--color-muted-foreground)" }}>
                  External Link (Optional YouTube / Spotify)
                </label>
                <input
                  type="url"
                  placeholder="https://www.youtube.com/@LesLaMotte"
                  value={form.externalUrl}
                  onChange={(e) => setForm({ ...form, externalUrl: e.target.value })}
                  className="w-full px-3 py-2 rounded border font-sans text-sm"
                  style={{ background: "var(--color-input)", borderColor: "var(--color-border)", color: "var(--color-foreground)" }}
                />
              </div>
              <div>
                <label className="block font-sans text-xs uppercase tracking-widest mb-1" style={{ color: "var(--color-muted-foreground)" }}>
                  Episode Cover Art (Optional)
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    placeholder="Upload or paste image URL"
                    value={form.coverImageUrl}
                    onChange={(e) => setForm({ ...form, coverImageUrl: e.target.value })}
                    className="flex-1 px-3 py-2 rounded border font-sans text-xs"
                    style={{ background: "var(--color-input)", borderColor: "var(--color-border)", color: "var(--color-foreground)" }}
                  />
                  <label
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded border font-sans text-xs cursor-pointer shrink-0"
                    style={{ borderColor: "var(--color-border)", color: "var(--color-gold)" }}
                  >
                    {uploadingCover ? <Loader2 size={12} className="animate-spin" /> : <Upload size={12} />}
                    Upload
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      disabled={uploadingCover}
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) handleFileUpload(file, "cover");
                      }}
                    />
                  </label>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between pt-2">
              <label className="inline-flex items-center gap-2 font-sans text-sm cursor-pointer" style={{ color: "var(--color-foreground)" }}>
                <input
                  type="checkbox"
                  checked={form.published}
                  onChange={(e) => setForm({ ...form, published: e.target.checked })}
                />
                Published (visible on website &amp; included in RSS feed)
              </label>

              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="px-4 py-2 rounded border font-sans text-xs"
                  style={{ borderColor: "var(--color-border)", color: "var(--color-muted-foreground)" }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={createMutation.isPending || updateMutation.isPending}
                  className="btn-outline-gold py-2 px-6 text-xs"
                >
                  <Save size={14} />
                  {form.id ? "Save Changes" : "Publish Episode"}
                </button>
              </div>
            </div>
          </form>
        )}

        {/* Episode List */}
        {episodesQuery.isLoading ? (
          <div className="py-16 text-center">
            <Loader2 size={28} className="animate-spin mx-auto" style={{ color: "var(--color-gold)" }} />
          </div>
        ) : (
          <div className="space-y-4">
            {episodes.map((ep) => (
              <div
                key={ep.id}
                className="rounded-xl border p-5"
                style={{ background: "var(--color-card)", borderColor: "var(--color-border)" }}
              >
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex flex-wrap items-center gap-2 mb-1.5">
                      <span className="font-display text-lg tracking-wider" style={{ color: "var(--color-gold)" }}>
                        EP {String(ep.episodeNumber).padStart(3, "0")}
                      </span>
                      <span
                        className="px-2 py-0.5 rounded-full font-sans text-[11px]"
                        style={{ background: "rgba(212,168,67,0.12)", color: "var(--color-gold)" }}
                      >
                        {ep.category}
                      </span>
                      {ep.videoUrl && (
                        <span
                          className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full font-sans text-[11px]"
                          style={{ background: "rgba(96,165,250,0.15)", color: "#60a5fa" }}
                        >
                          <Video size={11} /> Video Ready
                        </span>
                      )}
                      <span
                        className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full font-sans text-[11px]"
                        style={{
                          background: ep.audioUrl ? "rgba(74,222,128,0.14)" : "rgba(255,255,255,0.06)",
                          color: ep.audioUrl ? "#4ade80" : "var(--color-muted-foreground)",
                        }}
                      >
                        {ep.audioUrl ? <CheckCircle2 size={11} /> : <Headphones size={11} />}
                        {ep.audioUrl ? "Audio Ready (In RSS)" : ep.videoUrl ? "Video Only" : "No Media Uploaded Yet"}
                      </span>
                      {!ep.published && (
                        <span className="px-2 py-0.5 rounded-full font-sans text-[11px]" style={{ background: "rgba(239,68,68,0.15)", color: "#f87171" }}>
                          Draft
                        </span>
                      )}
                    </div>
                    <h3 className="font-sans text-base font-semibold mb-1" style={{ color: "var(--color-foreground)" }}>
                      {ep.title}
                    </h3>
                    <p className="font-sans text-xs leading-relaxed" style={{ color: "var(--color-muted-foreground)" }}>
                      {ep.description}
                    </p>
                    {ep.audioUrl && (
                      <audio controls src={ep.audioUrl} className="w-full h-9 mt-3" />
                    )}
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => openEditForm(ep)}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded border font-sans text-xs"
                      style={{ borderColor: "var(--color-border)", color: "var(--color-gold)" }}
                    >
                      <Edit3 size={12} /> {ep.audioUrl || ep.videoUrl ? "Edit" : "Add Video / Audio"}
                    </button>
                    <button
                      type="button"
                      onClick={() => updateMutation.mutate({ id: ep.id, published: !ep.published })}
                      title={ep.published ? "Unpublish" : "Publish"}
                      className="p-2 rounded border"
                      style={{ borderColor: "var(--color-border)", color: "var(--color-muted-foreground)" }}
                    >
                      {ep.published ? <EyeOff size={13} /> : <Eye size={13} />}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        if (window.confirm(`Delete "${ep.title}"?`)) {
                          deleteMutation.mutate({ id: ep.id });
                        }
                      }}
                      title="Delete Episode"
                      className="p-2 rounded border"
                      style={{ borderColor: "rgba(239,68,68,0.35)", color: "#f87171" }}
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
