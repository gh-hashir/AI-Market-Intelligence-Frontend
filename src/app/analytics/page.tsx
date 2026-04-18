'use client';

import { useState, useEffect } from 'react';
import { dashboardService } from '@/services/api';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card';
import { 
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend, 
  PieChart, Pie, Cell, AreaChart, Area
} from 'recharts';
import { Loader2, TrendingUp, TrendingDown, AlertCircle } from 'lucide-react';
import { formatPercentage, formatNumber, cn } from '@/utils/format';

const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#8b5cf6', '#ec4899', '#6366f1'];

export default function AnalyticsPage() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        setLoading(true);
        const response = await dashboardService.getSummary();
        // Backend returns { status, data: { ... } } — unwrap
        setData(response?.data ?? response);
      } catch (err) {
        setError(err instanceof Error ? err : new Error('Failed to fetch analytics'));
        setData(null);
      } finally {
        setLoading(false);
      }
    };

    fetchAnalytics();
  }, []);

  if (loading && !data) {
    return (
      <div className="flex h-64 items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-blue-500" />
      </div>
    );
  }

  const isPositiveGrowth = (data?.growth_pct ?? 0) >= 0;
  // Backend doesn't return category_distribution directly — derive from most_active_category
  const categoryDist = data?.category_distribution || [];

  return (
    <div className="space-y-6 fade-in">
      {error && (
        <div className="p-4 bg-yellow-50 text-yellow-800 rounded-lg flex items-center">
          <AlertCircle className="h-5 w-5 mr-2" />
          <span>API error. Showing mockup data for demonstration.</span>
        </div>
      )}

      {/* Growth Summary Card */}
      <Card className="bg-gradient-to-r from-blue-600 to-indigo-700 text-white border-none shadow-lg">
        <CardContent className="p-8">
          <div className="flex flex-col md:flex-row items-center justify-between">
            <div className="mb-6 md:mb-0">
              <h2 className="text-xl font-medium text-blue-100 mb-2">Overall Growth</h2>
              <div className="flex items-end gap-4">
                <span className="text-5xl font-bold tracking-tight">
                  {data?.growth_pct != null ? formatPercentage(data.growth_pct) : '0%'}
                </span>
                <span className={cn(
                  "flex items-center text-sm font-medium px-2.5 py-1 rounded-full",
                  isPositiveGrowth ? "bg-green-500/20 text-green-100" : "bg-red-500/20 text-red-100"
                )}>
                  {isPositiveGrowth ? <TrendingUp className="h-4 w-4 mr-1" /> : <TrendingDown className="h-4 w-4 mr-1" />}
                  {isPositiveGrowth ? "Up" : "Down"} from previous period
                </span>
              </div>
            </div>
            
            <div className="w-full md:w-1/3 h-24">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={data?.articles_per_day || []}>
                  <defs>
                    <linearGradient id="colorCount" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#fff" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="#fff" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <Area type="monotone" dataKey="count" stroke="#fff" fillOpacity={1} fill="url(#colorCount)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Article Publication Volume (Time Series)</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-80 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={data?.articles_per_day || []} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e5e7eb" />
                  <XAxis dataKey="date" axisLine={false} tickLine={false} tick={{ fill: '#6b7280', fontSize: 12 }} dy={10} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fill: '#6b7280', fontSize: 12 }} dx={-10} />
                  <Tooltip 
                    contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                  />
                  <Legend verticalAlign="top" height={36} />
                  <Line type="monotone" dataKey="count" name="Articles" stroke="#3b82f6" strokeWidth={3} dot={{ r: 4 }} activeDot={{ r: 6 }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Category Distribution</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-80 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={categoryDist}
                    cx="50%"
                    cy="50%"
                    innerRadius={70}
                    outerRadius={100}
                    paddingAngle={2}
                    dataKey="value"
                    labelLine={false}
                    label={({ name, percent }) => `${name} (${((percent || 0) * 100).toFixed(0)}%)`}
                  >
                    {categoryDist.map((entry: any, index: number) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip 
                    formatter={(value: any) => formatNumber(Number(value))}
                    contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
