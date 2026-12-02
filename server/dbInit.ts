import mysql from "mysql2/promise";
import { SEED_MUSIC_ALBUMS } from "./musicCatalogSeed";
import { SEED_PODCAST_EPISODES } from "./podcastService";

let initialized = false;

/**
 * Ensures all MySQL tables exist (including the music store tables for albums,
 * individual songs/tracks, and Stripe orders/download tokens) and seeds initial
 * albums/tracks if the catalog is empty. Safe to call on every server boot.
 */
export async function ensureDatabaseTables(): Promise<{ ok: boolean; reason?: string }> {
  if (initialized) return { ok: true };
  const databaseUrl = process.env.DATABASE_URL;
  if (!databaseUrl) {
    console.warn("[DB Init] DATABASE_URL not set — skipping MySQL auto-initialization.");
    return { ok: false, reason: "DATABASE_URL not set" };
  }

  let conn: mysql.Connection | null = null;
  try {
    conn = await mysql.createConnection(databaseUrl);

    const statements: string[] = [
      `CREATE TABLE IF NOT EXISTS \`users\` (
        \`id\` int AUTO_INCREMENT NOT NULL,
        \`openId\` varchar(64) NOT NULL,
        \`name\` text,
        \`email\` varchar(320),
        \`loginMethod\` varchar(64),
        \`role\` enum('user','admin') NOT NULL DEFAULT 'user',
        \`createdAt\` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
        \`updatedAt\` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        \`lastSignedIn\` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
        PRIMARY KEY (\`id\`),
        UNIQUE KEY \`users_openId_unique\` (\`openId\`)
      )`,
      `CREATE TABLE IF NOT EXISTS \`blog_posts\` (
        \`id\` int AUTO_INCREMENT NOT NULL,
        \`title\` varchar(255) NOT NULL,
        \`slug\` varchar(255) NOT NULL,
        \`excerpt\` text NOT NULL,
        \`content\` text NOT NULL,
        \`category\` varchar(100) NOT NULL DEFAULT 'General',
        \`readMinutes\` int NOT NULL DEFAULT 3,
        \`published\` boolean NOT NULL DEFAULT false,
        \`publishedAt\` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
        \`createdAt\` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
        \`updatedAt\` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        PRIMARY KEY (\`id\`),
        UNIQUE KEY \`blog_posts_slug_unique\` (\`slug\`)
      )`,
      `CREATE TABLE IF NOT EXISTS \`contact_submissions\` (
        \`id\` int AUTO_INCREMENT NOT NULL,
        \`name\` varchar(255) NOT NULL,
        \`email\` varchar(320) NOT NULL,
        \`subject\` varchar(255),
        \`message\` text NOT NULL,
        \`createdAt\` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
        PRIMARY KEY (\`id\`)
      )`,
      `CREATE TABLE IF NOT EXISTS \`newsletter_subscribers\` (
        \`id\` int AUTO_INCREMENT NOT NULL,
        \`email\` varchar(320) NOT NULL,
        \`firstName\` varchar(100),
        \`source\` varchar(100) DEFAULT 'footer',
        \`active\` boolean NOT NULL DEFAULT true,
        \`marketingConsent\` boolean NOT NULL DEFAULT false,
        \`createdAt\` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
        PRIMARY KEY (\`id\`),
        UNIQUE KEY \`newsletter_subscribers_email_unique\` (\`email\`)
      )`,
      `CREATE TABLE IF NOT EXISTS \`film_inquiries\` (
        \`id\` int AUTO_INCREMENT NOT NULL,
        \`firstName\` varchar(100) NOT NULL,
        \`lastName\` varchar(100) NOT NULL,
        \`company\` varchar(255),
        \`email\` varchar(320) NOT NULL,
        \`website\` varchar(500),
        \`message\` text,
        \`priority\` boolean NOT NULL DEFAULT false,
        \`adminNotes\` text,
        \`productionTypes\` varchar(500),
        \`createdAt\` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
        PRIMARY KEY (\`id\`)
      )`,
      `CREATE TABLE IF NOT EXISTS \`contact_tracker\` (
        \`id\` int AUTO_INCREMENT NOT NULL,
        \`name\` varchar(255),
        \`email\` varchar(320),
        \`company\` varchar(255),
        \`website\` varchar(500),
        \`countryOfOrigin\` varchar(100),
        \`content\` text,
        \`contentOptions1\` text,
        \`contentOptions2\` text,
        \`whereIStand\` text,
        \`myActionRequired\` text,
        \`cost\` varchar(100),
        \`priority\` boolean NOT NULL DEFAULT false,
        \`status\` enum('active','follow-up','closed') NOT NULL DEFAULT 'active',
        \`respondBy\` date,
        \`lastContact\` date,
        \`dateEngaged\` date,
        \`createdAt\` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
        \`updatedAt\` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        PRIMARY KEY (\`id\`)
      )`,
      `CREATE TABLE IF NOT EXISTS \`contact_tracker_notes\` (
        \`id\` int AUTO_INCREMENT NOT NULL,
        \`contactId\` int NOT NULL,
        \`note\` text NOT NULL,
        \`createdAt\` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
        PRIMARY KEY (\`id\`)
      )`,
      `CREATE TABLE IF NOT EXISTS \`media_kit_assets\` (
        \`id\` int AUTO_INCREMENT NOT NULL,
        \`title\` varchar(255) NOT NULL,
        \`category\` enum('headshot','logo','bio','press-release','other') NOT NULL DEFAULT 'other',
        \`description\` text,
        \`fileUrl\` varchar(1024) NOT NULL,
        \`fileKey\` varchar(512) NOT NULL,
        \`fileType\` varchar(100),
        \`thumbnailUrl\` varchar(1024),
        \`sortOrder\` int DEFAULT 0,
        \`createdAt\` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
        PRIMARY KEY (\`id\`)
      )`,
      `CREATE TABLE IF NOT EXISTS \`nav_settings\` (
        \`id\` int AUTO_INCREMENT NOT NULL,
        \`navKey\` varchar(100) NOT NULL,
        \`label\` varchar(100) NOT NULL,
        \`visible\` boolean NOT NULL DEFAULT true,
        \`updatedAt\` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        PRIMARY KEY (\`id\`),
        UNIQUE KEY \`nav_settings_navKey_unique\` (\`navKey\`)
      )`,
      `CREATE TABLE IF NOT EXISTS \`business_proposals\` (
        \`id\` int AUTO_INCREMENT NOT NULL,
        \`name\` varchar(255) NOT NULL,
        \`companyName\` varchar(255) NOT NULL,
        \`email\` varchar(320) NOT NULL,
        \`phone\` varchar(50) NOT NULL,
        \`createdAt\` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
        PRIMARY KEY (\`id\`)
      )`,
      `CREATE TABLE IF NOT EXISTS \`private_contacts\` (
        \`id\` int AUTO_INCREMENT NOT NULL,
        \`name\` varchar(255),
        \`email\` varchar(320),
        \`website\` varchar(500),
        \`company\` varchar(255),
        \`countryOfOrigin\` varchar(255),
        \`content\` text,
        \`contentOptions1\` text,
        \`contentOptions2\` text,
        \`whereIStand\` text,
        \`myActionRequired\` text,
        \`cost\` varchar(255),
        \`lastContact\` varchar(20),
        \`respondBy\` varchar(20),
        \`dateEngaged\` varchar(20),
        \`createdAt\` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
        \`updatedAt\` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        PRIMARY KEY (\`id\`)
      )`,
      `CREATE TABLE IF NOT EXISTS \`email_templates\` (
        \`id\` int AUTO_INCREMENT NOT NULL,
        \`templateKey\` varchar(64) NOT NULL,
        \`subject\` varchar(500),
        \`bodyOverride\` text,
        \`updatedAt\` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        PRIMARY KEY (\`id\`),
        UNIQUE KEY \`email_templates_templateKey_unique\` (\`templateKey\`)
      )`,
      `CREATE TABLE IF NOT EXISTS \`music_albums\` (
        \`id\` int AUTO_INCREMENT NOT NULL,
        \`slug\` varchar(140) NOT NULL,
        \`title\` varchar(255) NOT NULL,
        \`subtitle\` varchar(255),
        \`year\` varchar(16) DEFAULT '2026',
        \`description\` text,
        \`badge\` varchar(100),
        \`badgeColor\` varchar(32) DEFAULT 'gold',
        \`editionType\` varchar(32) NOT NULL DEFAULT 'original',
        \`priceInCents\` int NULL,
        \`coverImageUrl\` varchar(1024),
        \`coverImageKey\` varchar(512),
        \`zipFileKey\` varchar(512),
        \`stripeProductId\` varchar(128),
        \`stripePriceId\` varchar(128),
        \`published\` boolean NOT NULL DEFAULT true,
        \`sortOrder\` int NOT NULL DEFAULT 0,
        \`createdAt\` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
        \`updatedAt\` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        PRIMARY KEY (\`id\`),
        UNIQUE KEY \`music_albums_slug_unique\` (\`slug\`)
      )`,
      `CREATE TABLE IF NOT EXISTS \`music_tracks\` (
        \`id\` int AUTO_INCREMENT NOT NULL,
        \`albumId\` int NULL,
        \`slug\` varchar(160) NOT NULL,
        \`title\` varchar(255) NOT NULL,
        \`trackNumber\` int NOT NULL DEFAULT 1,
        \`duration\` varchar(16),
        \`description\` text,
        \`priceInCents\` int NULL,
        \`audioFileKey\` varchar(512),
        \`audioFileName\` varchar(255),
        \`audioMimeType\` varchar(100),
        \`previewFileKey\` varchar(512),
        \`previewUrl\` varchar(1024),
        \`stripeProductId\` varchar(128),
        \`stripePriceId\` varchar(128),
        \`isSingle\` boolean NOT NULL DEFAULT true,
        \`published\` boolean NOT NULL DEFAULT true,
        \`createdAt\` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
        \`updatedAt\` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        PRIMARY KEY (\`id\`),
        UNIQUE KEY \`music_tracks_slug_unique\` (\`slug\`),
        KEY \`music_tracks_albumId_idx\` (\`albumId\`)
      )`,
      `CREATE TABLE IF NOT EXISTS \`music_orders\` (
        \`id\` int AUTO_INCREMENT NOT NULL,
        \`sessionId\` varchar(255) NOT NULL,
        \`downloadToken\` varchar(128) NOT NULL,
        \`stripeMode\` varchar(16) NOT NULL DEFAULT 'live',
        \`itemType\` varchar(32) NOT NULL DEFAULT 'cart',
        \`albumId\` int NULL,
        \`trackIdsJson\` text,
        \`itemsSummaryJson\` text,
        \`customerEmail\` varchar(320),
        \`customerName\` varchar(255),
        \`amountTotal\` int NOT NULL DEFAULT 0,
        \`currency\` varchar(16) NOT NULL DEFAULT 'usd',
        \`paymentStatus\` varchar(32) NOT NULL DEFAULT 'pending',
        \`downloadCount\` int NOT NULL DEFAULT 0,
        \`createdAt\` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
        \`updatedAt\` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        PRIMARY KEY (\`id\`),
        UNIQUE KEY \`music_orders_sessionId_unique\` (\`sessionId\`),
        UNIQUE KEY \`music_orders_downloadToken_unique\` (\`downloadToken\`)
      )`,
      `CREATE TABLE IF NOT EXISTS \`podcast_episodes\` (
        \`id\` int AUTO_INCREMENT NOT NULL,
        \`episodeNumber\` int NOT NULL DEFAULT 1,
        \`slug\` varchar(191) NOT NULL,
        \`title\` varchar(255) NOT NULL,
        \`description\` text NOT NULL,
        \`category\` varchar(100) NOT NULL DEFAULT 'Motivation',
        \`duration\` varchar(32) NOT NULL DEFAULT '30 min',
        \`publishedAt\` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
        \`audioUrl\` text,
        \`audioFileKey\` varchar(512),
        \`audioSizeBytes\` int,
        \`audioMimeType\` varchar(128),
        \`videoUrl\` text,
        \`coverImageUrl\` text,
        \`externalUrl\` text,
        \`published\` boolean NOT NULL DEFAULT true,
        \`createdAt\` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
        \`updatedAt\` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        PRIMARY KEY (\`id\`),
        UNIQUE KEY \`podcast_episodes_slug_unique\` (\`slug\`)
      )`,
    ];

    let allTablesOk = true;
    for (const stmt of statements) {
      try {
        await conn.execute(stmt);
      } catch (stmtErr) {
        allTablesOk = false;
        console.warn(
          "[DB Init] Statement warning:",
          stmtErr instanceof Error ? stmtErr.message : String(stmtErr)
        );
      }
    }

    // Seed Les's initial 3 albums + 20 songs ONLY if music_albums is empty (all with priceInCents = NULL)
    const [rows] = await conn.execute<mysql.RowDataPacket[]>(
      "SELECT COUNT(*) AS cnt FROM `music_albums`"
    );
    const albumCount = Number(rows[0]?.cnt ?? 0);
    if (albumCount === 0) {
      for (const album of SEED_MUSIC_ALBUMS) {
        const [albumRes] = await conn.execute<mysql.ResultSetHeader>(
          `INSERT INTO \`music_albums\`
            (\`slug\`, \`title\`, \`year\`, \`description\`, \`badge\`, \`badgeColor\`, \`editionType\`, \`priceInCents\`, \`published\`, \`sortOrder\`)
           VALUES (?, ?, ?, ?, ?, ?, ?, NULL, true, ?)`,
          [
            album.slug,
            album.title,
            album.year,
            album.description,
            album.badge,
            album.badgeColor,
            album.editionType,
            album.sortOrder,
          ]
        );
        const albumId = albumRes.insertId;
        for (const track of album.tracks) {
          await conn.execute(
            `INSERT INTO \`music_tracks\`
              (\`albumId\`, \`slug\`, \`title\`, \`trackNumber\`, \`duration\`, \`priceInCents\`, \`isSingle\`, \`published\`)
             VALUES (?, ?, ?, ?, ?, NULL, true, true)`,
            [albumId, track.slug, track.title, track.trackNumber, track.duration ?? null]
          );
        }
      }
      console.log("[DB Init] Seeded initial music albums and tracks (prices left unset).");
    }

    // Ensure existing DB rows match canonical "Sonrise" spelling across the site
    await conn.execute(
      "UPDATE `music_albums` SET `title` = 'Sonrise: A New Tomorrow' WHERE `slug` = 'album-sunrise' AND `title` = 'Sunrise: A New Tomorrow'"
    );
    await conn.execute(
      "UPDATE `music_tracks` SET `title` = 'Sonrise' WHERE `slug` = 'sunrise-01-sunrise' AND `title` = 'Sunrise'"
    );

    // Seed initial 12 podcast episodes ONLY if podcast_episodes is empty
    const [videoColRows] = await conn.execute<mysql.RowDataPacket[]>(
      "SHOW COLUMNS FROM `podcast_episodes` LIKE 'videoUrl'"
    );
    if (videoColRows.length === 0) {
      await conn.execute(
        "ALTER TABLE `podcast_episodes` ADD COLUMN `videoUrl` text AFTER `audioMimeType`"
      );
      console.log("[DB Init] Added videoUrl column to podcast_episodes.");
    }

    const [podRows] = await conn.execute<mysql.RowDataPacket[]>(
      "SELECT COUNT(*) AS cnt FROM `podcast_episodes`"
    );
    const podcastCount = Number(podRows[0]?.cnt ?? 0);
    if (podcastCount === 0) {
      for (const ep of SEED_PODCAST_EPISODES) {
        await conn.execute(
          `INSERT INTO \`podcast_episodes\`
            (\`episodeNumber\`, \`slug\`, \`title\`, \`description\`, \`category\`, \`duration\`, \`publishedAt\`, \`externalUrl\`, \`published\`)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, true)`,
          [
            ep.episodeNumber,
            ep.slug,
            ep.title,
            ep.description,
            ep.category,
            ep.duration,
            new Date(ep.publishedAt),
            ep.externalUrl,
          ]
        );
      }
      console.log("[DB Init] Seeded initial 12 podcast episodes.");
    }

    if (allTablesOk) {
      initialized = true;
      console.log("[DB Init] All MySQL tables verified and ready.");
    } else {
      console.warn("[DB Init] Some tables reported warnings — will retry on next DB call.");
    }
    return { ok: allTablesOk };
  } catch (err) {
    console.warn("[DB Init] Auto-init warning:", err instanceof Error ? err.message : String(err));
    return { ok: false, reason: err instanceof Error ? err.message : String(err) };
  } finally {
    if (conn) {
      await conn.end().catch(() => {});
    }
  }
}
