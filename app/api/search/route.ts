import { NextRequest } from "next/server";
import { fail, ok } from "@/lib/api";
import { searchSwiftGo } from "@/lib/data/public";

export async function GET(request: NextRequest) {
  try {
    const q = request.nextUrl.searchParams.get("q") ?? "";
    if (q.trim().length < 2) return ok({ restaurants: [], foodItems: [], services: [], recommendations: [] });
    return ok(await searchSwiftGo(q.trim()));
  } catch (error) {
    return fail(error);
  }
}
