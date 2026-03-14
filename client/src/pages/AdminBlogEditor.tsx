import { useState, useEffect, useCallback } from "react";
import { useLocation, Link } from "wouter";
import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Placeholder from "@tiptap/extension-placeholder";
import CharacterCount from "@tiptap/extension-character-count";
import TiptapLink from "@tiptap/extension-link";
import TextAlign from "@tiptap/extension-text-align";
import Underline from "@tiptap/extension-underline";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import { getLoginUrl } from "@/const";
import {
  Loader2,
  Save,
  Eye,
  EyeOff,
  ArrowLeft,
  Shield,
  Bold,
  Italic,
  UnderlineIcon,
  Strikethrough,
  Heading1,
  Heading2,
  Heading3,
  List,
  ListOrdered,
  Quote,
  Minus,
  Undo,
  Redo,
  Link as LinkIcon,
  AlignLeft,
  AlignCenter,
  AlignRight,
  Code,
} from "lucide-react";

const CATEGORIES = ["General", "Motivation", "Music", "SolarTrek", "Publishing", "Entrepreneurship", "Faith", "History"];

function slugify(text: string) {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .trim();
}

// ── Toolbar Button ────────────────────────────────────────────────────────────
function ToolbarBtn({
  onClick,
  active,
  title,
  children,
  disabled,
}: {
  onClick: () => void;
  active?: boolean;
  title: string;
  children: React.ReactNode;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      title={title}
      className="p-1.5 rounded transition-colors disabled:opacity-30"
      style={{
        background: active ? "oklch(0.82 0.1 75 / 0.2)" : "transparent",
        color: active ? "var(--color-gold)" : "var(--color-muted-foreground)",
        border: active ? "1px solid oklch(0.82 0.1 75 / 0.3)" : "1px solid transparent",
      }}
      onMouseOver={(e) => { if (!active) (e.currentTarget as HTMLButtonElement).style.background = "oklch(0.82 0.1 75 / 0.08)"; }}
      onMouseOut={(e) => { if (!active) (e.currentTarget as HTMLButtonElement).style.background = "transparent"; }}
    >
      {children}
    </button>
  );
}

// ── Divider ───────────────────────────────────────────────────────────────────
function ToolbarDivider() {
  return <div className="w-px h-5 mx-1" style={{ background: "var(--color-border)" }} />;
}

// ── Editor Toolbar ────────────────────────────────────────────────────────────
function EditorToolbar({ editor }: { editor: ReturnType<typeof useEditor> }) {
  if (!editor) return null;

  const addLink = () => {
    const url = window.prompt("Enter URL:");
    if (url) editor.chain().focus().setLink({ href: url }).run();
  };

  return (
    <div
      className="flex flex-wrap items-center gap-0.5 px-3 py-2"
      style={{ borderBottom: "1px solid var(--color-border)", background: "var(--color-surface)" }}
    >
      {/* History */}
      <ToolbarBtn onClick={() => editor.chain().focus().undo().run()} title="Undo" disabled={!editor.can().undo()}>
        <Undo size={15} />
      </ToolbarBtn>
      <ToolbarBtn onClick={() => editor.chain().focus().redo().run()} title="Redo" disabled={!editor.can().redo()}>
        <Redo size={15} />
      </ToolbarBtn>

      <ToolbarDivider />

      {/* Headings */}
      <ToolbarBtn onClick={() => editor.chain().focus().toggleHeading({ level: 1 }).run()} active={editor.isActive("heading", { level: 1 })} title="Heading 1">
        <Heading1 size={15} />
      </ToolbarBtn>
      <ToolbarBtn onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()} active={editor.isActive("heading", { level: 2 })} title="Heading 2">
        <Heading2 size={15} />
      </ToolbarBtn>
      <ToolbarBtn onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()} active={editor.isActive("heading", { level: 3 })} title="Heading 3">
        <Heading3 size={15} />
      </ToolbarBtn>

      <ToolbarDivider />

      {/* Inline marks */}
      <ToolbarBtn onClick={() => editor.chain().focus().toggleBold().run()} active={editor.isActive("bold")} title="Bold">
        <Bold size={15} />
      </ToolbarBtn>
      <ToolbarBtn onClick={() => editor.chain().focus().toggleItalic().run()} active={editor.isActive("italic")} title="Italic">
        <Italic size={15} />
      </ToolbarBtn>
      <ToolbarBtn onClick={() => editor.chain().focus().toggleUnderline().run()} active={editor.isActive("underline")} title="Underline">
        <UnderlineIcon size={15} />
      </ToolbarBtn>
      <ToolbarBtn onClick={() => editor.chain().focus().toggleStrike().run()} active={editor.isActive("strike")} title="Strikethrough">
        <Strikethrough size={15} />
      </ToolbarBtn>
      <ToolbarBtn onClick={() => editor.chain().focus().toggleCode().run()} active={editor.isActive("code")} title="Inline code">
        <Code size={15} />
      </ToolbarBtn>
      <ToolbarBtn onClick={addLink} active={editor.isActive("link")} title="Add link">
        <LinkIcon size={15} />
      </ToolbarBtn>

      <ToolbarDivider />

      {/* Lists */}
      <ToolbarBtn onClick={() => editor.chain().focus().toggleBulletList().run()} active={editor.isActive("bulletList")} title="Bullet list">
        <List size={15} />
      </ToolbarBtn>
      <ToolbarBtn onClick={() => editor.chain().focus().toggleOrderedList().run()} active={editor.isActive("orderedList")} title="Numbered list">
        <ListOrdered size={15} />
      </ToolbarBtn>
      <ToolbarBtn onClick={() => editor.chain().focus().toggleBlockquote().run()} active={editor.isActive("blockquote")} title="Blockquote">
        <Quote size={15} />
      </ToolbarBtn>
      <ToolbarBtn onClick={() => editor.chain().focus().setHorizontalRule().run()} title="Horizontal rule">
        <Minus size={15} />
      </ToolbarBtn>

      <ToolbarDivider />

      {/* Alignment */}
      <ToolbarBtn onClick={() => editor.chain().focus().setTextAlign("left").run()} active={editor.isActive({ textAlign: "left" })} title="Align left">
        <AlignLeft size={15} />
      </ToolbarBtn>
      <ToolbarBtn onClick={() => editor.chain().focus().setTextAlign("center").run()} active={editor.isActive({ textAlign: "center" })} title="Align center">
        <AlignCenter size={15} />
      </ToolbarBtn>
      <ToolbarBtn onClick={() => editor.chain().focus().setTextAlign("right").run()} active={editor.isActive({ textAlign: "right" })} title="Align right">
        <AlignRight size={15} />
      </ToolbarBtn>
    </div>
  );
}

