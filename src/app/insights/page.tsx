'use client';

import { useState, useEffect } from 'react';
import { dashboardService } from '@/services/api';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend, LineChart, Line, XAxis, YAxis, CartesianGrid } from 'recharts';
import { Loader2, ThumbsUp, ThumbsDown, AlertCircle } from 'lucide-react';
import { StatCard } from '@/components/ui/StatCard';

const COLORS = ['#10b981', '#9ca3af', '#ef4444'];

export default function InsightsPage() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    const fetchInsights = async () => {
      try {
        setLoading(true);
        const response = await dashboardService.getInsights();
        // Backend returns { status, data: { ... } } — unwrap
        setData(response?.data ?? response);
      } catch (err) {
        setError(err instanceof Error ? err : new Error('Failed to fetch insights'));
        setData(null);
      } finally {
        setLoading(false);
      }
    };

    fetchInsights();
  }, []);

  if (loading && !data) {
    return (
      <div className="flex h-64 items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-blue-500" />
      </div>
    );
  }

  const pieData = data?.sentiment_distribution ? [
    { name: 'Positive', value: data.sentiment_distribution.positive },
    { name: 'Neutral', value: data.sentiment_distribution.neutral },
    { name: 'Negative', value: data.sentiment_distribution.negative },
  ] : [];

  return (
    <div className="space-y-6 fade-in">
      {error && (
        <div className="p-4 bg-yellow-50 text-yellow-800 rounded-lg flex items-center">
          <AlertCircle className="h-5 w-5 mr-2" />
          <span>API error. Showing mockup data for demonstration.</span>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <StatCard
          title="Most Positive Keyword"
          value={data?.most_positive_keyword || 'N/A'}
          icon={ThumbsUp}
          className="border-green-100 dark:border-green-900/50"
        />
        <StatCard
          title="Most Negative Keyword"
          value={data?.most_negative_keyword || 'N/A'}
          icon={ThumbsDown}
          className="border-red-100 dark:border-red-900/50"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Sentiment Distribution</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-80 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={pieData}
                    cx="50%"
                    cy="50%"
                    innerRadius={80}
                    outerRadius={110}
                    paddingAngle={5}
                    dataKey="value"
                    label={({ name, percent }) => `${name} ${((percent || 0) * 100).toFixed(0)}%`}
                  >
                    {pieData.map((entry: any, index: number) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip 
                    contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                  />
                  <Legend verticalAlign="bottom" height={36} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Sentiment Trend (Over Time)</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-80 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={data?.sentiment_trend || []} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e5e7eb" />
                  <XAxis dataKey="date" axisLine={false} tickLine={false} tick={{ fill: '#6b7280', fontSize: 12 }} dy={10} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fill: '#6b7280', fontSize: 12 }} dx={-10} />
                  <Tooltip 
                    contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                  />
                  <Legend verticalAlign="top" height={36} />
                  <Line type="monotone" dataKey="positive" name="Positive %" stroke="#10b981" strokeWidth={3} dot={{ r: 4 }} activeDot={{ r: 6 }} />
                  <Line type="monotone" dataKey="neutral" name="Neutral %" stroke="#9ca3af" strokeWidth={3} dot={{ r: 4 }} />
                  <Line type="monotone" dataKey="negative" name="Negative %" stroke="#ef4444" strokeWidth={3} dot={{ r: 4 }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
