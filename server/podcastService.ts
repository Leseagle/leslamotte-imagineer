import { desc, eq } from "drizzle-orm";
import { podcastEpisodes, type InsertPodcastEpisode, type PodcastEpisode } from "../drizzle/schema";
import { getDb } from "./db";
import { ensureDatabaseTables } from "./dbInit";

export interface SeedPodcastEpisode {
  episodeNumber: number;
  slug: string;
  title: string;
  description: string;
  category: string;
  duration: string;
  publishedAt: string;
  externalUrl: string;
}

export const SEED_PODCAST_EPISODES: SeedPodcastEpisode[] = [
  {
    episodeNumber: 12,
    slug: "ep-012-imagineering-your-future",
    title: "Imagineering Your Future: Turning Vision Into Reality",
    description:
      "Les shares the core principles behind his Imagineer philosophy — how anyone can transform their biggest dreams into actionable plans and real-world results.",
    category: "Motivation",
    duration: "42:00",
    publishedAt: "2024-01-15T12:00:00Z",
    externalUrl: "https://www.youtube.com/@LesLaMotte",
  },
  {
    episodeNumber: 11,
    slug: "ep-011-faith-music-and-the-creative-life",
    title: "Faith, Music & the Creative Life",
    description:
      "A deep conversation about how faith shapes the creative process, from writing gospel songs to designing award-winning graphics and publishing books.",
    category: "Faith & Creativity",
    duration: "38:00",
    publishedAt: "2023-11-15T12:00:00Z",
    externalUrl: "https://www.youtube.com/@LesLaMotte",
  },
  {
    episodeNumber: 10,
    slug: "ep-010-solartrek-driving-across-america",
    title: "SolarTrek: Driving Across America on Sunshine",
    description:
      "Les recounts his cross-country SolarTrek journey — the planning, the challenges, the communities he met, and the message of clean energy for everyone.",
    category: "SolarTrek",
    duration: "55:00",
    publishedAt: "2023-09-15T12:00:00Z",
    externalUrl: "https://www.youtube.com/@LesLaMotte",
  },
  {
    episodeNumber: 9,
    slug: "ep-009-publishing-your-first-book",
    title: "Publishing Your First Book: A Step-by-Step Guide",
    description:
      "Les walks through the entire self-publishing process — from manuscript to printed book — drawing on his experience publishing 7 books across multiple genres.",
    category: "Publishing",
    duration: "47:00",
    publishedAt: "2023-07-15T12:00:00Z",
    externalUrl: "https://www.youtube.com/@LesLaMotte",
  },
  {
    episodeNumber: 8,
    slug: "ep-008-power-of-gratitude",
    title: "The Power of Gratitude in Business and Life",
    description:
      "How cultivating a gratitude practice can transform your entrepreneurial mindset, improve relationships, and open unexpected doors of opportunity.",
    category: "Entrepreneurship",
    duration: "33:00",
    publishedAt: "2023-05-15T12:00:00Z",
    externalUrl: "https://www.youtube.com/@LesLaMotte",
  },
  {
    episodeNumber: 7,
    slug: "ep-007-qa-most-asked-questions",
    title: "Q&A: Your Most Asked Questions Answered",
    description:
      "Les answers listener questions about motivation, music, writing, solar energy, and the Imagineer lifestyle. Packed with practical wisdom and personal stories.",
    category: "Q&A",
    duration: "50:00",
    publishedAt: "2023-03-15T12:00:00Z",
    externalUrl: "https://www.youtube.com/@LesLaMotte",
  },
  {
    episodeNumber: 6,
    slug: "ep-006-designing-a-life-worth-living",
    title: "Designing a Life Worth Living",
    description:
      "Les applies his graphic design principles to life architecture — how intentional design thinking can reshape your career, relationships, and daily habits.",
    category: "Motivation",
    duration: "44:00",
    publishedAt: "2023-01-15T12:00:00Z",
    externalUrl: "https://www.youtube.com/@LesLaMotte",
  },
  {
    episodeNumber: 5,
    slug: "ep-005-music-as-ministry",
    title: "Music as Ministry: The Gospel of Sound",
    description:
      "An intimate look at how Les uses music as a vehicle for ministry — the songwriting process, performing for thousands, and the spiritual weight of every lyric.",
    category: "Faith & Creativity",
    duration: "41:00",
    publishedAt: "2022-11-15T12:00:00Z",
    externalUrl: "https://www.youtube.com/@LesLaMotte",
  },
  {
    episodeNumber: 4,
    slug: "ep-004-electric-vehicles-clean-energy",
    title: "Electric Vehicles & the Future of Clean Energy",
    description:
      "Les dives into the EV revolution, what it means for everyday Americans, and how his SolarTrek experience changed his perspective on energy independence.",
    category: "SolarTrek",
    duration: "36:00",
    publishedAt: "2022-09-15T12:00:00Z",
    externalUrl: "https://www.youtube.com/@LesLaMotte",
  },
  {
    episodeNumber: 3,
    slug: "ep-003-entrepreneurs-mindset",
    title: "The Entrepreneur's Mindset: Risk, Resilience & Reward",
    description:
      "From graphic design studio to published author and motivational speaker — Les traces his entrepreneurial journey and the mindset shifts that made it possible.",
    category: "Entrepreneurship",
    duration: "52:00",
    publishedAt: "2022-07-15T12:00:00Z",
    externalUrl: "https://www.youtube.com/@LesLaMotte",
  },
  {
    episodeNumber: 2,
    slug: "ep-002-writing-your-story",
    title: "Writing Your Story Before It Writes You",
    description:
      "Why every person has a book inside them, how to find your unique voice, and the practical steps Les took to go from idea to published author seven times over.",
    category: "Publishing",
    duration: "39:00",
    publishedAt: "2022-05-15T12:00:00Z",
    externalUrl: "https://www.youtube.com/@LesLaMotte",
  },
  {
    episodeNumber: 1,
    slug: "ep-001-welcome-to-qa-imagineer-pilot",
    title: "Welcome to Q&A — The Imagineer Pilot",
    description:
      "The very first episode: Les introduces himself, the show's mission, and what it means to be an Imagineer. A foundational listen for every new follower.",
    category: "Motivation",
    duration: "28:00",
    publishedAt: "2022-03-15T12:00:00Z",
    externalUrl: "https://www.youtube.com/@LesLaMotte",
  },
];

