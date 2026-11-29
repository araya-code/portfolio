// Serves big game files from the R2 bucket "games" at /games/<file name>.
// Everything else (the website itself) is served from ./public by the ASSETS binding.
export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (!url.pathname.startsWith("/games/")) return env.ASSETS.fetch(request);

    if (request.method !== "GET" && request.method !== "HEAD") {
      return new Response("Method not allowed", { status: 405 });
    }
    const key = decodeURIComponent(url.pathname.slice("/games/".length));
    if (!key || key.includes("..")) return new Response("Not found", { status: 404 });

    // Range requests (browsers and Unity use them for big files)
    const range = request.headers.get("range");
    const open = (k) => request.method === "HEAD"
      ? env.GAMES.head(k)
      : env.GAMES.get(k, { range: request.headers, onlyIf: request.headers });
    let object = await open(key);
    if (object === null) {
      // The file may have been uploaded inside a folder: find a key that ends with this name.
      let cursor;
      for (let page = 0; page < 5 && object === null; page++) {
        const list = await env.GAMES.list({ cursor, limit: 1000 });
        const hit = list.objects.find((o) => o.key.endsWith("/" + key));
        if (hit) object = await open(hit.key);
        if (!list.truncated) break;
        cursor = list.cursor;
      }
    }
    if (object === null) return new Response("Not found", { status: 404 });

    const headers = new Headers();
    object.writeHttpMetadata(headers); // content-type, content-encoding if set on upload
    headers.set("etag", object.httpEtag);
    headers.set("accept-ranges", "bytes");
    headers.set("cache-control", "public, max-age=86400");
    if (!headers.has("content-type")) headers.set("content-type", "application/octet-stream");

    // GET with a failed If-None-Match comes back without a body
    if (request.method === "GET" && !("body" in object)) {
      return new Response(null, { status: 304, headers });
    }
    if (request.method === "HEAD") {
      headers.set("content-length", String(object.size));
      return new Response(null, { headers });
    }
    let status = 200;
    if (range && object.range) {
      const { offset = 0, length = object.size - offset } = object.range;
      headers.set("content-range", `bytes ${offset}-${offset + length - 1}/${object.size}`);
      headers.set("content-length", String(length));
      status = 206;
    } else {
      headers.set("content-length", String(object.size));
    }
    return new Response(object.body, { status, headers });
  },
};
