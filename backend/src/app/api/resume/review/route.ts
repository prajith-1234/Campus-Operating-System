import { NextRequest, NextResponse } from "next/server";
import { getSession, parseCookies, SESSION_COOKIE } from "@/lib/auth/session";
import { reviewResume } from "@/lib/ai/orchestrator";

export const runtime = "nodejs";
export const maxDuration = 60;

export async function POST(req: NextRequest) {
  const cookies = parseCookies(req.headers.get("cookie"));
  const token = cookies[SESSION_COOKIE];
  const session = token ? await getSession(token) : null;
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { resumeText, targetRole } = await req.json();
  if (!resumeText || typeof resumeText !== "string") {
    return NextResponse.json({ error: "Resume text is required" }, { status: 400 });
  }

  try {
    const result = await reviewResume(resumeText, targetRole || "Software Engineer");
    return NextResponse.json(result);
  } catch (e: any) {
    console.error("[resume/review]", e);
    return NextResponse.json({ error: "Resume review failed: " + e.message }, { status: 500 });
  }
}
