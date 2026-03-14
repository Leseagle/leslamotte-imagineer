/**
 * Stripe product definitions for Les LaMotte Imagineer
 * Prices are in cents (USD). Update these values or override in Stripe Dashboard.
 */

export interface StripeProduct {
  id: string;
  name: string;
  description: string;
  priceInCents: number;
  currency: string;
  category: "shop" | "music";
  imageUrl?: string;
}

export const STRIPE_PRODUCTS: Record<string, StripeProduct> = {
  "christmas-cabin-kit": {
    id: "christmas-cabin-kit",
    name: "DIY Christmas Cabin Kit",
    description:
      "Les LaMotte's signature DIY Christmas Cabin Kit — build a beautiful miniature log cabin with LED lights, snow powder, and festive accents. Perfect family holiday project.",
    priceInCents: 2999, // $29.99
    currency: "usd",
    category: "shop",
  },
  "album-sunrise": {
    id: "album-sunrise",
    name: "Sunrise: A New Tomorrow (Digital Album)",
    description:
      "AKA PIMA Award-winning gospel album by Les LaMotte. 8 original tracks blending country, gospel, and inspirational themes. Digital download.",
    priceInCents: 999, // $9.99
    currency: "usd",
    category: "music",
  },
  "album-gospel": {
    id: "album-gospel",
    name: "Gospel Inspirations (Digital Album)",
    description:
      "A heartfelt collection of gospel standards and original compositions by Les LaMotte. Digital download.",
    priceInCents: 999, // $9.99
    currency: "usd",
    category: "music",
  },
  "album-country": {
    id: "album-country",
    name: "Country Roads & Faith (Digital Album)",
    description:
      "Les LaMotte's debut album exploring themes of faith, family, and the American spirit through original country-gospel songwriting. Digital download.",
    priceInCents: 999, // $9.99
    currency: "usd",
    category: "music",
  },
};
