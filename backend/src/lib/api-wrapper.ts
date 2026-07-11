import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getSession, parseCookies, SESSION_COOKIE } from "./auth/session";

type HandlerContext = {
  params?: Promise<Record<string, string>>;
};

type ApiContext = {
  req: NextRequest;
  session: { userId: string; role: string } | null;
  params?: Record<string, string>;
};

type ApiHandler = (ctx: ApiContext) => Promise<Response>;

export function withErrorHandling(handler: ApiHandler) {
  return async (req: NextRequest, ctx?: HandlerContext) => {
    try {
      // 1. Setup Session Context
      const cookies = parseCookies(req.headers.get("cookie"));
      const token = cookies[SESSION_COOKIE];
      const session = token ? await getSession(token) : null;
      
      // 2. Call actual handler
      const resolvedParams = ctx?.params ? await ctx.params : undefined;
      return await handler({ req, session, params: resolvedParams });
    } catch (error: any) {
      console.error(`[API Error] ${req.method} ${req.url}:`, error);

      if (error instanceof z.ZodError) {
        return NextResponse.json(
          { error: "Validation failed", issues: error.issues },
          { status: 400 }
        );
      }

      return NextResponse.json(
        { error: "Internal Server Error", detail: process.env.NODE_ENV === 'development' ? error?.message : undefined },
        { status: 500 }
      );
    }
  };
}

export function requireAuth(handler: ApiHandler) {
  return withErrorHandling(async (ctx: ApiContext) => {
    if (!ctx.session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    return await handler(ctx);
  });
}

export function requireRole(role: string | string[], handler: ApiHandler) {
  return requireAuth(async (ctx: ApiContext) => {
    const roles = Array.isArray(role) ? role : [role];
    if (!ctx.session || !roles.includes(ctx.session.role)) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }
    return await handler(ctx);
  });
}
