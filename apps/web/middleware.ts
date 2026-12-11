import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
const SUPABASE_ANON_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
const AUTH_REFRESH_TIMEOUT_MS = 4_000;
const AUTH_USER_ID_HEADER = "x-mentoros-auth-user-id";
const AUTH_USER_EMAIL_HEADER = "x-mentoros-auth-user-email";

type AuthRefreshResult = {
  response: NextResponse;
  verified: boolean;
  user: { id: string; email?: string | null } | null;
  accessRedirect: "/invite" | "/chat";
};

/** Dev bypass 仅本地有效，production 下即使误配 true 也不生效。 */
function isDevBypassAllowed(): boolean {
  const isProduction =
    process.env.VERCEL_ENV === "production" || process.env.NODE_ENV === "production";
  return process.env.NEXT_PUBLIC_ALLOW_DEV_BYPASS === "true" && !isProduction;
}

export async function middleware(request: NextRequest) {
  const pathname = request.nextUrl.pathname;

  if (!isAuthRoute(pathname)) {
    return NextResponse.next();
  }

  // Public static demos must work with zero config (no Supabase / no dev bypass).
  if (isPublicDemoRoute(pathname)) {
    return NextResponse.next();
  }

  if (!SUPABASE_URL || !SUPABASE_ANON_KEY) {
    if (isDevBypassAllowed() && pathname.startsWith("/chat")) {
      return NextResponse.next();
    }

    // Local / preview without Supabase: send /chat to the static demo instead of
    // a dead-end login form. Production keeps redirecting to /login.
    if (isLocalZeroConfigDemo() && pathname.startsWith("/chat")) {
      return redirectTo(request, "/chat/demo");
    }

    return pathname === "/login"
      ? NextResponse.next()
      : redirectTo(request, "/login");
  }

  const authResult = await refreshAuthSession(request);

  if (authResult.verified && !authResult.user && isProtectedRoute(pathname)) {
    const redirectResponse = redirectTo(request, "/login");
    copyResponseCookies(authResult.response, redirectResponse);
    logAuthDecision({
      pathname,
      reason: "protected-route-no-user",
      verified: authResult.verified,
      hasUser: false,
      redirectTo: "/login",
    });
    return redirectResponse;
  }

  if (authResult.verified && authResult.user) {
    const accessRedirect = authResult.accessRedirect;

    if (pathname === "/login" || (pathname !== accessRedirect && isProtectedRoute(pathname))) {
      const redirectResponse = redirectTo(request, accessRedirect);
      copyResponseCookies(authResult.response, redirectResponse);
      logAuthDecision({
        pathname,
        reason: pathname === "/login" ? "login-with-user" : "protected-route-access-mismatch",
        verified: authResult.verified,
        hasUser: true,
        accessRedirect,
        redirectTo: accessRedirect,
      });
      return redirectResponse;
    }
  }

  // Middleware owns page-level auth redirects so Server Components do not race
  // against the refreshed Supabase cookies in the same navigation.
  logAuthDecision({
    pathname,
    reason: "allow",
    verified: authResult.verified,
    hasUser: Boolean(authResult.user),
    accessRedirect: authResult.accessRedirect,
  });
  return authResult.response;
}

export const config = {
  matcher: ["/chat/:path*", "/invite", "/login"],
};

function isAuthRoute(pathname: string): boolean {
  return pathname.startsWith("/chat") || pathname === "/invite" || pathname === "/login";
}

/** Static mock demos are always public — never require auth or Supabase. */
function isPublicDemoRoute(pathname: string): boolean {
  return pathname === "/chat/demo" || pathname.startsWith("/chat/demo/");
}

/**
 * Zero-config demo guidance: no Supabase env and not Vercel production.
 * Does not weaken isDevBypassAllowed() (still false when NODE_ENV/VERCEL_ENV is production).
 */
function isLocalZeroConfigDemo(): boolean {
  return process.env.VERCEL_ENV !== "production" && (!SUPABASE_URL || !SUPABASE_ANON_KEY);
}

