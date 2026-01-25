import { NextRequest, NextResponse } from "next/server";
import { decrypt } from "@/lib/auth";

export default async function proxy(request: NextRequest) {
    const session = request.cookies.get("session")?.value;

    // 1. If trying to access dashboard but no session exists
    if (request.nextUrl.pathname.startsWith("/dashboard") && !session) {
        return NextResponse.redirect(new URL("/login", request.url));
    }

    // 2. If trying to access login but session already exists
    if (request.nextUrl.pathname.startsWith("/login") && session) {
        try {
            await decrypt(session);
            return NextResponse.redirect(new URL("/dashboard", request.url));
        } catch (e) {
            // Invalid session, let them stay on login
        }
    }

    return NextResponse.next();
}

// Protect all dashboard routes
export const config = {
    matcher: ["/dashboard/:path*", "/login"],
};
