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

export async function GET() {
  const apiKey = process.env.GOOGLE_PLACES_API_KEY;
  const placeId = process.env.GOOGLE_PLACE_ID;

  if (!apiKey || !placeId) {
    return NextResponse.json({ source: "fallback", reviews: [] });
  }

  try {
    const res = await fetch(
      `https://places.googleapis.com/v1/places/${encodeURIComponent(placeId)}`,
      {
        headers: {
          "X-Goog-Api-Key": apiKey,
          "X-Goog-FieldMask": "reviews,rating,userRatingCount",
        },
        next: { revalidate: 3600 },
      }
    );

    if (!res.ok) {
      return NextResponse.json({ source: "fallback", reviews: [] });
    }

    const data = (await res.json()) as {
      reviews?: GooglePlaceReview[];
      rating?: number;
      userRatingCount?: number;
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

    return NextResponse.json({
      source: reviews.length > 0 ? "google" : "fallback",
      rating: data.rating ?? null,
      userRatingCount: data.userRatingCount ?? null,
      reviews,
    });
  } catch {
    return NextResponse.json({ source: "fallback", reviews: [] });
  }
}
