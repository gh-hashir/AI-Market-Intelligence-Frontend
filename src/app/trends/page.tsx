'use client';

import { useState, useEffect } from 'react';
import { dashboardService } from '@/services/api';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { Loader2, AlertCircle, Filter } from 'lucide-react';
import { cn } from '@/utils/format';

export default function TrendsPage() {
  const [days, setDays] = useState(7);
  const [limit, setLimit] = useState(10);
  const [data, setData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    const fetchTrends = async () => {
      try {
        setLoading(true);
        setError(null);
        const response = await dashboardService.getTrends(days);
        // Backend returns { status, data: { trends: [...] } }
        const trendsArray = response?.data?.trends ?? response?.trends ?? [];
        const mapped = trendsArray.map((t: any) => ({
          keyword: t.keyword,
          frequency: t.frequency,
          trend_score: Math.round((t.avg_trend_score ?? 0) * 100),
        }));
        setData(mapped.slice(0, limit));
      } catch (err) {
        setError(err instanceof Error ? err : new Error('Failed to fetch trends'));
        setData([]);
      } finally {
        setLoading(false);
      }
    };

    fetchTrends();
  }, [days, limit]);

  return (
    <div className="space-y-6 fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white dark:bg-gray-950 p-4 rounded-xl border border-gray-200 dark:border-gray-800 shadow-sm">
        <div className="flex items-center text-gray-700 dark:text-gray-300 font-medium">
          <Filter className="h-4 w-4 mr-2" />
          Filters
        </div>
        <div className="flex flex-wrap items-center gap-4">
          <div className="flex items-center gap-2">
            <label className="text-sm text-gray-500">Timeframe:</label>
            <select 
              value={days} 
              onChange={(e) => setDays(Number(e.target.value))}
              className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block p-2 dark:bg-gray-800 dark:border-gray-700 dark:text-white"
            >
              <option value={1}>Last 24h</option>
              <option value={7}>Last 7 days</option>
              <option value={30}>Last 30 days</option>
            </select>
          </div>
          <div className="flex items-center gap-2">
            <label className="text-sm text-gray-500">Show:</label>
            <select 
              value={limit} 
              onChange={(e) => setLimit(Number(e.target.value))}
              className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block p-2 dark:bg-gray-800 dark:border-gray-700 dark:text-white"
            >
              <option value={5}>Top 5</option>
              <option value={10}>Top 10</option>
              <option value={20}>Top 20</option>
            </select>
          </div>
        </div>
      </div>

      {error && (
        <div className="p-4 bg-yellow-50 text-yellow-800 rounded-lg flex items-center">
          <AlertCircle className="h-5 w-5 mr-2" />
          <span>API error. Showing mockup data for demonstration.</span>
        </div>
      )}

      <Card>
        <CardHeader>
          <CardTitle>Top Trending Keywords</CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="h-80 flex items-center justify-center">
              <Loader2 className="h-8 w-8 animate-spin text-blue-500" />
            </div>
          ) : data.length === 0 ? (
            <div className="h-80 flex items-center justify-center text-gray-500">
              No trends found for the selected timeframe.
            </div>
          ) : (
            <div className="h-80 w-full mt-4">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data} layout="vertical" margin={{ top: 5, right: 30, left: 40, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" horizontal={true} vertical={false} stroke="#e5e7eb" />
                  <XAxis type="number" axisLine={false} tickLine={false} />
                  <YAxis dataKey="keyword" type="category" axisLine={false} tickLine={false} width={100} tick={{ fill: '#6b7280', fontSize: 12 }} />
                  <Tooltip 
                    cursor={{ fill: 'transparent' }}
                    contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                  />
                  <Bar dataKey="frequency" radius={[0, 4, 4, 0]} barSize={24}>
                    {data.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.trend_score > 80 ? '#3b82f6' : entry.trend_score > 50 ? '#60a5fa' : '#93c5fd'} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Detailed Trend Data</CardTitle>
        </CardHeader>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left text-gray-500 dark:text-gray-400">
            <thead className="text-xs text-gray-700 uppercase bg-gray-50 dark:bg-gray-800 dark:text-gray-400 border-b border-gray-200 dark:border-gray-800">
              <tr>
                <th scope="col" className="px-6 py-4 rounded-tl-lg">Keyword</th>
                <th scope="col" className="px-6 py-4">Frequency</th>
                <th scope="col" className="px-6 py-4 rounded-tr-lg">Trend Score</th>
              </tr>
            </thead>
            <tbody>
              {data.map((item, index) => (
                <tr key={index} className="bg-white dark:bg-gray-950 border-b dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors">
                  <td className="px-6 py-4 font-medium text-gray-900 dark:text-white">{item.keyword}</td>
                  <td className="px-6 py-4">{item.frequency}</td>
                  <td className="px-6 py-4">
                    <div className="flex items-center">
                      <div className="w-full bg-gray-200 rounded-full h-2.5 dark:bg-gray-700 mr-2 max-w-[100px]">
                        <div 
                          className={cn("h-2.5 rounded-full", item.trend_score > 80 ? "bg-green-500" : item.trend_score > 50 ? "bg-blue-500" : "bg-gray-500")} 
                          style={{ width: `${Math.min(100, item.trend_score)}%` }}
                        ></div>
                      </div>
                      <span>{item.trend_score}</span>
                    </div>
                  </td>
                </tr>
              ))}
              {data.length === 0 && !loading && (
                <tr>
                  <td colSpan={3} className="px-6 py-8 text-center text-gray-500">No data available</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
