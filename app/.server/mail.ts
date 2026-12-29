/** Email goes out through Resend once RESEND_API_KEY and EMAIL_FROM are set. */
export const mailReady = () => !!process.env.RESEND_API_KEY && !!process.env.EMAIL_FROM;

const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);

/** Never throws: an order must not fail because an email did. */
export async function sendMail(to: string | null, subject: string, lines: string[], link?: { url: string; label: string }) {
  if (!to || !mailReady()) return false;
  const html = lines.map((l) => `<p>${esc(l)}</p>`).join("") + (link ? `<p><a href="${esc(link.url)}">${esc(link.label)}</a></p>` : "");
  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, "Content-Type": "application/json" },
      body: JSON.stringify({ from: process.env.EMAIL_FROM, to, subject, html, text: [...lines, link?.url ?? ""].join("\n\n") }),
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) console.error("email rejected", res.status);
    return res.ok;
  } catch (e) {
    console.error("email failed", (e as Error).message);
    return false;
  }
}
