'use client';

import { useState } from 'react';
import { useDashboardData } from '@/hooks/useDashboardData';
import { StatCard } from '@/components/ui/StatCard';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card';
import { formatNumber, formatPercentage } from '@/utils/format';
import {
  FileText, Clock, TrendingUp, TrendingDown, BarChart2,
  AlertCircle, ThumbsUp, ThumbsDown, Calendar,
} from 'lucide-react';
import {
  ResponsiveContainer, LineChart, Line, XAxis, YAxis,
  Tooltip, CartesianGrid, PieChart, Pie, Cell,
} from 'recharts';

// ── Time-range config ──────────────────────────────────────────────────────────
const RANGES = [
  { label: 'Last 24h',  days: 1  },
  { label: 'Last 7 days',  days: 7  },
  { label: 'Last 30 days', days: 30 },
] as const;

const PIE_COLORS = ['#10b981', '#9ca3af', '#ef4444'];

// ── Helpers ────────────────────────────────────────────────────────────────────
function getRangeLabel(days: number): string {
  const r = RANGES.find(r => r.days === days);
  return r ? r.label : `Last ${days} days`;
}

// ── Component ──────────────────────────────────────────────────────────────────
export default function DashboardPage() {
  const [days, setDays] = useState(7);
  const [customDate, setCustomDate] = useState('');
  const [showCustom, setShowCustom] = useState(false);

  const { summaryData, insightsData, loading, error } = useDashboardData(days);

  // Handle custom date selection
  const handleCustomDate = (dateStr: string) => {
    setCustomDate(dateStr);
    if (dateStr) {
      const selected = new Date(dateStr);
      const today = new Date();
      const diffDays = Math.max(1, Math.ceil((today.getTime() - selected.getTime()) / (1000 * 60 * 60 * 24)));
      setDays(diffDays);
    }
  };

  // Derived data
  const articlesPerDay: { date: string; count: number }[] = summaryData?.articles_per_day ?? [];
  const sentimentDist = summaryData?.sentiment_distribution ?? insightsData?.sentiment_distribution;
  const sentimentData = [
    { name: 'Positive', value: sentimentDist?.positive ?? 0 },
    { name: 'Neutral',  value: sentimentDist?.neutral  ?? 0 },
    { name: 'Negative', value: sentimentDist?.negative ?? 0 },
  ];
  const growthPct: number = summaryData?.growth_pct ?? 0;
  const isPositiveGrowth = growthPct >= 0;

  return (
    <div className="space-y-6 fade-in">

      {/* ── Time-range selector ──────────────────────────────────────────────── */}
      <div className="flex flex-wrap items-center gap-3 bg-white dark:bg-gray-950 p-4 rounded-xl border border-gray-200 dark:border-gray-800 shadow-sm">
        <span className="flex items-center text-sm font-medium text-gray-600 dark:text-gray-400 mr-1">
          <Calendar className="h-4 w-4 mr-1.5" /> Time Range:
        </span>

        {RANGES.map(({ label, days: d }) => (
          <button
            key={d}
            onClick={() => { setDays(d); setShowCustom(false); setCustomDate(''); }}
            className={`px-4 py-1.5 rounded-lg text-sm font-medium transition-all duration-200 border ${
              days === d && !showCustom
                ? 'bg-blue-600 text-white border-blue-600 shadow-sm shadow-blue-200 dark:shadow-blue-900/30'
                : 'bg-gray-50 dark:bg-gray-900 text-gray-600 dark:text-gray-400 border-gray-200 dark:border-gray-700 hover:border-blue-400 hover:text-blue-600'
            }`}
          >
            {label}
          </button>
        ))}

        {/* Custom date picker */}
        <button
          onClick={() => setShowCustom(v => !v)}
          className={`px-4 py-1.5 rounded-lg text-sm font-medium transition-all duration-200 border ${
            showCustom
              ? 'bg-indigo-600 text-white border-indigo-600'
              : 'bg-gray-50 dark:bg-gray-900 text-gray-600 dark:text-gray-400 border-gray-200 dark:border-gray-700 hover:border-indigo-400 hover:text-indigo-600'
          }`}
        >
          Custom Date
        </button>

        {showCustom && (
          <input
            type="date"
            value={customDate}
            max={new Date().toISOString().split('T')[0]}
            onChange={e => handleCustomDate(e.target.value)}
            className="px-3 py-1.5 rounded-lg text-sm border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:outline-none"
          />
        )}

        {/* Active label badge */}
        <span className="ml-auto text-xs font-semibold px-3 py-1 rounded-full bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 border border-blue-100 dark:border-blue-800">
          Showing: {customDate ? `Since ${customDate}` : getRangeLabel(days)}
        </span>
      </div>

      {/* ── Error state ──────────────────────────────────────────────────────── */}
      {error && !loading && (
        <div className="p-4 bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 rounded-xl flex items-center">
          <AlertCircle className="h-5 w-5 mr-3 flex-shrink-0" />
          <p>Error loading dashboard data. Please make sure the backend is running.</p>
        </div>
      )}

      {/* ── KPI Cards ─────────────────────────────────────────────────────────── */}
      {loading && !summaryData ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 animate-pulse">
          {[1, 2, 3, 4].map(i => (
            <div key={i} className="h-32 bg-gray-200 dark:bg-gray-800 rounded-xl" />
          ))}
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {/* Total Articles */}
            <StatCard
              title={`Total Articles (${getRangeLabel(days)})`}
              value={formatNumber(summaryData?.total_articles ?? 0)}
              icon={FileText}
            />

            {/* Growth */}
            <StatCard
              title="Growth vs Prior Period"
              value={`${isPositiveGrowth ? '+' : ''}${growthPct}%`}
              icon={isPositiveGrowth ? TrendingUp : TrendingDown}
              trend={{ value: Math.abs(growthPct), isPositive: isPositiveGrowth }}
            />

            {/* Most Active Category */}
            <StatCard
              title="Most Active Category"
              value={summaryData?.most_active_category
                ? summaryData.most_active_category.charAt(0).toUpperCase() + summaryData.most_active_category.slice(1)
                : '—'}
              icon={BarChart2}
            />

            {/* Avg Daily */}
            <StatCard
              title="Avg Articles / Day"
              value={formatNumber(summaryData?.avg_daily_articles ?? 0)}
              icon={Clock}
            />
          </div>

          {/* ── Sentiment KPI row ─────────────────────────────────────────────── */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            <div className="flex items-center gap-4 bg-white dark:bg-gray-950 p-5 rounded-xl border border-green-100 dark:border-green-900/40 shadow-sm">
              <span className="p-3 rounded-full bg-green-50 dark:bg-green-900/30">
                <ThumbsUp className="h-5 w-5 text-green-600 dark:text-green-400" />
              </span>
              <div>
                <p className="text-xs font-medium text-gray-500 uppercase tracking-wider">Positive</p>
                <p className="text-2xl font-bold text-green-600 dark:text-green-400">
                  {sentimentDist?.positive ?? 0}%
                </p>
              </div>
            </div>
            <div className="flex items-center gap-4 bg-white dark:bg-gray-950 p-5 rounded-xl border border-gray-200 dark:border-gray-800 shadow-sm">
              <span className="p-3 rounded-full bg-gray-100 dark:bg-gray-800">
                <BarChart2 className="h-5 w-5 text-gray-500" />
              </span>
              <div>
                <p className="text-xs font-medium text-gray-500 uppercase tracking-wider">Neutral</p>
                <p className="text-2xl font-bold text-gray-600 dark:text-gray-300">
                  {sentimentDist?.neutral ?? 0}%
                </p>
              </div>
            </div>
            <div className="flex items-center gap-4 bg-white dark:bg-gray-950 p-5 rounded-xl border border-red-100 dark:border-red-900/40 shadow-sm">
              <span className="p-3 rounded-full bg-red-50 dark:bg-red-900/30">
                <ThumbsDown className="h-5 w-5 text-red-500 dark:text-red-400" />
              </span>
              <div>
                <p className="text-xs font-medium text-gray-500 uppercase tracking-wider">Negative</p>
                <p className="text-2xl font-bold text-red-500 dark:text-red-400">
                  {sentimentDist?.negative ?? 0}%
                </p>
              </div>
            </div>
          </div>

          {/* ── Charts ────────────────────────────────────────────────────────── */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Article Volume Line Chart */}
            <Card className="lg:col-span-2">
              <CardHeader>
                <CardTitle>Article Volume — {getRangeLabel(days)}</CardTitle>
              </CardHeader>
              <CardContent>
                {articlesPerDay.length === 0 ? (
                  <div className="h-72 flex items-center justify-center text-gray-400 text-sm">
                    No publication data for this period.
                  </div>
                ) : (
                  <div className="h-72 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={articlesPerDay} margin={{ top: 5, right: 20, bottom: 5, left: 0 }}>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e5e7eb" />
                        <XAxis dataKey="date" axisLine={false} tickLine={false} tick={{ fill: '#6b7280', fontSize: 11 }} dy={10} />
                        <YAxis axisLine={false} tickLine={false} tick={{ fill: '#6b7280', fontSize: 11 }} dx={-10} />
                        <Tooltip
                          contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                          formatter={(v: any) => [formatNumber(Number(v)), 'Articles']}
                        />
                        <Line type="monotone" dataKey="count" stroke="#3b82f6" strokeWidth={3} dot={{ r: 4, strokeWidth: 2 }} activeDot={{ r: 6 }} />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Sentiment Donut Chart */}
            <Card>
              <CardHeader>
                <CardTitle>Sentiment Overview</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-72 w-full flex flex-col items-center justify-center relative">
                  {sentimentDist ? (
                    <>
                      <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                          <Pie
                            data={sentimentData}
                            cx="50%"
                            cy="50%"
                            innerRadius={60}
                            outerRadius={80}
                            paddingAngle={5}
                            dataKey="value"
                          >
                            {sentimentData.map((_, index) => (
                              <Cell key={`cell-${index}`} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                            ))}
                          </Pie>
                          <Tooltip
                            contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                            formatter={(v: any) => [`${v}%`]}
                          />
                        </PieChart>
                      </ResponsiveContainer>
                      <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                        <span className="text-2xl font-bold text-gray-900 dark:text-white">
                          {sentimentData[0].value}%
                        </span>
                        <span className="text-xs text-gray-500">Positive</span>
                      </div>
                    </>
                  ) : (
                    <p className="text-gray-400 text-sm">No sentiment data for this period.</p>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        </>
      )}
    </div>
  );
}
