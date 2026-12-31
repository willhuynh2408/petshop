import type { LoaderFunctionArgs } from "react-router";
import { requireAdmin } from "../../.server/auth";
import { exportCatalog } from "../../.server/sheet";

export async function loader(args: LoaderFunctionArgs) {
  await requireAdmin(args);
  const semicolons = new URL(args.request.url).searchParams.has("cham-phay");
  return new Response(await exportCatalog(semicolons ? ";" : ","), {
    headers: { "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": 'attachment; filename="san-pham.csv"' },
  });
}
