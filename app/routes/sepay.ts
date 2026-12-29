import { data, type ActionFunctionArgs } from "react-router";
import { originOf, sameSecret } from "../.server/auth";
import { recordTransfer } from "../.server/orders";

/** SePay calls this for every movement on the bank account. See README, "Tự xác nhận chuyển khoản". */
export async function action({ request }: ActionFunctionArgs) {
  const key = process.env.SEPAY_API_KEY;
  if (!key) return data({ success: false, message: "not configured" }, 503);
  if (!sameSecret(request.headers.get("Authorization") ?? "", `Apikey ${key}`)) return data({ success: false }, 401);
  const t = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  const id = Number(t?.id), amount = Number(t?.transferAmount);
  if (!t || !Number.isSafeInteger(id) || !Number.isSafeInteger(amount) || amount <= 0 || amount > 2_000_000_000) return data({ success: false }, 400);
  if (t.transferType === "in") {
    await recordTransfer({
      id: String(id), amount, account: String(t.accountNumber ?? ""),
      content: String(t.content ?? ""), reference: String(t.referenceCode ?? ""),
    }, originOf(request));
  }
  return { success: true };
}

export const loader = () => data({ success: false }, 405);
