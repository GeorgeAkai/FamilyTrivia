import { NextResponse, type NextRequest } from "next/server";
import { CATEGORY_IDS } from "./data/questions/ids";

// With Cache Components the play page streams its shell before it can call notFound(),
// so an unknown category would show the not-found UI with a 200 status. Checking the
// slug here, before rendering starts, lets us send a real 404.
const VALID = new Set<string>(["all", ...CATEGORY_IDS]);

function slug(pathname: string): string {
  try {
    return decodeURIComponent(pathname.split("/")[2] ?? "");
  } catch {
    return ""; // Malformed escapes like %E0 are not a category either.
  }
}

export function proxy(request: NextRequest) {
  if (!VALID.has(slug(request.nextUrl.pathname))) {
    // Any unmatched path renders the app's not-found page; the status makes it a real 404.
    return NextResponse.rewrite(new URL("/not-found", request.url), { status: 404 });
  }
}

export const config = {
  matcher: "/play/:category",
};