function fallbackSeedEpisodes(): PodcastEpisode[] {
  const now = new Date();
  return SEED_PODCAST_EPISODES.map((ep, idx) => ({
    id: 1000 + idx,
    episodeNumber: ep.episodeNumber,
    slug: ep.slug,
    title: ep.title,
    description: ep.description,
    category: ep.category,
    duration: ep.duration,
    publishedAt: new Date(ep.publishedAt),
    audioUrl: null,
    audioFileKey: null,
    audioSizeBytes: null,
    audioMimeType: null,
    videoUrl: null,
    coverImageUrl: null,
    externalUrl: ep.externalUrl,
    published: true,
    createdAt: now,
    updatedAt: now,
  }));
}

export function slugifyPodcastTitle(title: string, episodeNumber: number): string {
  const base = title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
  return `ep-${String(episodeNumber).padStart(3, "0")}-${base || "episode"}-${Date.now().toString(36)}`;
}

export async function listPublishedPodcastEpisodes(): Promise<PodcastEpisode[]> {
  await ensureDatabaseTables();
  const db = await getDb();
  if (!db) return fallbackSeedEpisodes();
  try {
    const rows = await db
      .select()
      .from(podcastEpisodes)
      .where(eq(podcastEpisodes.published, true))
      .orderBy(desc(podcastEpisodes.episodeNumber), desc(podcastEpisodes.publishedAt));
    return rows.length > 0 ? rows : fallbackSeedEpisodes();
  } catch (err) {
    console.warn("[Podcast] listPublished fallback:", err);
    return fallbackSeedEpisodes();
  }
}

export async function listAllPodcastEpisodes(): Promise<PodcastEpisode[]> {
  await ensureDatabaseTables();
  const db = await getDb();
  if (!db) return fallbackSeedEpisodes();
  return db
    .select()
    .from(podcastEpisodes)
    .orderBy(desc(podcastEpisodes.episodeNumber), desc(podcastEpisodes.publishedAt));
}

export async function createPodcastEpisode(
  data: Omit<InsertPodcastEpisode, "id" | "createdAt" | "updatedAt">
) {
  await ensureDatabaseTables();
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.insert(podcastEpisodes).values(data);
  const [created] = await db
    .select()
    .from(podcastEpisodes)
    .where(eq(podcastEpisodes.slug, data.slug))
    .limit(1);
  return created;
}

export async function updatePodcastEpisode(
  id: number,
  data: Partial<Omit<InsertPodcastEpisode, "id" | "createdAt" | "updatedAt">>
) {
  await ensureDatabaseTables();
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.update(podcastEpisodes).set(data).where(eq(podcastEpisodes.id, id));
  const [updated] = await db
    .select()
    .from(podcastEpisodes)
    .where(eq(podcastEpisodes.id, id))
    .limit(1);
  return updated;
}

