import { useState, useEffect, useCallback } from 'react';
import { dashboardService } from '@/services/api';

export function useDashboardData(days: number = 7) {
  const [summaryData, setSummaryData] = useState<any>(null);
  const [insightsData, setInsightsData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const [summary, insights] = await Promise.all([
        dashboardService.getSummary(days),
        dashboardService.getInsights(days),
      ]);
      // Backend returns { status: "success", data: { ... } } — unwrap the envelope
      setSummaryData(summary?.data ?? summary);
      setInsightsData(insights?.data ?? insights);
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Failed to fetch dashboard data'));
    } finally {
      setLoading(false);
    }
  }, [days]);

  useEffect(() => {
    fetchData();
    // Auto refresh every 60 seconds
    const intervalId = setInterval(fetchData, 60000);
    return () => clearInterval(intervalId);
  }, [fetchData]);

  return { summaryData, insightsData, loading, error, refetch: fetchData };
}