// ── Main Component ────────────────────────────────────────────────────────────
export default function AdminBlogEditor({ postId }: { postId?: number }) {
  const [, navigate] = useLocation();
  const { user, loading, isAuthenticated } = useAuth();
  const isEditing = !!postId;

  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [excerpt, setExcerpt] = useState("");
  const [category, setCategory] = useState("General");
  const [readMinutes, setReadMinutes] = useState(3);
  const [published, setPublished] = useState(false);
  const [slugManuallyEdited, setSlugManuallyEdited] = useState(false);
  const [saveStatus, setSaveStatus] = useState<"idle" | "saving" | "saved" | "error">("idle");

  const utils = trpc.useUtils();

  // Load existing post if editing
  const { data: existingPost, isLoading: postLoading } = trpc.blog.adminGetPost.useQuery(
    { id: postId! },
    { enabled: isEditing && isAuthenticated && user?.role === "admin" }
  );

  const editor = useEditor({
    extensions: [
      StarterKit,
      Underline,
      TiptapLink.configure({ openOnClick: false }),
      TextAlign.configure({ types: ["heading", "paragraph"] }),
      Placeholder.configure({ placeholder: "Start writing your post here…" }),
      CharacterCount,
    ],
    content: "",
    editorProps: {
      attributes: {
        class: "prose-editor focus:outline-none min-h-[400px] p-6",
      },
    },
  });

  // Populate form when editing
  useEffect(() => {
    if (existingPost && editor) {
      setTitle(existingPost.title);
      setSlug(existingPost.slug);
      setExcerpt(existingPost.excerpt);
      setCategory(existingPost.category);
      setReadMinutes(existingPost.readMinutes);
      setPublished(existingPost.published);
      setSlugManuallyEdited(true);
      editor.commands.setContent(existingPost.content);
    }
  }, [existingPost, editor]);

  // Auto-generate slug from title
  useEffect(() => {
    if (!slugManuallyEdited && title) {
      setSlug(slugify(title));
    }
  }, [title, slugManuallyEdited]);

  const createPost = trpc.blog.createPost.useMutation({
    onSuccess: () => {
      utils.blog.adminList.invalidate();
      utils.blog.listPosts.invalidate();
      setSaveStatus("saved");
      setTimeout(() => navigate("/admin/blog"), 1200);
    },
    onError: () => setSaveStatus("error"),
  });

  const updatePost = trpc.blog.adminUpdate.useMutation({
    onSuccess: () => {
      utils.blog.adminList.invalidate();
      utils.blog.listPosts.invalidate();
      setSaveStatus("saved");
      setTimeout(() => navigate("/admin/blog"), 1200);
    },
    onError: () => setSaveStatus("error"),
  });

  const handleSave = useCallback(
    (publishNow?: boolean) => {
      if (!editor) return;
      const content = editor.getHTML();
      const finalPublished = publishNow !== undefined ? publishNow : published;

      setSaveStatus("saving");

      if (isEditing && postId) {
        updatePost.mutate({ id: postId, title, slug, excerpt, content, category, readMinutes, published: finalPublished });
      } else {
        createPost.mutate({ title, slug, excerpt, content, category, readMinutes, published: finalPublished });
      }
    },
    [editor, title, slug, excerpt, category, readMinutes, published, isEditing, postId]
  );

  const wordCount = editor?.storage.characterCount?.words() ?? 0;
  const charCount = editor?.storage.characterCount?.characters() ?? 0;

  // ── Auth gates ──────────────────────────────────────────────────────────────
  if (loading || (isEditing && postLoading)) {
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
        <a href={getLoginUrl()} className="font-sans text-sm px-5 py-2 rounded-lg" style={{ background: "oklch(0.38 0.12 10)", color: "#fff" }}>Sign In</a>
      </div>
    );
  }

  if (user?.role !== "admin") {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-4" style={{ background: "var(--color-background)" }}>
        <Shield size={40} style={{ color: "oklch(0.65 0.2 25)" }} />
        <p className="font-display text-2xl" style={{ color: "var(--color-foreground)" }}>Access Denied</p>
        <Link href="/" className="font-sans text-sm" style={{ color: "var(--color-gold)" }}>← Back to site</Link>
      </div>
    );
  }

  const isSaving = createPost.isPending || updatePost.isPending;

  return (
    <div className="min-h-screen" style={{ background: "var(--color-background)" }}>
      {/* Header */}
      <div style={{ borderBottom: "1px solid var(--color-border)", background: "var(--color-surface)" }}>
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Link href="/admin/blog" className="flex items-center gap-1.5 font-sans text-sm hover:opacity-80 transition-opacity" style={{ color: "var(--color-muted-foreground)" }}>
              <ArrowLeft size={14} /> Blog Admin
            </Link>
            <span style={{ color: "var(--color-border)" }}>›</span>
            <span className="font-display text-lg" style={{ color: "var(--color-foreground)" }}>
              {isEditing ? "Edit Post" : "New Post"}
            </span>
          </div>

          <div className="flex items-center gap-2">
            {/* Status indicator */}
            {saveStatus === "saved" && (
              <span className="font-sans text-xs" style={{ color: "oklch(0.65 0.15 145)" }}>✓ Saved</span>
            )}
            {saveStatus === "error" && (
              <span className="font-sans text-xs" style={{ color: "oklch(0.65 0.2 25)" }}>Save failed</span>
            )}

            {/* Save as draft */}
            <button
              onClick={() => handleSave(false)}
              disabled={isSaving || !title.trim()}
              className="flex items-center gap-2 font-sans text-sm px-4 py-2 rounded-lg transition-opacity disabled:opacity-40 hover:opacity-80"
              style={{ background: "var(--color-surface)", border: "1px solid var(--color-border)", color: "var(--color-foreground)" }}
            >
              {isSaving && !published ? <Loader2 size={14} className="animate-spin" /> : <Save size={14} />}
              Save Draft
            </button>

            {/* Publish */}
            <button
              onClick={() => handleSave(true)}
              disabled={isSaving || !title.trim() || !excerpt.trim()}
              className="flex items-center gap-2 font-sans text-sm px-4 py-2 rounded-lg transition-opacity disabled:opacity-40 hover:opacity-90"
              style={{ background: "var(--color-gold)", color: "oklch(0.06 0.004 60)" }}
            >
              {isSaving && published ? <Loader2 size={14} className="animate-spin" /> : <Eye size={14} />}
              {published ? "Update & Publish" : "Publish"}
            </button>
          </div>
        </div>
      </div>

      {/* Body */}
      <div className="max-w-6xl mx-auto px-6 py-8 grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Editor column */}
        <div className="lg:col-span-2 space-y-4">
          {/* Title */}
          <input
            type="text"
            placeholder="Post title…"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full font-display text-3xl bg-transparent border-0 border-b-2 pb-3 outline-none transition-colors"
            style={{
              borderColor: title ? "var(--color-gold)" : "var(--color-border)",
              color: "var(--color-foreground)",
            }}
          />

          {/* Rich text editor */}
          <div
            className="rounded-xl overflow-hidden"
            style={{ border: "1px solid var(--color-border)", background: "var(--color-surface)" }}
          >
            <EditorToolbar editor={editor} />
            <EditorContent editor={editor} />
            {/* Word count */}
            <div
              className="flex items-center justify-end gap-4 px-6 py-2 font-sans text-xs"
              style={{ borderTop: "1px solid var(--color-border)", color: "var(--color-muted-foreground)" }}
            >
              <span>{wordCount} words</span>
              <span>{charCount} characters</span>
            </div>
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-4">
          {/* Publish status */}
          <div
            className="rounded-xl p-4 space-y-3"
            style={{ background: "var(--color-surface)", border: "1px solid var(--color-border)" }}
          >
            <h3 className="font-display text-sm uppercase tracking-wider" style={{ color: "var(--color-gold)" }}>
              Status
            </h3>
            <div className="flex items-center justify-between">
              <span className="font-sans text-sm" style={{ color: "var(--color-foreground)" }}>
                {published ? "Published" : "Draft"}
              </span>
              <button
                type="button"
                onClick={() => setPublished((p) => !p)}
                className="flex items-center gap-1.5 font-sans text-xs px-3 py-1.5 rounded-full transition-colors"
                style={{
                  background: published ? "oklch(0.65 0.15 145 / 0.12)" : "oklch(0.65 0.1 220 / 0.12)",
                  border: `1px solid ${published ? "oklch(0.65 0.15 145 / 0.3)" : "oklch(0.65 0.1 220 / 0.3)"}`,
                  color: published ? "oklch(0.65 0.15 145)" : "oklch(0.65 0.1 220)",
                }}
              >
                {published ? <Eye size={12} /> : <EyeOff size={12} />}
                {published ? "Live" : "Draft"}
              </button>
            </div>
          </div>

          {/* Metadata */}
          <div
            className="rounded-xl p-4 space-y-4"
            style={{ background: "var(--color-surface)", border: "1px solid var(--color-border)" }}
          >
            <h3 className="font-display text-sm uppercase tracking-wider" style={{ color: "var(--color-gold)" }}>
              Metadata
            </h3>

            {/* Slug */}
            <div>
              <label className="font-sans text-xs uppercase tracking-wider block mb-1.5" style={{ color: "var(--color-muted-foreground)" }}>
                URL Slug
              </label>
              <input
                type="text"
                value={slug}
                onChange={(e) => { setSlug(slugify(e.target.value)); setSlugManuallyEdited(true); }}
                placeholder="post-url-slug"
                className="w-full font-mono text-xs px-3 py-2 rounded-lg outline-none transition-colors"
                style={{
                  background: "oklch(0.06 0.004 60 / 0.6)",
                  border: "1px solid var(--color-border)",
                  color: "var(--color-gold-dim)",
                }}
              />
              <p className="font-sans text-xs mt-1" style={{ color: "var(--color-muted-foreground)", opacity: 0.6 }}>
                /blog/{slug || "post-slug"}
              </p>
            </div>

            {/* Category */}
            <div>
              <label className="font-sans text-xs uppercase tracking-wider block mb-1.5" style={{ color: "var(--color-muted-foreground)" }}>
                Category
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full font-sans text-sm px-3 py-2 rounded-lg outline-none transition-colors"
                style={{
                  background: "oklch(0.06 0.004 60 / 0.6)",
                  border: "1px solid var(--color-border)",
                  color: "var(--color-foreground)",
                }}
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c} style={{ background: "oklch(0.1 0.004 60)" }}>{c}</option>
                ))}
              </select>
            </div>

            {/* Read time */}
            <div>
              <label className="font-sans text-xs uppercase tracking-wider block mb-1.5" style={{ color: "var(--color-muted-foreground)" }}>
                Read Time (minutes)
              </label>
              <input
                type="number"
                min={1}
                max={60}
                value={readMinutes}
                onChange={(e) => setReadMinutes(Number(e.target.value))}
                className="w-full font-sans text-sm px-3 py-2 rounded-lg outline-none transition-colors"
                style={{
                  background: "oklch(0.06 0.004 60 / 0.6)",
                  border: "1px solid var(--color-border)",
                  color: "var(--color-foreground)",
                }}
              />
            </div>
          </div>

          {/* Excerpt */}
          <div
            className="rounded-xl p-4 space-y-3"
            style={{ background: "var(--color-surface)", border: "1px solid var(--color-border)" }}
          >
            <h3 className="font-display text-sm uppercase tracking-wider" style={{ color: "var(--color-gold)" }}>
              Excerpt
            </h3>
            <textarea
              value={excerpt}
              onChange={(e) => setExcerpt(e.target.value)}
              placeholder="A brief summary shown in the blog listing…"
              rows={4}
              className="w-full font-sans text-sm px-3 py-2 rounded-lg outline-none resize-none transition-colors"
              style={{
                background: "oklch(0.06 0.004 60 / 0.6)",
                border: "1px solid var(--color-border)",
                color: "var(--color-foreground)",
              }}
            />
            <p className="font-sans text-xs" style={{ color: "var(--color-muted-foreground)", opacity: 0.6 }}>
              {excerpt.length}/300 characters
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
