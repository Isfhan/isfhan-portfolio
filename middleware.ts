import { NextResponse, type NextRequest } from "next/server";

/** Command-line clients asking for the home page get the text profile card instead of HTML. */
const CLI = /^(curl|Wget|HTTPie|xh)\//i;

export function middleware(req: NextRequest) {
  if (CLI.test(req.headers.get("user-agent") ?? "")) {
    return NextResponse.rewrite(new URL("/api/card", req.url));
  }
}

export const config = { matcher: ["/"] };
