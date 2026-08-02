"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { 
  Activity, 
  Globe, 
  RefreshCw, 
  FileText, 
  Link as LinkIcon, 
  Trash2, 
  PlusCircle, 
  ArrowLeft,
  Layers,
  AlertTriangle,
  Users,
  Clock
} from "lucide-react";
import { db } from "@/utils/firebase";
import { collection, getDocs, doc, writeBatch } from "firebase/firestore";

interface ClickEvent {
  event: string;
  target: string;
  timestamp: string;
  city: string;
  country: string;
  region: string;
  ip: string;
  clientUuid?: string;
  sessionDuration?: number;
}

export default function AnalyticsDashboard() {
  const [clicks, setClicks] = useState<ClickEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [dbError, setDbError] = useState<string | null>(null);

  const fetchAnalytics = async () => {
    setLoading(true);
    setDbError(null);
    let loadedClicks: ClickEvent[] = [];
    let errorMsg: string | null = null;

    try {
      const querySnapshot = await getDocs(collection(db, "clicks"));
      querySnapshot.forEach((docSnap) => {
        loadedClicks.push(docSnap.data() as ClickEvent);
      });
    } catch (e: unknown) {
      console.error("Firestore query error:", e);
      errorMsg = (e as Error)?.message || "Failed to query Firestore database.";
      setDbError(errorMsg);
    }

    // Merge LocalStorage Backup Events
    try {
      const existing = localStorage.getItem("local_analytics_clicks");
      if (existing) {
        const localList: ClickEvent[] = JSON.parse(existing);
        const map = new Map<string, ClickEvent>();
        
        // Add Firestore items first
        loadedClicks.forEach(c => map.set(`${c.timestamp}_${c.event}_${c.target}`, c));
        // Add LocalStorage items if missing
        localList.forEach(c => {
          const key = `${c.timestamp}_${c.event}_${c.target}`;
          if (!map.has(key)) {
            map.set(key, c);
          }
        });
        
        loadedClicks = Array.from(map.values());
      }
    } catch {
      // Ignore local storage error
    }

    // Sort by timestamp descending
    loadedClicks.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());

    setClicks(loadedClicks);
    setLoading(false);
  };

  const handleAdminAction = async (action: "seed" | "clear") => {
    setLoading(true);
    try {
      if (action === "clear") {
        try {
          const qSnapshot = await getDocs(collection(db, "clicks"));
          const batch = writeBatch(db);
          qSnapshot.forEach((docSnap) => {
            batch.delete(docSnap.ref);
          });
          await batch.commit();
        } catch {
          // Ignore cloud deletion error
        }

        try {
          localStorage.removeItem("local_analytics_clicks");
        } catch {
          // Ignore
        }

        await fetchAnalytics();
      }

      if (action === "seed") {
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

        // Create 8 unique client UUIDs with corresponding static locations
        const mockClients = Array.from({ length: 8 }).map((_, idx) => {
          const loc = mockLocations[idx % mockLocations.length];
          return {
            uuid: `client_mock_${idx}_${Math.random().toString(36).substring(5)}`,
            loc,
            totalDuration: Math.floor(Math.random() * 260) + 15 // 15s to 275s
          };
        });

        const seededList: ClickEvent[] = [];
        const batch = writeBatch(db);

        // Generate events for each client
        mockClients.forEach(client => {
          // 1. Page view at 0s
          const pageViewItem = {
            event: "page_view",
            target: "Portfolio Landing Page",
            timestamp: new Date(Date.now() - Math.floor(Math.random() * 120000) * 1000).toISOString(),
            city: client.loc.city,
            country: client.loc.country,
            region: client.loc.region,
            ip: client.loc.ip,
            clientUuid: client.uuid,
            sessionDuration: 0
          };
          seededList.push(pageViewItem);
          const pvRef = doc(collection(db, "clicks"));
          batch.set(pvRef, pageViewItem);

          // 2. Add 1-2 random click events inside their session duration
          const numClicks = Math.floor(Math.random() * 2) + 1;
          for (let c = 0; c < numClicks; c++) {
            const ev = mockEvents[Math.floor(Math.random() * mockEvents.length)];
            const clickDuration = Math.floor(Math.random() * (client.totalDuration - 10)) + 5;
            const clickItem = {
              event: ev.event,
              target: ev.target,
              timestamp: new Date(new Date(pageViewItem.timestamp).getTime() + clickDuration * 1000).toISOString(),
              city: client.loc.city,
              country: client.loc.country,
              region: client.loc.region,
              ip: client.loc.ip,
              clientUuid: client.uuid,
              sessionDuration: clickDuration
            };
            seededList.push(clickItem);
            const clRef = doc(collection(db, "clicks"));
            batch.set(clRef, clickItem);
          }

          // 3. Final heartbeat representing their total duration
          const hbItem = {
            event: "heartbeat",
            target: `Session Heartbeat ${client.totalDuration}s`,
            timestamp: new Date(new Date(pageViewItem.timestamp).getTime() + client.totalDuration * 1000).toISOString(),
            city: client.loc.city,
            country: client.loc.country,
            region: client.loc.region,
            ip: client.loc.ip,
            clientUuid: client.uuid,
            sessionDuration: client.totalDuration
          };
          seededList.push(hbItem);
          const hbRef = doc(collection(db, "clicks"));
          batch.set(hbRef, hbItem);
        });

        try {
          await batch.commit();
        } catch (e) {
          console.error("Cloud seed failed, seeding only locally:", e);
        }

        try {
          const existing = localStorage.getItem("local_analytics_clicks");
          const localList: ClickEvent[] = existing ? JSON.parse(existing) : [];
          const combined = [...seededList, ...localList].slice(0, 100);
          localStorage.setItem("local_analytics_clicks", JSON.stringify(combined));
        } catch {
          // Ignore
        }

        await fetchAnalytics();
      }
    } catch (e) {
      console.error("Failed admin action:", e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchAnalytics();
    }, 100);
    return () => clearTimeout(timer);
  }, []);

  // Compute metrics
  const totalClicks = clicks.length;
  const resumeClicks = clicks.filter(c => c.event === "resume_click").length;
  
  // Case study clicks breakdown
  const wvhClicks = clicks.filter(c => c.target === "WISSH VENDOR APP").length;
  const lrClicks = clicks.filter(c => c.target === "LOYALTY & REFERRAL").length;
  const salesClicks = clicks.filter(c => c.target.startsWith("CLOSING THE GAPS")).length;
  const totalCaseStudyClicks = wvhClicks + lrClicks + salesClicks;

  // Social click channels
  const emailClicks = clicks.filter(c => c.event === "email_click").length;
  const linkedinClicks = clicks.filter(c => c.event === "linkedin_click").length;
  const twitterClicks = clicks.filter(c => c.event === "x_click").length;
  const totalSocialClicks = emailClicks + linkedinClicks + twitterClicks;

  // 1. Calculate Total Unique Users
  const uniqueUsersMap = new Set<string>();
  clicks.forEach(c => {
    const userId = c.clientUuid || c.ip || "Unknown";
    if (userId !== "Unknown" && userId !== "server-side") {
      uniqueUsersMap.add(userId);
    }
  });
  const totalUniqueUsers = uniqueUsersMap.size;

  // 2. Calculate Average Engagement Time
  const userDurations = new Map<string, number>();
  clicks.forEach(c => {
    const userId = c.clientUuid || c.ip || "Unknown";
    const duration = c.sessionDuration || 0;
    const currentMax = userDurations.get(userId) || 0;
    if (duration > currentMax) {
      userDurations.set(userId, duration);
    }
  });

  let totalDurationSum = 0;
  userDurations.forEach(d => {
    totalDurationSum += d;
  });
  const avgEngagementSeconds = userDurations.size > 0 ? Math.round(totalDurationSum / userDurations.size) : 0;

  // Format engagement duration into e.g. "2m 14s" or "32s"
  let formattedEngagementTime = "0s";
  if (avgEngagementSeconds > 0) {
    if (avgEngagementSeconds < 60) {
      formattedEngagementTime = `${avgEngagementSeconds}s`;
    } else {
      const minutes = Math.floor(avgEngagementSeconds / 60);
      const seconds = avgEngagementSeconds % 60;
      formattedEngagementTime = `${minutes}m ${seconds}s`;
    }
  }

  // Group by Country
  const countryBreakdown: { [key: string]: number } = {};
  clicks.forEach(c => {
    const country = c.country || "Unknown";
    countryBreakdown[country] = (countryBreakdown[country] || 0) + 1;
  });
  const sortedCountries = Object.entries(countryBreakdown)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5);

  // Group by City
  const cityBreakdown: { [key: string]: number } = {};
  clicks.forEach(c => {
    const city = c.city && c.city !== "Unknown" ? `${c.city}, ${c.country}` : "Unknown Location";
    cityBreakdown[city] = (cityBreakdown[city] || 0) + 1;
  });
  const sortedCities = Object.entries(cityBreakdown)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5);

  return (
    <main className="min-h-screen w-full bg-[#FAF9F5] p-6 font-mono text-manga-black relative halftone-bg selection:bg-manga-yellow">
      
      {/* Background dense halftone dots overlay */}
      <div 
        className="absolute inset-0 opacity-10 pointer-events-none"
        style={{
          backgroundImage: "radial-gradient(#0c0c0d 1.5px, transparent 1.5px)",
          backgroundSize: "12px 12px",
        }}
      ></div>

      <div className="mx-auto max-w-6xl relative z-10 space-y-8">
        
        {/* Navigation & Admin Bar */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b-3 border-manga-black pb-6">
          <Link
            href="/"
            className="flex items-center gap-2 border-2 border-manga-black bg-white px-4 py-2 font-black text-xs shadow-brutal hover:translate-x-0.5 hover:translate-y-0.5 hover:shadow-none transition-all"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>BACK TO HOME</span>
          </Link>
          
          <div className="flex items-center gap-3">
            <button
              onClick={() => handleAdminAction("seed")}
              disabled={loading}
              className="flex items-center gap-1.5 border-2 border-manga-black bg-manga-green text-white px-4 py-2 font-black text-xs shadow-brutal hover:translate-x-0.5 hover:translate-y-0.5 hover:shadow-none transition-all active:scale-95 cursor-pointer disabled:opacity-55"
            >
              <PlusCircle className="h-4 w-4" />
              <span>POPULATE SEED DATA</span>
            </button>
            <button
              onClick={() => handleAdminAction("clear")}
              disabled={loading}
              className="flex items-center gap-1.5 border-2 border-manga-black bg-manga-red text-white px-4 py-2 font-black text-xs shadow-brutal hover:translate-x-0.5 hover:translate-y-0.5 hover:shadow-none transition-all active:scale-95 cursor-pointer disabled:opacity-55"
            >
              <Trash2 className="h-4 w-4" />
              <span>RESET DATABASE</span>
            </button>
            <button
              onClick={fetchAnalytics}
              disabled={loading}
              className={`flex items-center gap-1.5 border-2 border-manga-black bg-white px-4 py-2 font-black text-xs shadow-brutal hover:translate-x-0.5 hover:translate-y-0.5 hover:shadow-none transition-all active:scale-95 cursor-pointer ${loading ? "animate-spin" : ""}`}
            >
              <RefreshCw className="h-4 w-4" />
              <span>REFRESH</span>
            </button>
          </div>
        </div>

        {/* Database Alert Banner if Firestore has permissions issue */}
        {dbError && (
          <div className="border-3 border-manga-black bg-manga-red text-white p-4 shadow-brutal flex items-start gap-3">
            <AlertTriangle className="h-5 w-5 shrink-0 mt-0.5" />
            <div className="space-y-1 text-xs font-bold">
              <span className="font-black uppercase tracking-wider block">FIRESTORE CLOUD DATABASE NOTICE</span>
              <p>{dbError}</p>
              <p className="text-[10px] opacity-90">
                Local events are currently backed up in your browser storage. If Firestore database is not yet created in your Firebase Console under Build ➔ Firestore Database, create it and set rules to public read/write.
              </p>
            </div>
          </div>
        )}

        {/* Dashboard Title Card */}
        <div className="border-3 border-manga-black bg-manga-yellow p-6 shadow-brutal-lg relative overflow-hidden">
          <div className="absolute right-0 top-0 translate-x-10 -translate-y-6 rotate-12 select-none text-[80px] font-black text-manga-black/5 opacity-10">
            LOGS
          </div>
          <span className="text-[10px] font-black tracking-widest text-manga-black/60 uppercase">
            {"// FIRESTORE LIVE REAL-TIME INGESTION"}
          </span>
          <h1 className="text-3xl font-black italic tracking-tighter uppercase md:text-5xl mt-1">
            CLICK ANALYTICS CONTROLLER
          </h1>
          <p className="text-xs font-bold text-manga-black/75 mt-2">
            Monitoring active resume downloads, case study engagement, and social link conversions with geographic metrics.
          </p>
        </div>

        {/* Main Metrics Row (6 Brutalist Cards) */}
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          
          {/* Card 1: Total Clicks */}
          <div className="border-3 border-manga-black bg-white p-5 shadow-brutal flex flex-col justify-between relative min-h-[110px]">
            <div>
              <span className="text-[10px] font-black text-manga-orange uppercase">{"// TOTAL CLICK EVENTS"}</span>
              <div className="text-4xl font-black italic tracking-tighter mt-2">{totalClicks}</div>
            </div>
            <Activity className="absolute right-4 bottom-4 h-8 w-8 text-manga-black/10" />
          </div>

          {/* Card 2: Total Unique Users */}
          <div className="border-3 border-manga-black bg-white p-5 shadow-brutal flex flex-col justify-between relative min-h-[110px]">
            <div>
              <span className="text-[10px] font-black text-manga-red uppercase">{"// TOTAL UNIQUE USERS"}</span>
              <div className="text-4xl font-black italic tracking-tighter mt-2">{totalUniqueUsers}</div>
            </div>
            <Users className="absolute right-4 bottom-4 h-8 w-8 text-manga-black/10" />
          </div>

          {/* Card 3: Avg Engagement Time */}
          <div className="border-3 border-manga-black bg-white p-5 shadow-brutal flex flex-col justify-between relative min-h-[110px]">
            <div>
              <span className="text-[10px] font-black text-manga-green uppercase">{"// AVG ENGAGEMENT TIME"}</span>
              <div className="text-4xl font-black italic tracking-tighter mt-2">{formattedEngagementTime}</div>
            </div>
            <Clock className="absolute right-4 bottom-4 h-8 w-8 text-manga-black/10" />
          </div>

          {/* Card 4: Resume Downloads */}
          <div className="border-3 border-manga-black bg-white p-5 shadow-brutal flex flex-col justify-between relative min-h-[110px]">
            <div>
              <span className="text-[10px] font-black text-manga-red uppercase">{"// RESUME DOWNLOADS"}</span>
              <div className="text-4xl font-black italic tracking-tighter mt-2">{resumeClicks}</div>
            </div>
            <FileText className="absolute right-4 bottom-4 h-8 w-8 text-manga-black/10" />
          </div>

          {/* Card 5: Works Deep Dives */}
          <div className="border-3 border-manga-black bg-white p-5 shadow-brutal flex flex-col justify-between relative min-h-[110px]">
            <div>
              <span className="text-[10px] font-black text-manga-green uppercase">{"// WORKS DEEP DIVES"}</span>
              <div className="text-4xl font-black italic tracking-tighter mt-2">{totalCaseStudyClicks}</div>
            </div>
            <Layers className="absolute right-4 bottom-4 h-8 w-8 text-manga-black/10" />
          </div>

          {/* Card 6: Social Channel Conversions */}
          <div className="border-3 border-manga-black bg-white p-5 shadow-brutal flex flex-col justify-between relative min-h-[110px]">
            <div>
              <span className="text-[10px] font-black text-manga-orange uppercase">{"// SOCIAL CONVERSIONS"}</span>
              <div className="text-4xl font-black italic tracking-tighter mt-2">{totalSocialClicks}</div>
            </div>
            <LinkIcon className="absolute right-4 bottom-4 h-8 w-8 text-manga-black/10" />
          </div>

        </div>

        {/* Breakdown details */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          
          {/* Case Studies details */}
          <div className="border-3 border-manga-black bg-white p-6 shadow-brutal space-y-4">
            <h3 className="font-black text-sm italic tracking-widest border-b border-manga-black pb-2">
              📂 SELECTED WORKS VISITS
            </h3>
            <div className="space-y-3.5 pt-1">
              <div className="space-y-1">
                <div className="flex justify-between text-xs font-black">
                  <span>WISSH VENDOR APP</span>
                  <span>{wvhClicks}</span>
                </div>
                <div className="h-3 w-full bg-manga-paper border border-manga-black">
                  <div 
                    className="h-full bg-manga-yellow transition-all duration-500" 
                    style={{ width: `${totalClicks > 0 ? (wvhClicks / totalClicks) * 100 : 0}%` }}
                  ></div>
                </div>
              </div>

              <div className="space-y-1">
                <div className="flex justify-between text-xs font-black">
                  <span>LOYALTY & REFERRAL</span>
                  <span>{lrClicks}</span>
                </div>
                <div className="h-3 w-full bg-manga-paper border border-manga-black">
                  <div 
                    className="h-full bg-manga-red transition-all duration-500" 
                    style={{ width: `${totalClicks > 0 ? (lrClicks / totalClicks) * 100 : 0}%` }}
                  ></div>
                </div>
              </div>

              <div className="space-y-1">
                <div className="flex justify-between text-xs font-black">
                  <span>SALES-OPS (LOCKED)</span>
                  <span>{salesClicks}</span>
                </div>
                <div className="h-3 w-full bg-manga-paper border border-manga-black">
                  <div 
                    className="h-full bg-manga-green transition-all duration-500" 
                    style={{ width: `${totalClicks > 0 ? (salesClicks / totalClicks) * 100 : 0}%` }}
                  ></div>
                </div>
              </div>
            </div>
          </div>

          {/* Socials Breakdown */}
          <div className="border-3 border-manga-black bg-white p-6 shadow-brutal space-y-4">
            <h3 className="font-black text-sm italic tracking-widest border-b border-manga-black pb-2">
              🔗 CONVERSION LINK STATS
            </h3>
            <div className="space-y-3.5 pt-1">
              <div className="space-y-1">
                <div className="flex justify-between text-xs font-black">
                  <span>EMAIL COPIES</span>
                  <span>{emailClicks}</span>
                </div>
                <div className="h-3 w-full bg-manga-paper border border-manga-black">
                  <div 
                    className="h-full bg-manga-orange transition-all duration-500" 
                    style={{ width: `${totalClicks > 0 ? (emailClicks / totalClicks) * 100 : 0}%` }}
                  ></div>
                </div>
              </div>

              <div className="space-y-1">
                <div className="flex justify-between text-xs font-black">
                  <span>LINKEDIN PROFILES</span>
                  <span>{linkedinClicks}</span>
                </div>
                <div className="h-3 w-full bg-manga-paper border border-manga-black">
                  <div 
                    className="h-full bg-manga-yellow transition-all duration-500" 
                    style={{ width: `${totalClicks > 0 ? (linkedinClicks / totalClicks) * 100 : 0}%` }}
                  ></div>
                </div>
              </div>

              <div className="space-y-1">
                <div className="flex justify-between text-xs font-black">
                  <span>X (TWITTER) PROFILES</span>
                  <span>{twitterClicks}</span>
                </div>
                <div className="h-3 w-full bg-manga-paper border border-manga-black">
                  <div 
                    className="h-full bg-manga-red transition-all duration-500" 
                    style={{ width: `${totalClicks > 0 ? (twitterClicks / totalClicks) * 100 : 0}%` }}
                  ></div>
                </div>
              </div>
            </div>
          </div>

          {/* Geographic Breakdown */}
          <div className="border-3 border-manga-black bg-white p-6 shadow-brutal space-y-4">
            <h3 className="font-black text-sm italic tracking-widest border-b border-manga-black pb-2">
              🌍 TOP VISITOR REGIONS
            </h3>
            <div className="space-y-3 pt-1">
              {sortedCountries.length === 0 ? (
                <div className="text-xs font-bold text-manga-black/40 text-center py-6">
                  {loading ? "Loading live data..." : "No location data recorded yet."}
                </div>
              ) : (
                sortedCountries.map(([country, count]) => (
                  <div key={country} className="flex justify-between items-center text-xs font-black border-b border-dashed border-manga-black/10 pb-1.5">
                    <span className="flex items-center gap-2">
                      <Globe className="h-3.5 w-3.5 text-manga-red" />
                      {country}
                    </span>
                    <span className="bg-manga-yellow px-2 py-0.5 border border-manga-black font-black">
                      {count} {count === 1 ? "Click" : "Clicks"}
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>

        </div>

        {/* Detailed Logs & Top Cities */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          
          {/* Top Cities */}
          <div className="border-3 border-manga-black bg-white p-6 shadow-brutal flex flex-col justify-between">
            <div>
              <h3 className="font-black text-sm italic tracking-widest border-b border-manga-black pb-2">
                🏙️ ACTIVE CITIES
              </h3>
              <div className="space-y-3 pt-4">
                {sortedCities.length === 0 ? (
                  <div className="text-xs font-bold text-manga-black/40 text-center py-6">
                    {loading ? "Loading..." : "No city data available."}
                  </div>
                ) : (
                  sortedCities.map(([city, count]) => (
                    <div key={city} className="flex justify-between items-center text-xs font-black border-b border-dashed border-manga-black/10 pb-2">
                      <span>{city}</span>
                      <span className="font-black bg-stone-100 border border-manga-black px-1.5">{count}</span>
                    </div>
                  ))
                )}
              </div>
            </div>
            
            <div className="border-2 border-dashed border-manga-black/15 p-3 bg-manga-paper mt-6">
              <span className="text-[9px] font-black text-manga-red tracking-wider block">{"// NOTE ON GEOLOCATION"}</span>
              <p className="text-[9px] leading-relaxed text-manga-charcoal/60 mt-1">
                Client location data is resolved client-side using safe, high-speed public IP address APIs, respecting local routing and cookie preferences.
              </p>
            </div>
          </div>

          {/* Activity Log (Latest 20 Events) */}
          <div className="col-span-1 lg:col-span-2 border-3 border-manga-black bg-white p-6 shadow-brutal space-y-4">
            <div className="flex justify-between items-center border-b border-manga-black pb-2">
              <h3 className="font-black text-sm italic tracking-widest">
                📝 RAW LOG STREAM (LATEST 20 EVENTS)
              </h3>
              <span className="bg-manga-black text-white px-2 py-0.5 text-[9px] font-black uppercase">
                LIVE STACK
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-[10px] text-left border-collapse">
                <thead>
                  <tr className="border-b-2 border-manga-black font-black">
                    <th className="py-2 pr-2">TIMESTAMP</th>
                    <th className="py-2 px-2">EVENT</th>
                    <th className="py-2 px-2">TARGET</th>
                    <th className="py-2 px-2">LOCATION</th>
                    <th className="py-2 pl-2">IP</th>
                  </tr>
                </thead>
                <tbody>
                  {clicks.filter(c => c.event !== "heartbeat" && c.event !== "page_view").length === 0 ? (
                    <tr>
                      <td colSpan={5} className="py-8 text-center font-bold text-manga-black/40">
                        {loading ? "Connecting to analytics database..." : "Ingestion pipeline empty. Click around the portfolio to populate logs!"}
                      </td>
                    </tr>
                  ) : (
                    clicks
                      .filter(c => c.event !== "heartbeat" && c.event !== "page_view")
                      .slice(0, 20)
                      .map((click, index) => (
                        <tr 
                          key={index} 
                          className={`border-b border-manga-black/5 hover:bg-manga-yellow/5 font-bold ${
                            click.event === "resume_click" ? "text-manga-red" : 
                            click.event === "email_click" ? "text-manga-orange" : ""
                          }`}
                        >
                          <td className="py-2 pr-2 whitespace-nowrap text-manga-black/50">
                            {new Date(click.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })} ({new Date(click.timestamp).toLocaleDateString([], { month: 'short', day: 'numeric' })})
                          </td>
                          <td className="py-2 px-2 font-black">
                            {click.event.toUpperCase()}
                          </td>
                          <td className="py-2 px-2 italic max-w-[120px] truncate">
                            {click.target}
                          </td>
                          <td className="py-2 px-2 truncate">
                            {click.city && click.city !== "Unknown" ? `${click.city}, ${click.country}` : click.country || "Unknown"}
                          </td>
                          <td className="py-2 pl-2 font-mono text-[9px] text-manga-black/40">
                            {click.ip}
                          </td>
                        </tr>
                      ))
                  )}
                </tbody>
              </table>
            </div>
          </div>

        </div>

      </div>
    </main>
  );
}
