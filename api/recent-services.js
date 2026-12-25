// Returns the church's most recent Sunday services from YouTube.
// Runs on Vercel at /api/recent-services. No API key needed: it reads the
// channel's public feed and keeps one video per Sunday (the latest posted).

const CHANNEL_ID = "UCjvbAl6EtXH9dpkaDzGr08Q";
const COUNT = 2;
const TZ = "America/Indiana/Indianapolis";

function tag(entry, name) {
  const m = entry.match(new RegExp(`<${name}>([\\s\\S]*?)</${name}>`));
  return m ? m[1] : "";
}

function decode(text) {
  return text
    .replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"').replace(/&#39;/g, "'");
}

// The Sunday (YYYY-MM-DD, Indianapolis time) a video belongs to.
// Each video counts toward the most recent Sunday on or before the day it was
// posted, so a service finished and posted after midnight still counts.
function serviceSunday(published) {
  const parts = new Intl.DateTimeFormat("en-CA", { timeZone: TZ, year: "numeric", month: "2-digit", day: "2-digit", weekday: "short" }).formatToParts(new Date(published));
  const get = (k) => parts.find((p) => p.type === k).value;
  const back = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(get("weekday"));
  const d = new Date(Date.UTC(+get("year"), +get("month") - 1, +get("day") - back));
  return d.toISOString().slice(0, 10);
}

// YouTube's oEmbed answers 401 when the owner turned off embedding.
async function canEmbed(id) {
  try {
    const r = await fetch(`https://www.youtube.com/oembed?format=json&url=https://www.youtube.com/watch?v=${id}`);
    return r.ok;
  } catch {
    return false;
  }
}

module.exports = async (req, res) => {
  try {
    const feed = await fetch(`https://www.youtube.com/feeds/videos.xml?channel_id=${CHANNEL_ID}`);
    if (!feed.ok) throw new Error(`feed ${feed.status}`);
    const xml = await feed.text();
    const entries = xml.match(/<entry>[\s\S]*?<\/entry>/g) || [];

    const bySunday = new Map();
    for (const e of entries) {
      const id = tag(e, "yt:videoId");
      const published = tag(e, "published");
      if (!id || !published) continue;
      const sunday = serviceSunday(published);
      const prev = bySunday.get(sunday);
      if (!prev || published > prev.published) {
        bySunday.set(sunday, { id, title: decode(tag(e, "title")), published, sunday });
      }
    }

    const recent = [...bySunday.values()].sort((a, b) => (a.sunday < b.sunday ? 1 : -1)).slice(0, COUNT);
    const services = await Promise.all(recent.map(async (v) => ({
      id: v.id,
      title: v.title,
      sunday: v.sunday,
      embeddable: await canEmbed(v.id),
    })));

    res.setHeader("Cache-Control", "s-maxage=900, stale-while-revalidate=86400");
    res.status(200).json({ services });
  } catch (err) {
    res.setHeader("Cache-Control", "s-maxage=60");
    res.status(502).json({ services: [], error: "Could not load services" });
  }
};
