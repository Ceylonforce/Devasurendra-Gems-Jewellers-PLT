import { NextRequest, NextResponse } from "next/server";
import { AUTH_COOKIE_NAME, verifyToken } from "@/lib/auth";
import { getUpdates, setUpdates } from "@/lib/updates";

export async function GET() {
  try {
    const updates = await getUpdates();
    return NextResponse.json({ updates });
  } catch (error) {
    console.error("GET /api/updates error:", error);
    return NextResponse.json(
      { error: "Failed to load updates" },
      { status: 500 }
    );
  }
}

export async function PUT(request: NextRequest) {
  const cookie = request.cookies.get(AUTH_COOKIE_NAME);

  if (!cookie || !cookie.value || !verifyToken(cookie.value)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    if (!Array.isArray(body?.updates)) {
      return NextResponse.json(
        { error: "updates must be an array" },
        { status: 400 }
      );
    }

    const updates = await setUpdates(body.updates);
    return NextResponse.json({ updates });
  } catch (error) {
    console.error("PUT /api/updates error:", error);
    const message =
      error instanceof Error ? error.message : "Failed to save updates";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
