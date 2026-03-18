import { useEffect } from "react";
import { Link, useParams } from "wouter";
import { ArrowRight, Calendar, Clock, ArrowLeft } from "lucide-react";
import { trpc } from "@/lib/trpc";
import type { BlogPost } from "../../../drizzle/schema";

function BlogCard({ post }: { post: BlogPost }) {
  return (
    <Link href={`/blog/${post.id}`}>
      <div className="dark-card hover-lift cursor-pointer h-full">
        <div
          className="h-36 flex items-center justify-center"
          style={{
            background: "linear-gradient(135deg, oklch(0.1 0.004 60) 0%, oklch(0.13 0.007 60) 100%)",
            borderBottom: "1px solid var(--color-border)",
          }}
        >
          <span className="gold-badge">{post.category}</span>
        </div>
        <div className="p-6">
          <div className="flex items-center gap-3 mb-3">
            <span className="flex items-center gap-1 font-sans text-xs" style={{ color: "var(--color-muted-foreground)" }}>
              <Calendar size={12} />
              {new Date(post.publishedAt).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
            </span>
            <span className="flex items-center gap-1 font-sans text-xs" style={{ color: "var(--color-muted-foreground)" }}>
              <Clock size={12} /> {post.readMinutes} min read
            </span>
          </div>
          <h3 className="font-display text-xl mb-2 leading-tight" style={{ color: "var(--color-foreground)" }}>
            {post.title}
          </h3>
          <p className="font-sans text-sm leading-relaxed mb-4 line-clamp-3" style={{ color: "var(--color-muted-foreground)" }}>
            {post.excerpt}
          </p>
          <span className="inline-flex items-center gap-1 font-sans text-sm font-medium" style={{ color: "var(--color-gold)" }}>
            Read More <ArrowRight size={14} />
          </span>
        </div>
      </div>
    </Link>
  );
}

export function BlogDetail() {
  const params = useParams<{ id: string }>();
  const { data: post, isLoading } = trpc.blog.getPost.useQuery({ id: Number(params.id) });

  useEffect(() => { window.scrollTo(0, 0); }, [params.id]);

  if (isLoading) {
    return (
      <div className="min-h-screen pt-20 flex items-center justify-center" style={{ background: "var(--color-background)" }}>
        <div className="font-display text-2xl" style={{ color: "var(--color-gold)" }}>Loading…</div>
      </div>
    );
  }

  if (!post) {
    return (
      <div className="min-h-screen pt-20 flex flex-col items-center justify-center gap-4" style={{ background: "var(--color-background)" }}>
        <div className="font-display text-2xl" style={{ color: "var(--color-foreground)" }}>Post not found.</div>
        <Link href="/blog" className="btn-outline-gold">Back to Blog</Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen pt-20" style={{ background: "var(--color-background)" }}>
      <div className="container max-w-3xl py-16">
        <Link
          href="/blog"
          className="inline-flex items-center gap-2 font-sans text-sm mb-8 transition-colors hover:text-[oklch(0.82_0.1_75)]"
          style={{ color: "var(--color-muted-foreground)" }}
        >
          <ArrowLeft size={16} /> Back to Blog
        </Link>
        <div className="flex items-center gap-3 mb-4">
          <span className="gold-badge">{post.category}</span>
          <span className="flex items-center gap-1 font-sans text-xs" style={{ color: "var(--color-muted-foreground)" }}>
            <Calendar size={12} />
            {new Date(post.publishedAt).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })}
          </span>
          <span className="flex items-center gap-1 font-sans text-xs" style={{ color: "var(--color-muted-foreground)" }}>
            <Clock size={12} /> {post.readMinutes} min read
          </span>
        </div>
        <h1 className="font-display mb-6" style={{ fontSize: "clamp(2rem, 5vw, 3.5rem)", color: "var(--color-foreground)" }}>
          {post.title}
        </h1>
        <div className="gold-line mb-8" />
        <div
          className="font-sans text-base leading-relaxed"
          style={{ color: "var(--color-muted-foreground)" }}
          dangerouslySetInnerHTML={{ __html: post.content.replace(/\n/g, "<br/>") }}
        />
      </div>
    </div>
  );
}

export default function Blog() {
  const { data: posts, isLoading } = trpc.blog.listPosts.useQuery();

  useEffect(() => {
    const elements = document.querySelectorAll<HTMLElement>(".reveal, .reveal-left, .reveal-right");
    const observer = new IntersectionObserver(
      (entries) => { entries.forEach((e) => { if (e.isIntersecting) e.target.classList.add("visible"); }); },
      { threshold: 0.1, rootMargin: "0px 0px -40px 0px" }
    );
    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  return (
    <div className="min-h-screen pt-20" style={{ background: "var(--color-background)" }}>
      {/* Header */}
      <section
        className="py-20 text-center relative overflow-hidden"
        style={{
          background: "radial-gradient(ellipse 80% 60% at 50% 0%, oklch(0.82 0.1 75 / 0.05) 0%, transparent 70%), oklch(0.07 0.004 60)",
          borderBottom: "1px solid var(--color-border)",
        }}
      >
        <div className="container max-w-2xl">
          <span className="gold-badge mb-5 inline-block">Insights & Stories</span>
          <h1 className="font-display mb-4" style={{ fontSize: "clamp(3rem, 8vw, 6rem)", color: "var(--color-foreground)" }}>
            BLOG
          </h1>
          <div className="gold-line mx-auto mb-6" style={{ width: "60px" }} />
          <p className="font-sans text-base" style={{ color: "var(--color-muted-foreground)" }}>
            Thoughts on imagination, faith, entrepreneurship, music, and living the Imagineer life.
          </p>
        </div>
      </section>

      {/* Posts */}
      <section className="py-16 pb-24">
        <div className="container">
          {isLoading ? (
            <div className="text-center py-20">
              <div className="font-display text-2xl" style={{ color: "var(--color-gold)" }}>Loading posts…</div>
            </div>
          ) : !posts || posts.length === 0 ? (
            <div className="text-center py-20">
              <div className="font-display text-2xl mb-4" style={{ color: "var(--color-foreground)" }}>Coming Soon</div>
              <p className="font-sans text-sm" style={{ color: "var(--color-muted-foreground)" }}>
                Les is crafting new articles. Check back soon!
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
              {posts.map((post: BlogPost, i: number) => (
                <div key={post.id} className={`reveal delay-${Math.min((i % 3 + 1) * 100, 300)}`}>
                  <BlogCard post={post} />
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
