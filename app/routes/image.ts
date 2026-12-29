import type { LoaderFunctionArgs } from "react-router";
import { getImage } from "../.server/catalog";

export async function loader({ params }: LoaderFunctionArgs) {
  const image = await getImage(params.id!);
  if (!image) return new Response(null, { status: 404 });
  // A new photo always gets a new id, so this one never changes.
  return new Response(new Uint8Array(image.data), {
    headers: { "Content-Type": image.type, "Cache-Control": "public, max-age=31536000, s-maxage=31536000, immutable" },
  });
}
