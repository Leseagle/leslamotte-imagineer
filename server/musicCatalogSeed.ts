/**
 * Initial seed catalog for Les LaMotte's Music Store.
 * Prices are intentionally left null ("Price TBD") until Les sets them in Admin -> Music Store.
 * The MySQL schema supports unlimited albums (including redo/remastered editions) and 40+ individual songs.
 */

export interface SeedTrack {
  slug: string;
  title: string;
  trackNumber: number;
  duration?: string;
}

export interface SeedAlbum {
  slug: string;
  title: string;
  year: string;
  description: string;
  badge: string;
  badgeColor: string;
  editionType: "original" | "redo" | "remastered" | "deluxe";
  sortOrder: number;
  tracks: SeedTrack[];
}

export const LES_STRIPE_ACCOUNT_EMAIL = "les@leslamotte.com";

export const SEED_MUSIC_ALBUMS: SeedAlbum[] = [
  {
    slug: "album-sunrise",
    title: "Sunrise: A New Tomorrow",
    year: "2022",
    description:
      "Les LaMotte's award-winning gospel album. Winner of the AKA PIMA Gospel Album of the Year. A powerful collection of original songs blending country, gospel, and inspirational themes.",
    badge: "AKA PIMA Award Winner",
    badgeColor: "gold",
    editionType: "original",
    sortOrder: 1,
    tracks: [
      { slug: "sunrise-01-sunrise", title: "Sunrise", trackNumber: 1 },
      { slug: "sunrise-02-a-new-tomorrow", title: "A New Tomorrow", trackNumber: 2 },
      { slug: "sunrise-03-walk-by-faith", title: "Walk By Faith", trackNumber: 3 },
      { slug: "sunrise-04-imagineer-your-future", title: "Imagineer Your Future", trackNumber: 4 },
      { slug: "sunrise-05-his-amazing-grace", title: "His Amazing Grace", trackNumber: 5 },
      { slug: "sunrise-06-rise-up", title: "Rise Up", trackNumber: 6 },
      { slug: "sunrise-07-new-day-dawning", title: "New Day Dawning", trackNumber: 7 },
      { slug: "sunrise-08-stand-firm", title: "Stand Firm", trackNumber: 8 },
    ],
  },
  {
    slug: "album-gospel",
    title: "Gospel Inspirations",
    year: "2019",
    description:
      "A heartfelt collection of gospel standards and original compositions. Les brings his signature blend of country warmth and spiritual depth to timeless hymns and new inspirational songs.",
    badge: "Fan Favorite",
    badgeColor: "burgundy",
    editionType: "original",
    sortOrder: 2,
    tracks: [
      { slug: "gospel-01-amazing-grace", title: "Amazing Grace (New Arrangement)", trackNumber: 1 },
      { slug: "gospel-02-how-great-thou-art", title: "How Great Thou Art", trackNumber: 2 },
      { slug: "gospel-03-blessed-assurance", title: "Blessed Assurance", trackNumber: 3 },
      { slug: "gospel-04-in-the-garden", title: "In The Garden", trackNumber: 4 },
      { slug: "gospel-05-his-eye-is-on-the-sparrow", title: "His Eye Is On The Sparrow", trackNumber: 5 },
      { slug: "gospel-06-ill-fly-away", title: "I'll Fly Away", trackNumber: 6 },
    ],
  },
  {
    slug: "album-country",
    title: "Country Roads & Faith",
    year: "2016",
    description:
      "Les's debut album that launched his music career. A deeply personal record exploring themes of faith, family, and the American spirit through original country-gospel songwriting.",
    badge: "Debut Album",
    badgeColor: "muted",
    editionType: "original",
    sortOrder: 3,
    tracks: [
      { slug: "country-01-country-roads", title: "Country Roads", trackNumber: 1 },
      { slug: "country-02-faith-like-a-mustard-seed", title: "Faith Like A Mustard Seed", trackNumber: 2 },
      { slug: "country-03-home-is-where-the-heart-is", title: "Home Is Where The Heart Is", trackNumber: 3 },
      { slug: "country-04-mamas-prayer", title: "Mama's Prayer", trackNumber: 4 },
      { slug: "country-05-sunday-morning", title: "Sunday Morning", trackNumber: 5 },
      { slug: "country-06-simple-man", title: "Simple Man", trackNumber: 6 },
    ],
  },
];
