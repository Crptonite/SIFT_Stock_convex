"use client";

import {
  BarChart3,
  Bell,
  Bookmark,
  ChevronDown,
  Clock3,
  Home,
  Menu,
  MessageSquare,
  Search,
  Settings,
  Share2,
  Upload,
  User,
  Users
} from "lucide-react";
import { useQuery } from "convex/react";

import { api } from "@/convex/_generated/api";

const months = ["Jul", "Aug", "Sep", "Oct", "Nov", "Dec", "Jan", "Feb", "Mar", "Apr", "May", "Jun"];
const actual = [662, 657, 691, 705, 711, 820, 838, 713, 808, 854, 873, 920];
const plan = [650, 670, 690, 710, 730, 750, 770, 790, 810, 830, 850, 870];
const stackedBars = [86, 52, 51, 84, 64, 76, 18, 24, 21, 45, 58, 81, 69, 54];
const lineA = [38, 47, 24, 31, 27, 21, 45, 39, 25, 31, 28, 23];
const lineB = [24, 28, 12, 18, 22, 14, 22, 28, 17, 8, 10, 10];

function Donut({
  total,
  segments
}: {
  total: number | string;
  segments: Array<{ label: string; value: string; color: string }>;
}) {
  return (
    <div className="rounded border border-[#d9dfe4] bg-white p-6 shadow-sm">
      <div className="mx-auto grid h-48 w-48 place-items-center rounded-full bg-[conic-gradient(#84c341_0_27%,#ffe52b_27%_56%,#ef1f2f_56%_74%,#0f86c8_74%_92%,#ffb32f_92%_100%)]">
        <div className="grid h-32 w-32 place-items-center rounded-full bg-white text-center">
          <div>
            <p className="text-xs font-bold tracking-[0.35em] text-[#465d72]">total</p>
            <p className="text-4xl font-semibold text-[#31485c]">{total}</p>
          </div>
        </div>
      </div>
      <div className="mt-5 space-y-1">
        {segments.map((segment) => (
          <div key={segment.label} className="grid grid-cols-[14px_1fr_64px] items-center gap-2 text-sm font-semibold text-[#53697c]">
            <span className="h-3 w-3 rounded-full" style={{ backgroundColor: segment.color }} />
            <span>{segment.label}</span>
            <span className="text-right">{segment.value}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function StackedBars() {
  return (
    <div className="rounded border border-[#d9dfe4] bg-white p-6 shadow-sm">
      <h2 className="text-xl font-medium text-[#40596f]">Year dynamics</h2>
      <div className="mt-9 flex h-56 items-end gap-4">
        {stackedBars.map((height, index) => (
          <div key={`${height}-${index}`} className="flex flex-1 flex-col items-center gap-4">
            <div className="flex w-full max-w-7 flex-col justify-end overflow-hidden rounded-sm" style={{ height: `${height}%` }}>
              <span className="block bg-[#34b34a]" style={{ height: "28%" }} />
              <span className="block bg-[#ffa92f]" style={{ height: "22%" }} />
              <span className="block bg-[#0569d9]" style={{ height: "50%" }} />
            </div>
            {index % 2 === 0 ? <span className="text-sm text-[#364859]">{[27, 42, 61, 12, 23, 36, 54][index / 2]}</span> : <span />}
          </div>
        ))}
      </div>
    </div>
  );
}

function ComparisonChart() {
  const blue = "M20 65 C70 105 108 122 155 132 C205 142 211 78 243 92 C278 108 270 128 302 102 C337 72 370 44 398 66 C430 92 444 30 480 84 L480 150 L20 150 Z";
  const red = "M20 96 C62 94 82 53 117 61 C158 70 171 91 208 72 C248 50 254 42 301 39 C350 35 364 20 398 48 C432 78 451 52 480 47 L480 150 L20 150 Z";

  return (
    <div className="rounded border border-[#d9dfe4] bg-white p-6 shadow-sm">
      <h2 className="text-xl font-medium text-[#40596f]">Comparison chart</h2>
      <svg viewBox="0 0 500 180" className="mt-10 h-72 w-full">
        {[30, 70, 110, 150].map((y) => (
          <line key={y} x1="20" x2="480" y1={y} y2={y} stroke="#edf0f2" />
        ))}
        <path d={red} fill="rgba(239,31,47,0.34)" stroke="#ef1f2f" strokeWidth="3" strokeDasharray="2 8" />
        <path d={blue} fill="rgba(65,98,190,0.34)" stroke="#5859b8" strokeWidth="3" strokeDasharray="2 8" />
        {["January", "February", "March", "April", "May"].map((month, index) => (
          <text key={month} x={50 + index * 102} y="175" fill="#777" fontSize="15">
            {month}
          </text>
        ))}
      </svg>
    </div>
  );
}

function DetailPanel() {
  const rows = [5, 4, 3, 2, 1];
  return (
    <div className="rounded border border-[#d9dfe4] bg-white p-6 shadow-sm">
      <h2 className="text-2xl font-semibold text-[#555]">Detailed</h2>
      <div className="mt-4 space-y-2">
        {rows.map((row) => (
          <div key={row} className="grid grid-cols-[28px_repeat(18,1fr)] gap-2">
            <span className="text-sm text-[#b8b8b8]">{String(row).padStart(2, "0")}</span>
            {Array.from({ length: 18 }).map((_, index) => {
              const active = row <= 2 || (index + row) % 5 === 0 || (index > 3 && index < 7);
              return <span key={`${row}-${index}`} className={`h-3 w-3 rounded-full ${active ? "bg-[#8bd7e8]" : "bg-[#e5e7e9]"}`} />;
            })}
          </div>
        ))}
      </div>
      <h3 className="mt-8 text-2xl font-semibold text-[#555]">Lines</h3>
      {[
        ["Users", 758, 2000],
        ["New users", 1250, 2000],
        ["Sessions", 458, 2000]
      ].map(([label, value, max]) => (
        <div key={label} className="mt-4">
          <div className="h-4 overflow-hidden rounded-full border border-[#d7dce0] bg-white">
            <div className="h-full bg-[#91d8e8]" style={{ width: `${(Number(value) / Number(max)) * 100}%` }} />
          </div>
          <div className="mt-1 flex justify-between text-sm text-[#aaa]">
            <span>{label}</span>
            <span>
              {value}/{max}
            </span>
          </div>
        </div>
      ))}
    </div>
  );
}

function MonthTable() {
  return (
    <div className="rounded border border-[#d9dfe4] bg-white p-6 shadow-sm">
      <div className="grid grid-cols-[100px_repeat(12,1fr)] gap-3 text-center text-xl text-[#222]">
        <span />
        {months.map((month) => (
          <span key={month}>{month}</span>
        ))}
        <span className="text-left">Actual</span>
        {actual.map((value) => (
          <span key={`actual-${value}`}>{value}</span>
        ))}
        <span className="text-left">Plan</span>
        {plan.map((value) => (
          <span key={`plan-${value}`}>{value}</span>
        ))}
        <span />
        {actual.map((value, index) => (
          <span key={`${value}-${plan[index]}`} className={`mx-auto h-8 w-20 ${value >= plan[index] ? "bg-[#35b84a]" : "bg-[#c9272d]"}`} />
        ))}
      </div>
    </div>
  );
}

function TrendChart() {
  const pointsA = lineA.map((value, index) => `${30 + index * 70},${95 - value}`).join(" ");
  const pointsB = lineB.map((value, index) => `${30 + index * 70},${112 - value}`).join(" ");

  return (
    <div className="rounded border border-[#d9dfe4] bg-white p-6 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex gap-3">
          <button className="rounded border border-[#e1e5e8] px-5 py-3 text-sm text-[#c0c6cb]">Choose statistics</button>
          <button className="rounded border border-[#e1e5e8] px-5 py-3 text-sm text-[#c0c6cb]">Choose metrics</button>
        </div>
        <div className="grid grid-cols-4 overflow-hidden rounded border border-[#e1e5e8] text-sm text-[#b8bdc2]">
          {["Hourly", "Day", "Week", "Month"].map((item) => (
            <button key={item} className={`px-5 py-3 ${item === "Month" ? "bg-[#c8ccd0] text-white" : "bg-white"}`}>
              {item}
            </button>
          ))}
        </div>
      </div>
      <svg viewBox="0 0 820 170" className="mt-5 h-56 w-full">
        {[30, 70, 110, 150].map((y) => (
          <line key={y} x1="30" x2="800" y1={y} y2={y} stroke="#edf0f2" />
        ))}
        {Array.from({ length: 8 }).map((_, index) => (
          <line key={index} x1={100 + index * 95} x2={100 + index * 95} y1="25" y2="150" stroke="#f0f2f4" />
        ))}
        <polyline points={pointsA} fill="none" stroke="#f05c69" strokeWidth="3" />
        <polyline points={pointsB} fill="none" stroke="#2f7ed8" strokeWidth="3" />
        {lineA.map((value, index) => (
          <circle key={`a-${index}`} cx={30 + index * 70} cy={95 - value} r="4" fill="#f05c69" />
        ))}
        {lineB.map((value, index) => (
          <circle key={`b-${index}`} cx={30 + index * 70} cy={112 - value} r="4" fill="#2f7ed8" />
        ))}
      </svg>
    </div>
  );
}

function TopButton({ children, dark = false }: { children: React.ReactNode; dark?: boolean }) {
  return (
    <button
      className={`flex h-14 items-center gap-3 rounded border px-5 text-sm font-bold tracking-[0.18em] shadow-sm ${
        dark ? "border-[#304b62] bg-[#344f66] text-white" : "border-[#d2d7dc] bg-white text-[#344f66]"
      }`}
    >
      {children}
    </button>
  );
}

export function AdminControlDashboard() {
  const stats = useQuery(api.admin.getAdminStats);
  const users = stats?.totalUsers ?? 582;
  const subscriptions = stats?.activeSubscriptions ?? 715;

  return (
    <div className="min-h-screen bg-[#e9ecef] text-[#2e4356]">
      <div className="flex min-h-screen">
        <aside className="flex w-20 shrink-0 flex-col items-center gap-8 border-r border-[#d3d7dc] bg-[#eef0f2] py-8 text-[#344f66]">
          <User className="mb-4 h-12 w-12 rounded-full border-2 border-[#73879a] bg-white p-2" />
          {[Home, Users, BarChart3, MessageSquare, Clock3, Bookmark].map((Icon) => (
            <Icon key={Icon.name} className="h-7 w-7" />
          ))}
          <ChevronDown className="h-8 w-8" />
          <div className="mt-auto flex flex-col gap-8">
            <Search className="h-8 w-8" />
            <Upload className="h-8 w-8" />
          </div>
        </aside>
        <main className="min-w-0 flex-1 p-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap gap-4">
              <TopButton>
                REPORTS <ChevronDown className="h-5 w-5" />
              </TopButton>
              <TopButton>FAVOURITES</TopButton>
              <TopButton>
                <Share2 className="h-6 w-6" />
              </TopButton>
              <TopButton>NOTIFICATIONS</TopButton>
            </div>
            <div className="flex flex-wrap gap-4">
              <TopButton dark>
                CONFIGURATIONS <Settings className="h-5 w-5" />
              </TopButton>
              <TopButton dark>
                ACCOUNT <ChevronDown className="h-5 w-5" />
              </TopButton>
              <button className="grid h-14 w-14 place-items-center rounded border border-[#d2d7dc] bg-white text-[#344f66] shadow-sm">
                <Menu className="h-8 w-8" />
              </button>
            </div>
          </div>

          <div className="mt-8 h-20 rounded-sm bg-[#3d5b73]" />

          <div className="mt-3 grid gap-3 xl:grid-cols-[1fr_1fr_1.8fr_2.3fr]">
            <Donut
              total={users}
              segments={[
                { label: "Direct", value: "38,6%", color: "#84c341" },
                { label: "Referral", value: "31,1%", color: "#ffe52b" },
                { label: "Search", value: "18,3%", color: "#ef1f2f" },
                { label: "Social", value: "11,2%", color: "#0f86c8" },
                { label: "Other", value: "7,8%", color: "#ffb32f" }
              ]}
            />
            <Donut
              total={subscriptions}
              segments={[
                { label: "Desktop", value: "46,2%", color: "#34b34a" },
                { label: "Smartphone", value: "38,7%", color: "#ffa92f" },
                { label: "Tablet", value: "15,1%", color: "#057bc1" }
              ]}
            />
            <StackedBars />
            <ComparisonChart />
          </div>

          <div className="mt-3 grid gap-3 xl:grid-cols-[1fr_2fr]">
            <DetailPanel />
            <div className="space-y-3">
              <MonthTable />
              <TrendChart />
            </div>
          </div>

          <div className="mt-3 grid gap-3 lg:grid-cols-4">
            {[
              ["Users", stats?.totalUsers ?? 0, "Synced Clerk/Convex users"],
              ["Subscriptions", stats?.activeSubscriptions ?? 0, "Active billing records"],
              ["Revenue", `$${(stats?.totalRevenue ?? 0).toLocaleString()}`, "Estimated monthly recurring"],
              ["Issues", stats?.activeErrors ?? 0, "High-priority errors"]
            ].map(([label, value, body]) => (
              <div key={label} className="rounded border border-[#d9dfe4] bg-white p-5 shadow-sm">
                <div className="flex items-center justify-between">
                  <p className="text-xs font-bold uppercase tracking-[0.24em] text-[#789]">{label}</p>
                  <Bell className="h-4 w-4 text-[#789]" />
                </div>
                <p className="mt-3 text-3xl font-semibold text-[#263d50]">{value}</p>
                <p className="mt-1 text-sm text-[#8997a3]">{body}</p>
              </div>
            ))}
          </div>
        </main>
      </div>
    </div>
  );
}
