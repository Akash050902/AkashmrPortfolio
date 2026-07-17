import { NextResponse } from "next/server";
import fs from "fs";
import path from "path";

const ANALYTICS_FILE = path.join(process.cwd(), "analytics.json");

function getAnalyticsData() {
  if (!fs.existsSync(ANALYTICS_FILE)) {
    return { clicks: [] };
  }
  try {
    const content = fs.readFileSync(ANALYTICS_FILE, "utf-8");
    return JSON.parse(content);
  } catch {
    return { clicks: [] };
  }
}

export async function GET() {
  const data = getAnalyticsData();
  return NextResponse.json(data);
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const data = getAnalyticsData();
    
    // Support Administrative Actions (Seed & Clear)
    if (body.action === "clear") {
      const cleared = { clicks: [] };
      fs.writeFileSync(ANALYTICS_FILE, JSON.stringify(cleared, null, 2), "utf-8");
      return NextResponse.json({ success: true, message: "Analytics database cleared." });
    }

    if (body.action === "seed") {
      const mockLocations = [
        { city: "Bengaluru", country: "India", region: "Karnataka", ip: "103.211.23.45" },
        { city: "San Francisco", country: "United States", region: "California", ip: "192.0.2.1" },
        { city: "London", country: "United Kingdom", region: "England", ip: "198.51.100.42" },
        { city: "Tokyo", country: "Japan", region: "Tokyo", ip: "203.0.113.195" },
        { city: "Berlin", country: "Germany", region: "Berlin", ip: "80.187.12.34" },
        { city: "Chennai", country: "India", region: "Tamil Nadu", ip: "117.200.44.89" },
        { city: "New York", country: "United States", region: "New York", ip: "64.233.160.0" }
      ];

      const mockEvents = [
        { event: "resume_click", target: "Google Drive Resume" },
        { event: "case_study_click", target: "WISSH VENDOR APP" },
        { event: "case_study_click", target: "LOYALTY & REFERRAL" },
        { event: "case_study_click", target: "CLOSING THE GAPS IN SALES-OPS (Locked)" },
        { event: "email_click", target: "mr.akashmr0509@gmail.com" },
        { event: "linkedin_click", target: "LinkedIn Profile" },
        { event: "x_click", target: "X Profile" }
      ];

      // Add 15 random events over the last 2 days
      for (let i = 0; i < 15; i++) {
        const loc = mockLocations[Math.floor(Math.random() * mockLocations.length)];
        const ev = mockEvents[Math.floor(Math.random() * mockEvents.length)];
        const minutesAgo = Math.floor(Math.random() * 2800); // within last 48 hours
        const timestamp = new Date(Date.now() - minutesAgo * 60 * 1000).toISOString();

        data.clicks.push({
          event: ev.event,
          target: ev.target,
          timestamp,
          city: loc.city,
          country: loc.country,
          region: loc.region,
          ip: loc.ip
        });
      }

      // Sort by timestamp descending
      data.clicks.sort((a: { timestamp: string }, b: { timestamp: string }) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());

      fs.writeFileSync(ANALYTICS_FILE, JSON.stringify(data, null, 2), "utf-8");
      return NextResponse.json({ success: true, message: "Analytics database seeded." });
    }

    // Standard Logging Event
    data.clicks.push({
      event: body.event,
      target: body.target || "",
      timestamp: body.timestamp || new Date().toISOString(),
      city: body.city || "Unknown",
      country: body.country || "Unknown",
      region: body.region || "Unknown",
      ip: body.ip || "Unknown"
    });
    
    // Sort events by timestamp descending
    data.clicks.sort((a: { timestamp: string }, b: { timestamp: string }) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());

    fs.writeFileSync(ANALYTICS_FILE, JSON.stringify(data, null, 2), "utf-8");
    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: "Failed to write analytics" }, { status: 500 });
  }
}
