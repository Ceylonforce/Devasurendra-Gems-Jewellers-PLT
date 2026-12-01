import { NextResponse } from "next/server";

export type ReviewItem = {
  name: string;
  profession: string;
  description: string;
  avatar: string;
  rating?: number;
};

type GooglePlaceReview = {
  rating?: number;
  relativePublishTimeDescription?: string;
  text?: { text?: string };
  originalText?: { text?: string };
  authorAttribution?: {
    displayName?: string;
    photoUri?: string;
  };
};

const STORE_QUERY = "Devasurendra Gems and Jewellers, Lighthouse Street, Galle Fort, Sri Lanka";
const DEFAULT_GOOGLE_MAPS_URL = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(STORE_QUERY)}`;
const DEFAULT_FEATURABLE_WIDGET_ID = "fcb86bf2-07df-407f-b042-7c5b6fdadbf2";

type FeaturableReview = {
  author?: {
    name?: string;
    avatarUrl?: string;
  };
  text?: string;
  originalText?: string;
  rating?: { value?: number; max?: number };
  publishedAt?: string;
};

type FeaturableResponse = {
  success?: boolean;
  widget?: {
    reviews?: FeaturableReview[];
    gbpLocationSummary?: {
      reviewsCount?: number;
      rating?: number;
      writeAReviewUri?: string;
    };
  };
};

function formatReviewDate(isoDate?: string): string {
  if (!isoDate) return "";
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return "";
  return ` • ${date.toLocaleDateString("en-US", { month: "short", year: "numeric" })}`;
}

async function fetchFeaturableReviews(): Promise<{
  reviews: ReviewItem[];
  rating: number | null;
  userRatingCount: number | null;
  googleMapsUri: string;
} | null> {
  const widgetId = process.env.FEATURABLE_WIDGET_ID || DEFAULT_FEATURABLE_WIDGET_ID;
  if (!widgetId) return null;

  try {
    const res = await fetch(
      `https://api.featurable.com/v2/widgets/${encodeURIComponent(widgetId)}`,
      {
        headers: { Accept: "application/json" },
        next: { revalidate: 3600 },
      }
    );
    if (!res.ok) return null;

    const data = (await res.json()) as FeaturableResponse;
    const rawReviews = data.widget?.reviews ?? [];
    const reviews: ReviewItem[] = rawReviews
      .filter((r) => (r.text || r.originalText) && (r.rating?.value ?? 5) >= 4)
      .map((r) => ({
        name: r.author?.name || "Verified Client",
        profession: `Google Review${formatReviewDate(r.publishedAt)}`,
        description: (r.text || r.originalText || "").trim(),
        avatar:
          r.author?.avatarUrl ||
          "/images/products/rings-blue-sapphire-and-moissanite-ring-4.jpg",
        rating: r.rating?.value ?? 5,
      }));

    if (reviews.length === 0) return null;

    const summary = data.widget?.gbpLocationSummary;
    return {
      reviews,
      rating: summary?.rating ?? null,
      userRatingCount: summary?.reviewsCount ?? null,
      googleMapsUri: summary?.writeAReviewUri || DEFAULT_GOOGLE_MAPS_URL,
    };
  } catch {
    return null;
  }
}

async function resolvePlaceId(apiKey: string): Promise<string | null> {
  if (process.env.GOOGLE_PLACE_ID) {
    return process.env.GOOGLE_PLACE_ID;
  }

  try {
    const searchRes = await fetch("https://places.googleapis.com/v1/places:searchText", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Goog-Api-Key": apiKey,
        "X-Goog-FieldMask": "places.id",
      },
      body: JSON.stringify({ textQuery: STORE_QUERY }),
      next: { revalidate: 86400 },
    });

    if (!searchRes.ok) return null;
    const searchData = (await searchRes.json()) as { places?: Array<{ id?: string }> };
    return searchData.places?.[0]?.id ?? null;
  } catch {
    return null;
  }
}

async function fetchGooglePlaceDetails(): Promise<{
  rating: number | null;
  userRatingCount: number | null;
  googleMapsUri: string | null;
  reviews: ReviewItem[];
} | null> {
  const apiKey = process.env.GOOGLE_PLACES_API_KEY;
  if (!apiKey) return null;

  const placeId = await resolvePlaceId(apiKey);
  if (!placeId) return null;

  try {
    const res = await fetch(
      `https://places.googleapis.com/v1/places/${encodeURIComponent(placeId)}`,
      {
        headers: {
          "X-Goog-Api-Key": apiKey,
          "X-Goog-FieldMask": "reviews,rating,userRatingCount,googleMapsUri",
        },
        next: { revalidate: 300 },
      }
    );

    if (!res.ok) return null;

    const data = (await res.json()) as {
      reviews?: GooglePlaceReview[];
      rating?: number;
      userRatingCount?: number;
      googleMapsUri?: string;
    };

    const reviews: ReviewItem[] = (data.reviews ?? [])
      .filter((r) => (r.text?.text || r.originalText?.text) && (r.rating ?? 5) >= 4)
      .map((r) => {
        const stars = "★".repeat(Math.round(r.rating ?? 5));
        const when = r.relativePublishTimeDescription
          ? ` • ${r.relativePublishTimeDescription}`
          : "";
        return {
          name: r.authorAttribution?.displayName || "Verified Client",
          profession: `Google Review ${stars}${when}`,
          description: (r.text?.text || r.originalText?.text || "").trim(),
          avatar:
            r.authorAttribution?.photoUri ||
            "/images/products/rings-blue-sapphire-and-moissanite-ring-4.jpg",
          rating: r.rating,
        };
      });

    return {
      rating: data.rating ?? null,
      userRatingCount: data.userRatingCount ?? null,
      googleMapsUri: data.googleMapsUri ?? null,
      reviews,
    };
  } catch {
    return null;
  }
}

export async function GET() {
  const [featurable, googlePlace] = await Promise.all([
    fetchFeaturableReviews(),
    fetchGooglePlaceDetails(),
  ]);

  if (featurable) {
    return NextResponse.json({
      source: "google",
      rating: googlePlace?.rating ?? featurable.rating,
      userRatingCount: googlePlace?.userRatingCount ?? featurable.userRatingCount,
      googleMapsUri: googlePlace?.googleMapsUri ?? featurable.googleMapsUri,
      reviews: featurable.reviews,
    });
  }

  if (googlePlace) {
    return NextResponse.json({
      source: googlePlace.reviews.length > 0 ? "google" : "fallback",
      rating: googlePlace.rating,
      userRatingCount: googlePlace.userRatingCount,
      googleMapsUri: googlePlace.googleMapsUri ?? DEFAULT_GOOGLE_MAPS_URL,
      reviews: googlePlace.reviews,
    });
  }

  return NextResponse.json({
    source: "fallback",
    googleMapsUri: DEFAULT_GOOGLE_MAPS_URL,
    reviews: [],
  });
}
