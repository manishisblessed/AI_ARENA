"use client";

import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

const CHART_COLORS = [
  "#8b5cf6",
  "#06b6d4",
  "#10b981",
  "#f59e0b",
  "#f43f5e",
  "#6366f1",
];

interface DailyActivity {
  date: string;
  comparisons: number;
  tokens: number;
  cost: number;
}

interface ProviderUsage {
  provider: string;
  count: number;
}

interface ModelUsage {
  provider: string;
  model: string;
  count: number;
}

interface AnalyticsChartsProps {
  dailyActivity: DailyActivity[];
  providerUsage: ProviderUsage[];
  modelUsage: ModelUsage[];
}

function ChartTooltip({
  active,
  payload,
  label,
}: {
  active?: boolean;
  payload?: Array<{ value: number; name: string }>;
  label?: string;
}) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-2 text-xs shadow-xl">
      <p className="text-zinc-400">{label}</p>
      {payload.map((p) => (
        <p key={p.name} className="text-zinc-100">
          {p.name}: {typeof p.value === "number" ? p.value.toLocaleString() : p.value}
        </p>
      ))}
    </div>
  );
}

export function AnalyticsCharts({
  dailyActivity,
  providerUsage,
  modelUsage,
}: AnalyticsChartsProps) {
  const formatDate = (d: string) => {
    const date = new Date(d);
    return `${date.getMonth() + 1}/${date.getDate()}`;
  };

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <div className="rounded-2xl border border-zinc-800/80 bg-zinc-900/40 p-5 lg:col-span-2">
        <h3 className="mb-4 text-sm font-semibold text-zinc-200">
          Comparisons (30 days)
        </h3>
        <ResponsiveContainer width="100%" height={240}>
          <AreaChart data={dailyActivity}>
            <defs>
              <linearGradient id="colorComp" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.4} />
                <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#27272a" />
            <XAxis
              dataKey="date"
              tickFormatter={formatDate}
              stroke="#71717a"
              fontSize={11}
            />
            <YAxis stroke="#71717a" fontSize={11} />
            <Tooltip content={<ChartTooltip />} />
            <Area
              type="monotone"
              dataKey="comparisons"
              name="Comparisons"
              stroke="#8b5cf6"
              fill="url(#colorComp)"
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      <div className="rounded-2xl border border-zinc-800/80 bg-zinc-900/40 p-5">
        <h3 className="mb-4 text-sm font-semibold text-zinc-200">
          Token usage
        </h3>
        <ResponsiveContainer width="100%" height={220}>
          <AreaChart data={dailyActivity}>
            <CartesianGrid strokeDasharray="3 3" stroke="#27272a" />
            <XAxis
              dataKey="date"
              tickFormatter={formatDate}
              stroke="#71717a"
              fontSize={11}
            />
            <YAxis stroke="#71717a" fontSize={11} />
            <Tooltip content={<ChartTooltip />} />
            <Area
              type="monotone"
              dataKey="tokens"
              name="Tokens"
              stroke="#06b6d4"
              fill="#06b6d4"
              fillOpacity={0.2}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      <div className="rounded-2xl border border-zinc-800/80 bg-zinc-900/40 p-5">
        <h3 className="mb-4 text-sm font-semibold text-zinc-200">
          Estimated cost ($)
        </h3>
        <ResponsiveContainer width="100%" height={220}>
          <BarChart data={dailyActivity}>
            <CartesianGrid strokeDasharray="3 3" stroke="#27272a" />
            <XAxis
              dataKey="date"
              tickFormatter={formatDate}
              stroke="#71717a"
              fontSize={11}
            />
            <YAxis stroke="#71717a" fontSize={11} />
            <Tooltip content={<ChartTooltip />} />
            <Bar dataKey="cost" name="Cost" fill="#10b981" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="rounded-2xl border border-zinc-800/80 bg-zinc-900/40 p-5">
        <h3 className="mb-4 text-sm font-semibold text-zinc-200">
          By provider
        </h3>
        <ResponsiveContainer width="100%" height={220}>
          <PieChart>
            <Pie
              data={providerUsage}
              dataKey="count"
              nameKey="provider"
              cx="50%"
              cy="50%"
              innerRadius={50}
              outerRadius={80}
              paddingAngle={2}
            >
              {providerUsage.map((_, i) => (
                <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />
              ))}
            </Pie>
            <Tooltip content={<ChartTooltip />} />
          </PieChart>
        </ResponsiveContainer>
        <div className="mt-2 flex flex-wrap gap-2">
          {providerUsage.map((p, i) => (
            <span
              key={p.provider}
              className="text-xs text-zinc-500"
              style={{ color: CHART_COLORS[i % CHART_COLORS.length] }}
            >
              {p.provider}: {p.count}
            </span>
          ))}
        </div>
      </div>

      <div className="rounded-2xl border border-zinc-800/80 bg-zinc-900/40 p-5">
        <h3 className="mb-4 text-sm font-semibold text-zinc-200">
          Top models
        </h3>
        <ResponsiveContainer width="100%" height={220}>
          <BarChart data={modelUsage} layout="vertical">
            <CartesianGrid strokeDasharray="3 3" stroke="#27272a" />
            <XAxis type="number" stroke="#71717a" fontSize={11} />
            <YAxis
              type="category"
              dataKey="model"
              width={100}
              stroke="#71717a"
              fontSize={10}
            />
            <Tooltip content={<ChartTooltip />} />
            <Bar dataKey="count" name="Uses" fill="#8b5cf6" radius={[0, 4, 4, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
