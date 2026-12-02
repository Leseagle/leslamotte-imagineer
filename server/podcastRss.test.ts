import { describe, expect, it } from "vitest";
import { buildPodcastRssXml } from "./podcastService";
import type { PodcastEpisode } from "../drizzle/schema";

describe("Podcast RSS feed generator", () => {
  it("generates valid RSS 2.0 + iTunes XML with enclosures and proper XML escaping", () => {
    const now = new Date("2026-12-02T12:00:00Z");
    const sampleEpisodes: PodcastEpisode[] = [
      {
        id: 1,
        episodeNumber: 13,
        slug: "ep-013-faith-and-future",
        title: 'Faith & Future: "Imagineering" Today',
        description: "Les discusses faith, music & clean energy <live>.",
        category: "Motivation",
        duration: "42:15",
        publishedAt: now,
        audioUrl: "/api/uploads/podcast/audio/ep13.mp3",
        audioFileKey: "podcast/audio/ep13.mp3",
        audioSizeBytes: 24500000,
        audioMimeType: "audio/mpeg",
        videoUrl: null,
        coverImageUrl: "/api/uploads/podcast/cover/ep13.jpg",
        externalUrl: "https://leslamotte.com/podcast",
        published: true,
        createdAt: now,
        updatedAt: now,
      },
      {
        id: 2,
        episodeNumber: 14,
        slug: "ep-014-draft-episode",
        title: "Unpublished Draft Episode",
        description: "Should not appear in RSS feed.",
        category: "Q&A",
        duration: "20:00",
        publishedAt: now,
        audioUrl: "/api/uploads/podcast/audio/ep14.mp3",
        audioFileKey: "podcast/audio/ep14.mp3",
        audioSizeBytes: 12000000,
        audioMimeType: "audio/mpeg",
        videoUrl: null,
        coverImageUrl: null,
        externalUrl: null,
        published: false,
        createdAt: now,
        updatedAt: now,
      },
    ];

    const xml = buildPodcastRssXml(sampleEpisodes, "https://leslamotte.com");
    expect(xml).toContain('<?xml version="1.0" encoding="UTF-8"?>');
    expect(xml).toContain('xmlns:itunes="http://www.itunes.com/dtds/podcast-1.0.dtd"');
    expect(xml).toContain('href="https://leslamotte.com/api/podcast/rss.xml"');
    expect(xml).toContain("Faith &amp; Future: &quot;Imagineering&quot; Today");
    expect(xml).toContain("&lt;live&gt;");
    expect(xml).toContain(
      '<enclosure url="https://leslamotte.com/api/uploads/podcast/audio/ep13.mp3" length="24500000" type="audio/mpeg" />'
    );
    expect(xml).toContain("<itunes:duration>42:15</itunes:duration>");
    expect(xml).not.toContain("Unpublished Draft Episode");
  });
});
