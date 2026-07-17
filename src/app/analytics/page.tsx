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
  Layers
} from "lucide-react";

interface ClickEvent {
  event: string;
  target: string;
  timestamp: string;
  city: string;
  country: string;
  region: string;
  ip: string;
}

export default function AnalyticsDashboard() {
  const [clicks, setClicks] = useState<ClickEvent[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchAnalytics = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/analytics");
      const data = await res.json();
      setClicks(data.clicks || []);
    } catch (e) {
      console.error("Failed to load analytics:", e);
    } finally {
      setLoading(false);
    }
  };

  const handleAdminAction = async (action: "seed" | "clear") => {
    try {
      const res = await fetch("/api/analytics", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action })
      });
      if (res.ok) {
        await fetchAnalytics();
      }
    } catch (e) {
      console.error("Failed admin action:", e);
    }
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchAnalytics();
    }, 50);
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

      <div className="mx-auto max-w-6xl relative z-10 space-y-10">
        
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
              className="flex items-center gap-1.5 border-2 border-manga-black bg-manga-green text-white px-4 py-2 font-black text-xs shadow-brutal hover:translate-x-0.5 hover:translate-y-0.5 hover:shadow-none transition-all active:scale-95 cursor-pointer"
            >
              <PlusCircle className="h-4 w-4" />
              <span>POPULATE SEED DATA</span>
            </button>
            <button
              onClick={() => handleAdminAction("clear")}
              className="flex items-center gap-1.5 border-2 border-manga-black bg-manga-red text-white px-4 py-2 font-black text-xs shadow-brutal hover:translate-x-0.5 hover:translate-y-0.5 hover:shadow-none transition-all active:scale-95 cursor-pointer"
            >
              <Trash2 className="h-4 w-4" />
              <span>RESET DATABASE</span>
            </button>
            <button
              onClick={fetchAnalytics}
              className={`flex items-center gap-1.5 border-2 border-manga-black bg-white px-4 py-2 font-black text-xs shadow-brutal hover:translate-x-0.5 hover:translate-y-0.5 hover:shadow-none transition-all active:scale-95 cursor-pointer ${loading ? "animate-spin" : ""}`}
            >
              <RefreshCw className="h-4 w-4" />
              <span>REFRESH</span>
            </button>
          </div>
        </div>

        {/* Dashboard Title Card */}
        <div className="border-3 border-manga-black bg-manga-yellow p-6 shadow-brutal-lg relative overflow-hidden">
          <div className="absolute right-0 top-0 translate-x-10 -translate-y-6 rotate-12 select-none text-[80px] font-black text-manga-black/5 opacity-10">
            LOGS
          </div>
          <span className="text-[10px] font-black tracking-widest text-manga-black/60 uppercase">
            {"// SYSTEM CORE LOG INGESTION"}
          </span>
          <h1 className="text-3xl font-black italic tracking-tighter uppercase md:text-5xl mt-1">
            CLICK ANALYTICS CONTROLLER
          </h1>
          <p className="text-xs font-bold text-manga-black/75 mt-2">
            Monitoring active resume downloads, case study engagement, and social link conversions with geographic metrics.
          </p>
        </div>

        {/* Main Metrics Row */}
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          
          {/* Card 1: Total */}
          <div className="border-3 border-manga-black bg-white p-5 shadow-brutal flex flex-col justify-between relative">
            <div>
              <span className="text-[10px] font-black text-manga-orange uppercase">{"// TOTAL CLICK EVENTS"}</span>
              <div className="text-4xl font-black italic tracking-tighter mt-2">{totalClicks}</div>
            </div>
            <Activity className="absolute right-4 bottom-4 h-8 w-8 text-manga-black/10" />
          </div>

          {/* Card 2: Resume */}
          <div className="border-3 border-manga-black bg-white p-5 shadow-brutal flex flex-col justify-between relative">
            <div>
              <span className="text-[10px] font-black text-manga-red uppercase">{"// RESUME DOWNLOADS"}</span>
              <div className="text-4xl font-black italic tracking-tighter mt-2">{resumeClicks}</div>
            </div>
            <FileText className="absolute right-4 bottom-4 h-8 w-8 text-manga-black/10" />
          </div>

          {/* Card 3: Case Studies */}
          <div className="border-3 border-manga-black bg-white p-5 shadow-brutal flex flex-col justify-between relative">
            <div>
              <span className="text-[10px] font-black text-manga-green uppercase">{"// WORKS DEEP DIVES"}</span>
              <div className="text-4xl font-black italic tracking-tighter mt-2">{totalCaseStudyClicks}</div>
            </div>
            <Layers className="absolute right-4 bottom-4 h-8 w-8 text-manga-black/10" />
          </div>

          {/* Card 4: Social Clicks */}
          <div className="border-3 border-manga-black bg-white p-5 shadow-brutal flex flex-col justify-between relative">
            <div>
              <span className="text-[10px] font-black text-manga-orange uppercase">{"// SOCIAL CHANNELS"}</span>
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
                  No location data recorded yet.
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
          <div className="border-3 border-manga-black bg-white p-6 shadow-brutal space-y-4 flex flex-col justify-between">
            <div>
              <h3 className="font-black text-sm italic tracking-widest border-b border-manga-black pb-2">
                🏙️ ACTIVE CITIES
              </h3>
              <div className="space-y-3 pt-4">
                {sortedCities.length === 0 ? (
                  <div className="text-xs font-bold text-manga-black/40 text-center py-6">
                    No city data available.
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
                  {clicks.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="py-8 text-center font-bold text-manga-black/40">
                        Ingestion pipeline empty. Click around the portfolio to populate logs!
                      </td>
                    </tr>
                  ) : (
                    clicks.slice(0, 20).map((click, index) => (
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
