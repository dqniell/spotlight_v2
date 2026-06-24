import { query, forward } from "./_lib.js";

// SeatGeek Platform — events (/api/sg)
export default async function handler(req, res) {
  const params = query(req);
  params.set("client_id", process.env.SEATGEEK_CLIENT_ID || "");
  await forward(res, `https://api.seatgeek.com/2/events?${params}`);
}
