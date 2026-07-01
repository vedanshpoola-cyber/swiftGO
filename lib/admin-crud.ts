import { NextRequest } from "next/server";
import { z } from "zod";
import { fail, getRequiredAdmin, ok } from "@/lib/api";
import { createAdminClient } from "@/lib/supabase/admin";
import type { Database } from "@/types/database";

type TableName = keyof Database["public"]["Tables"];

export function adminCollection(table: TableName, schema?: z.ZodTypeAny) {
  return {
    async GET() {
      const auth = await getRequiredAdmin();
      if ("error" in auth) return auth.error;

      try {
        const { data, error } = await createAdminClient().from(table).select("*").limit(200);
        if (error) throw error;
        return ok(data);
      } catch (error) {
        return fail(error);
      }
    },
    async POST(request: NextRequest) {
      const auth = await getRequiredAdmin();
      if ("error" in auth) return auth.error;

      try {
        const body = await request.json();
        const payload = schema ? schema.parse(body) : body;
        const { data, error } = await createAdminClient().from(table).insert(payload).select("*").single();
        if (error) throw error;
        return ok(data, { status: 201 });
      } catch (error) {
        return fail(error);
      }
    },
    async PATCH(request: NextRequest) {
      const auth = await getRequiredAdmin();
      if ("error" in auth) return auth.error;

      try {
        const body = await request.json();
        const { id, ...rest } = body;
        if (!id) throw new Error("Missing id");
        const payload =
          schema && "partial" in schema && typeof schema.partial === "function" ? schema.partial().parse(rest) : rest;
        const { data, error } = await createAdminClient().from(table).update(payload).eq("id", id).select("*").single();
        if (error) throw error;
        return ok(data);
      } catch (error) {
        return fail(error);
      }
    },
    async DELETE(request: NextRequest) {
      const auth = await getRequiredAdmin();
      if ("error" in auth) return auth.error;

      try {
        const id = request.nextUrl.searchParams.get("id");
        if (!id) throw new Error("Missing id");
        const { error } = await createAdminClient().from(table).delete().eq("id", id);
        if (error) throw error;
        return ok({ id });
      } catch (error) {
        return fail(error);
      }
    }
  };
}
