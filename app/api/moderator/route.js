
import { createHash, timingSafeEqual } from "node:crypto";

export const dynamic = "force-dynamic";

const SITE_ID = "b445c8e1-c032-4121-bd35-aaab8e8cab95";

const hash = (value) =>
  createHash("sha256").update(value).digest();

async function wix(path, method, body) {
  const response = await fetch(
    `https://www.wixapis.com/wix-data/v2/items${path}`,
    {
      method,
      headers: {
        Authorization: process.env.WIX_API_KEY,
        "wix-site-id": SITE_ID,
        "Content-Type": "application/json",
      },
      body: body ? JSON.stringify(body) : undefined,
      cache: "no-store",
    }
  );

  if (!response.ok) {
    throw new Error("Wix request failed");
  }

  return response.json();
}

export async function POST(request) {
  const key = process.env.MODERATOR_KEY;

  if (!key || !process.env.WIX_API_KEY) {
    return Response.json(
      { error: "Backend not configured" },
      { status: 503 }
    );
  }

  const supplied = request.headers.get("authorization") || "";

  if (!timingSafeEqual(hash(supplied), hash(`Bearer ${key}`))) {
    return Response.json(
      { error: "Invalid moderator key" },
      { status: 401 }
    );
  }

  try {
    const { action } = await request.json();

    if (action === "list") {
      const result = await wix("/query", "POST", {
        dataCollectionId: "FanoraPending",
        query: {
          paging: { limit: 100 },
        },
      });

      return Response.json(result, {
        headers: { "Cache-Control": "no-store" },
      });
    }

    return Response.json(
      { error: "Invalid action" },
      { status: 400 }
    );
  } catch {
    return Response.json(
      { error: "Database request failed" },
      { status: 502 }
    );
  }
}
