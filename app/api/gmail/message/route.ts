import { NextResponse, type NextRequest } from "next/server";
import { requireGoogleAuth } from "@/lib/auth";

export async function GET(req: NextRequest) {
  const authResult = await requireGoogleAuth(req);
  if (!authResult.ok) return authResult.response;

  const { accessToken } = authResult.auth;
  const id = req.nextUrl.searchParams.get("id");
  const attachmentId = req.nextUrl.searchParams.get("attachmentId");

  if (!id || id.trim().length === 0) {
    return NextResponse.json(
      { error: "Missing required query parameter: id" },
      { status: 400 }
    );
  }

  try {
    if (attachmentId) {
      const res = await fetch(
        `https://gmail.googleapis.com/gmail/v1/users/me/messages/${encodeURIComponent(id)}/attachments/${encodeURIComponent(attachmentId)}`,
        {
          headers: { Authorization: `Bearer ${accessToken}` },
          cache: "no-store",
        }
      );

      if (!res.ok) {
        return NextResponse.json(
          { error: "Failed to fetch attachment" },
          { status: res.status === 404 ? 404 : 502 }
        );
      }

      const data = await res.json();
      return NextResponse.json({ data: data.data ?? "", size: data.size ?? 0 });
    }

    const res = await fetch(
      `https://gmail.googleapis.com/gmail/v1/users/me/messages/${encodeURIComponent(id)}?format=full`,
      {
        headers: { Authorization: `Bearer ${accessToken}` },
        cache: "no-store",
      }
    );

    if (!res.ok) {
      return NextResponse.json(
        { error: "Failed to fetch email" },
        { status: res.status === 404 ? 404 : 502 }
      );
    }

    const data = await res.json();
    return NextResponse.json(data);
  } catch (error) {
    console.error("[api/gmail/message] Error:", error);
    return NextResponse.json(
      { error: "Failed to fetch Gmail resource" },
      { status: 500 }
    );
  }
}
