import { revalidateTag, revalidatePath } from "next/cache";
import { NextResponse } from "next/server";

interface RevalidateRequest {
  tag?: string;
  path?: string;
  secret: string;
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as RevalidateRequest;

    if (body.secret !== process.env.REVALIDATION_SECRET) {
      return NextResponse.json({ error: "Invalid secret" }, { status: 401 });
    }

    if (body.tag) {
      revalidateTag(body.tag);
    }

    if (body.path) {
      revalidatePath(body.path);
    }

    return NextResponse.json({
      revalidated: true,
      tag: body.tag,
      path: body.path,
      timestamp: new Date().toISOString(),
    });
  } catch {
    return NextResponse.json({ error: "Invalid request body" }, { status: 400 });
  }
}