function isProtectedRoute(pathname: string): boolean {
  if (isPublicDemoRoute(pathname)) {
    return false;
  }

  return pathname.startsWith("/chat") || pathname === "/invite";
}

async function refreshAuthSession(request: NextRequest): Promise<AuthRefreshResult> {
  let response = createNextResponse(request);
  const supabase = createServerClient(SUPABASE_URL!, SUPABASE_ANON_KEY!, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value }) => {
          request.cookies.set(name, value);
        });
        response = createNextResponse(request);
        cookiesToSet.forEach(({ name, value, options }) => {
          response.cookies.set(name, value, options);
        });
      },
    },
  });

  try {
    const userResult = await withTimeout(
      supabase.auth.getUser(),
      AUTH_REFRESH_TIMEOUT_MS,
    );

    const user = userResult.data.user;
    const accessRedirect: "/invite" | "/chat" = user
      ? await getAccessRedirect(supabase, user.id)
      : "/invite";
    const finalResponse = createNextResponse(request, {
      id: userResult.data.user?.id ?? null,
      email: userResult.data.user?.email ?? null,
    });
    copyResponseCookies(response, finalResponse);

    return {
      response: finalResponse,
      verified: true,
      user: userResult.data.user,
      accessRedirect,
    };
  } catch {
    return {
      response,
      verified: false,
      user: null,
      accessRedirect: "/invite",
    };
  }
}

function createNextResponse(
  request: NextRequest,
  user: { id: string | null; email: string | null } = { id: null, email: null },
) {
  const requestHeaders = new Headers(request.headers);
  requestHeaders.delete(AUTH_USER_ID_HEADER);
  requestHeaders.delete(AUTH_USER_EMAIL_HEADER);

  if (user.id) {
    requestHeaders.set(AUTH_USER_ID_HEADER, user.id);
  }

  if (user.email) {
    requestHeaders.set(AUTH_USER_EMAIL_HEADER, user.email);
  }

  return NextResponse.next({
    request: {
      headers: requestHeaders,
    },
  });
}

async function withTimeout<T>(promise: Promise<T>, timeoutMs: number): Promise<T> {
  let timeoutId: ReturnType<typeof setTimeout> | undefined;

  try {
    return await Promise.race([
      promise,
      new Promise<never>((_, reject) => {
        timeoutId = setTimeout(() => {
          reject(new Error("Auth refresh timed out."));
        }, timeoutMs);
      }),
    ]);
  } finally {
    if (timeoutId) {
      clearTimeout(timeoutId);
    }
  }
}

function copyResponseCookies(from: NextResponse, to: NextResponse) {
  from.cookies.getAll().forEach((cookie) => {
    to.cookies.set(cookie);
  });
}

async function getAccessRedirect(
  supabase: ReturnType<typeof createServerClient>,
  userId: string,
): Promise<"/invite" | "/chat"> {
  const { data } = await supabase
    .from("user_profiles")
    .select("access_status")
    .eq("user_id", userId)
    .maybeSingle();

  return data?.access_status === "active" ? "/chat" : "/invite";
}

function redirectTo(
  request: NextRequest,
  pathname: "/login" | "/invite" | "/chat" | "/chat/demo",
) {
  const url = request.nextUrl.clone();
  url.pathname = pathname;
  url.search = "";

  if (pathname === "/login" && request.nextUrl.pathname !== "/login") {
    url.searchParams.set("next", getSafeNextPath(request));
  }

  return NextResponse.redirect(url);
}

function getSafeNextPath(request: NextRequest) {
  const nextPath = `${request.nextUrl.pathname}${request.nextUrl.search}`;

  return nextPath.startsWith("/login") ? "/chat" : nextPath;
}

function logAuthDecision(details: {
  pathname: string;
  reason: string;
  verified?: boolean;
  hasUser?: boolean;
  accessRedirect?: "/invite" | "/chat";
  redirectTo?: "/login" | "/invite" | "/chat" | "/chat/demo";
}) {
  console.info("[auth/middleware]", details);
}