export async function deletePodcastEpisode(id: number) {
  await ensureDatabaseTables();
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.delete(podcastEpisodes).where(eq(podcastEpisodes.id, id));
  return { success: true };
}

function escapeXml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function toAbsoluteUrl(url: string, siteOrigin: string): string {
  if (/^https?:\/\//i.test(url)) return url;
  const cleanOrigin = siteOrigin.replace(/\/+$/, "");
  const cleanPath = url.startsWith("/") ? url : `/${url}`;
  return `${cleanOrigin}${cleanPath}`;
}

export function buildPodcastRssXml(episodes: PodcastEpisode[], siteOrigin = "https://leslamotte.com"): string {
  const origin = siteOrigin.replace(/\/+$/, "");
  const feedUrl = `${origin}/api/podcast/rss.xml`;
  const showUrl = `${origin}/podcast`;
  const coverUrl = `${origin}/og-image.jpg`;
  const nowRfc2822 = new Date().toUTCString();

  const itemsXml = episodes
    .filter((ep) => ep.published)
    .map((ep) => {
      const pubDate = new Date(ep.publishedAt || ep.createdAt || Date.now()).toUTCString();
      const epLink = ep.externalUrl || showUrl;
      const mediaEnclosureUrl = ep.audioUrl || (ep.videoUrl && /\.(mp4|m4v|mov|webm)(\?|$)/i.test(ep.videoUrl) ? ep.videoUrl : null);
      const mediaEnclosureMime = ep.audioUrl
        ? ep.audioMimeType || "audio/mpeg"
        : ep.videoUrl?.toLowerCase().includes(".webm")
          ? "video/webm"
          : "video/mp4";
      const enclosureXml = mediaEnclosureUrl
        ? `\n      <enclosure url="${escapeXml(toAbsoluteUrl(mediaEnclosureUrl, origin))}" length="${Math.max(0, ep.audioSizeBytes || 0)}" type="${escapeXml(mediaEnclosureMime)}" />`
        : "";
      const imageXml = ep.coverImageUrl
        ? `\n      <itunes:image href="${escapeXml(toAbsoluteUrl(ep.coverImageUrl, origin))}" />`
        : "";

      return `    <item>
      <title>${escapeXml(ep.title)}</title>
      <description>${escapeXml(ep.description)}</description>
      <link>${escapeXml(epLink)}</link>
      <guid isPermaLink="false">${escapeXml(`leslamotte-podcast-${ep.slug}`)}</guid>
      <pubDate>${pubDate}</pubDate>
      <itunes:episode>${ep.episodeNumber}</itunes:episode>
      <itunes:duration>${escapeXml(ep.duration || "30:00")}</itunes:duration>
      <itunes:explicit>false</itunes:explicit>
      <itunes:summary>${escapeXml(ep.description)}</itunes:summary>${enclosureXml}${imageXml}
    </item>`;
    })
    .join("\n");

  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0"
  xmlns:itunes="http://www.itunes.com/dtds/podcast-1.0.dtd"
  xmlns:atom="http://www.w3.org/2005/Atom"
  xmlns:content="http://purl.org/rss/1.0/modules/content/">
  <channel>
    <title>Q&amp;A Radio &amp; Podcast — Les LaMotte</title>
    <link>${escapeXml(showUrl)}</link>
    <atom:link href="${escapeXml(feedUrl)}" rel="self" type="application/rss+xml" />
    <language>en-us</language>
    <copyright>© ${new Date().getFullYear()} Les LaMotte</copyright>
    <lastBuildDate>${nowRfc2822}</lastBuildDate>
    <description>Candid conversations on faith, creativity, music, entrepreneurship, SolarTrek clean mobility, and living the Imagineer life with Les LaMotte.</description>
    <itunes:author>Les LaMotte</itunes:author>
    <itunes:summary>Candid conversations on faith, creativity, music, entrepreneurship, SolarTrek clean mobility, and living the Imagineer life with Les LaMotte.</itunes:summary>
    <itunes:type>episodic</itunes:type>
    <itunes:explicit>false</itunes:explicit>
    <itunes:owner>
      <itunes:name>Les LaMotte</itunes:name>
      <itunes:email>Les@LesLaMotte.com</itunes:email>
    </itunes:owner>
    <itunes:image href="${escapeXml(coverUrl)}" />
    <itunes:category text="Education">
      <itunes:category text="Self-Improvement" />
    </itunes:category>
    <itunes:category text="Religion &amp; Spirituality" />
${itemsXml}
  </channel>
</rss>
`;
}
