import { query, forward } from "./_lib.js";

// Ticketmaster Discovery — attractions (artist photos) (/api/attr)
export default async function handler(req, res) {
  const params = query(req);
  params.set("apikey", process.env.TM_KEY || process.env.VITE_TM_KEY || "");
  await forward(res, `https://app.ticketmaster.com/discovery/v2/attractions.json?${params}`);
}
