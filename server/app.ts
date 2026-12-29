import type { IncomingMessage, ServerResponse } from "node:http";
import { Readable } from "node:stream";
import { writeReadableStreamToWritable } from "@react-router/node";
import { createRequestHandler, type ServerBuild } from "react-router";
import * as build from "virtual:react-router/server-build";

const handle = createRequestHandler(build as unknown as ServerBuild, process.env.NODE_ENV);

/** Runs on Vercel, and locally through scripts/preview.mjs. */
export default async function serve(req: IncomingMessage, res: ServerResponse) {
  try {
    const first = (name: string) => String(req.headers[name] ?? "").split(",")[0].trim();
    const origin = process.env.VERCEL ? `https://${first("x-forwarded-host") || req.headers.host}` : `http://${req.headers.host}`;
    const headers = new Headers();
    for (const [name, value] of Object.entries(req.headers)) {
      if (value !== undefined && !name.startsWith(":")) for (const v of [value].flat()) headers.append(name, v);
    }
    // A closed browser tab stops the work. "close" also fires after a normal reply, so check first.
    const stop = new AbortController();
    res.on("close", () => !res.writableFinished && stop.abort());

    const hasBody = req.method !== "GET" && req.method !== "HEAD";
    const request = new Request(new URL(req.url ?? "/", origin), {
      method: req.method, headers, signal: stop.signal,
      ...(hasBody && { body: Readable.toWeb(req) as ReadableStream, duplex: "half" }),
    } as RequestInit);

    const response = await handle(request);
    res.statusCode = response.status;
    for (const [name, value] of response.headers) if (name !== "set-cookie") res.setHeader(name, value);
    const cookies = response.headers.getSetCookie();
    if (cookies.length) res.setHeader("Set-Cookie", cookies);
    if (response.body) await writeReadableStreamToWritable(response.body, res);
    else res.end();
  } catch (e) {
    console.error(e);
    if (!res.headersSent) res.statusCode = 500;
    res.end();
  }
}
