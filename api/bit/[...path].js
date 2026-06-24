import { forward } from "../_lib.js";

// Bandsintown — artist tours, passthrough path (/api/bit/artists/{name}/events)
export default async function handler(req, res) {
  const qIndex = req.url.indexOf("?");
  const pathPart = qIndex >= 0 ? req.url.slice(0, qIndex) : req.url;
  const rest = pathPart.replace(/^\/api\/bit/, ""); // e.g. /artists/Diplo/events
  const params = new URLSearchParams(qIndex >= 0 ? req.url.slice(qIndex + 1) : "");
  params.delete("path"); // strip the catch-all route param if it leaks in
  params.set("app_id", process.env.BANDSINTOWN_APP_ID || "spotlight");
  await forward(res, `https://rest.bandsintown.com${rest}?${params}`);
}
