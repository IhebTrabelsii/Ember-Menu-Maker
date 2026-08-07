'use client';

import { useEffect, useState, useMemo } from 'react';
import { createClient } from '@supabase/supabase-js';
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import Link from 'next/link';
import {
  QrCode,
  Eye,
  Calendar,
  TrendingUp,
  TrendingDown,
  Menu,
  Star,
  Layers,
  Award,
  Activity,
  Clock,
  ArrowUp,
  ArrowDown,
  Users,
  Coffee,
  Utensils,
  Sparkles,
  BarChart3,
  Zap,
} from 'lucide-react';

// -----------------------------------------------------------------------------
// SUPABASE
// -----------------------------------------------------------------------------

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

// -----------------------------------------------------------------------------
// TYPES
// -----------------------------------------------------------------------------

type ViewRecord = {
  id: string;
  menu_id: string;
  view_date: string;
  views: number;
  created_at?: string;
};

type MenuData = {
  id: string;
  shop_name: string | null;
  created_at: string;
};

type TimeRange = '7d' | '30d' | 'all';

type Insight = {
  type: 'positive' | 'negative' | 'neutral';
  icon: React.ReactNode;
  title: string;
  description: string;
  action?: string;
};

// -----------------------------------------------------------------------------
// MAIN COMPONENT
// -----------------------------------------------------------------------------

export default function AnalyticsPage() {
  const [loading, setLoading] = useState(true);
  const [viewsData, setViewsData] = useState<ViewRecord[]>([]);
  const [menus, setMenus] = useState<MenuData[]>([]);
  const [selectedMenuId, setSelectedMenuId] = useState<string | null>(null);
  const [timeRange, setTimeRange] = useState<TimeRange>('30d');

  // ---------------------------------------------------------------------------
  // FETCH USER'S MENUS
  // ---------------------------------------------------------------------------

  const fetchMenus = async () => {
    try {
      const { data: user } = await supabase.auth.getUser();
      if (!user?.user) return;

      const { data: menusData, error } = await supabase
        .from('menus')
        .select('id, shop_name, created_at')
        .eq('profile_id', user.user.id)
        .order('created_at', { ascending: false });

      if (error) throw error;

      setMenus(menusData || []);
      if (menusData && menusData.length > 0) {
        setSelectedMenuId(menusData[0].id);
      }
    } catch (error) {
      console.error('Error fetching menus:', error);
    }
  };

  // ---------------------------------------------------------------------------
  // FETCH VIEW DATA
  // ---------------------------------------------------------------------------

  const fetchViews = async (menuId: string) => {
    setLoading(true);

    try {
      const { data, error } = await supabase
        .from('menu_views')
        .select('*')
        .eq('menu_id', menuId)
        .order('view_date', { ascending: true });

      if (error) throw error;
      setViewsData(data || []);
    } catch (error) {
      console.error('Error fetching views:', error);
    } finally {
      setLoading(false);
    }
  };

  // ---------------------------------------------------------------------------
  // LOAD INITIAL DATA
  // ---------------------------------------------------------------------------

  useEffect(() => {
    fetchMenus();
  }, []);

  useEffect(() => {
    if (selectedMenuId) {
      fetchViews(selectedMenuId);
    }
  }, [selectedMenuId]);

  // ---------------------------------------------------------------------------
  // COMPUTED DATA
  // ---------------------------------------------------------------------------

  const analytics = useMemo(() => {
    const records = [...viewsData];

    // Filter by time range
    const now = new Date();
    let filtered = records;
    if (timeRange === '7d') {
      const cutoff = new Date(now);
      cutoff.setDate(cutoff.getDate() - 7);
      filtered = records.filter((r) => new Date(r.view_date) >= cutoff);
    } else if (timeRange === '30d') {
      const cutoff = new Date(now);
      cutoff.setDate(cutoff.getDate() - 30);
      filtered = records.filter((r) => new Date(r.view_date) >= cutoff);
    }

    // Total views
    const totalViews = filtered.reduce((sum, r) => sum + r.views, 0);

    // Average per day
    const days = filtered.length;
    const avgPerDay = days > 0 ? Math.round(totalViews / days) : 0;

    // Daily data for charts
    const dailyData = filtered.map((r) => ({
      date: new Date(r.view_date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
      fullDate: r.view_date,
      views: r.views,
    }));

    // Weekday breakdown
    const weekdayMap: Record<string, { total: number; count: number }> = {
      Sunday: { total: 0, count: 0 },
      Monday: { total: 0, count: 0 },
      Tuesday: { total: 0, count: 0 },
      Wednesday: { total: 0, count: 0 },
      Thursday: { total: 0, count: 0 },
      Friday: { total: 0, count: 0 },
      Saturday: { total: 0, count: 0 },
    };

    filtered.forEach((r) => {
      const date = new Date(r.view_date);
      const dayName = date.toLocaleDateString('en-US', { weekday: 'long' });
      weekdayMap[dayName].total += r.views;
      weekdayMap[dayName].count += 1;
    });

    const weekdayData = Object.entries(weekdayMap).map(([name, data]) => ({
      name,
      average: data.count > 0 ? Math.round(data.total / data.count) : 0,
      total: data.total,
    }));

    // Best & worst day
    const sorted = [...weekdayData].sort((a, b) => b.average - a.average);
    const bestDay = sorted[0]?.name || null;
    const worstDay = sorted[sorted.length - 1]?.name || null;

    // Trend: compare last 7 days to previous 7 days
    const sortedByDate = [...filtered].sort((a, b) => new Date(a.view_date).getTime() - new Date(b.view_date).getTime());
    const last7 = sortedByDate.slice(-7);
    const prev7 = sortedByDate.slice(-14, -7);

    const last7Total = last7.reduce((sum, r) => sum + r.views, 0);
    const prev7Total = prev7.reduce((sum, r) => sum + r.views, 0);

    const trendPercent = prev7Total > 0 ? ((last7Total - prev7Total) / prev7Total) * 100 : 0;
    const trendDirection = trendPercent > 5 ? 'up' : trendPercent < -5 ? 'down' : 'stable';

    // Most popular day
    const popularDay = weekdayData.reduce((a, b) => (a.total > b.total ? a : b));

    return {
      totalViews,
      avgPerDay,
      days,
      dailyData,
      weekdayData,
      bestDay,
      worstDay,
      trendPercent,
      trendDirection,
      last7Total,
      prev7Total,
      popularDay,
    };
  }, [viewsData, timeRange]);

  // ---------------------------------------------------------------------------
  // GENERATE INSIGHTS
  // ---------------------------------------------------------------------------

  const insights = useMemo((): Insight[] => {
    const insights: Insight[] = [];

    // If no data
    if (analytics.totalViews === 0) {
      insights.push({
        type: 'neutral',
        icon: <Coffee className="w-5 h-5" />,
        title: 'No views yet',
        description: 'Start sharing your menu with QR codes to track engagement.',
        action: 'Generate a QR code →',
      });
      return insights;
    }

    // Trend insight
    if (analytics.trendDirection === 'up') {
      insights.push({
        type: 'positive',
        icon: <TrendingUp className="w-5 h-5" />,
        title: `${Math.round(analytics.trendPercent)}% increase in views`,
        description: `Your menu is getting more attention than last week. ${analytics.last7Total} views in the last 7 days.`,
        action: 'Keep promoting your menu',
      });
    } else if (analytics.trendDirection === 'down') {
      insights.push({
        type: 'negative',
        icon: <TrendingDown className="w-5 h-5" />,
        title: `${Math.abs(Math.round(analytics.trendPercent))}% decrease in views`,
        description: `Views are down compared to last week. Consider refreshing your QR codes or running a promotion.`,
        action: 'Regenerate QR codes →',
      });
    }

    // Best day insight
    if (analytics.bestDay && analytics.bestDay !== analytics.worstDay) {
      insights.push({
        type: 'positive',
        icon: <Star className="w-5 h-5" />,
        title: `Your busiest day is ${analytics.bestDay}`,
        description: `Menus are viewed most on ${analytics.bestDay}s. Consider running specials to capture more revenue.`,
        action: 'Create a weekend special',
      });
    }

    // Slow day insight
    if (analytics.worstDay && analytics.worstDay !== analytics.bestDay) {
      insights.push({
        type: 'neutral',
        icon: <Clock className="w-5 h-5" />,
        title: `${analytics.worstDay}s are your slowest days`,
        description: `Views drop on ${analytics.worstDay}s. Try promoting takeaway or delivery orders.`,
        action: 'Promote takeaway →',
      });
    }

    // Average views insight
    if (analytics.totalViews > 0 && analytics.days > 0) {
      insights.push({
        type: 'neutral',
        icon: <Users className="w-5 h-5" />,
        title: `${analytics.avgPerDay} views per day on average`,
        description: `Your menu gets seen ${analytics.avgPerDay} times daily. The more you share, the more you grow.`,
        action: 'Share your menu →',
      });
    }

    // Milestone
    if (analytics.totalViews > 100) {
      insights.push({
        type: 'positive',
        icon: <Sparkles className="w-5 h-5" />,
        title: `🎉 Over 100 views!`,
        description: `Your menu has been viewed ${analytics.totalViews} times. That's ${analytics.totalViews > 500 ? 'impressive' : 'a great start'}!`,
        action: 'Celebrate with a special',
      });
    }

    // Show at most 5 insights
    return insights.slice(0, 5);
  }, [analytics]);

  // ---------------------------------------------------------------------------
  // RENDER
  // ---------------------------------------------------------------------------

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 mx-auto border-2 border-[#e5be63]/30 border-t-[#e5be63] rounded-full animate-spin" />
          <p className="mt-4 text-[var(--muted)] text-sm">Loading analytics...</p>
        </div>
      </div>
    );
  }

  const hasData = analytics.totalViews > 0;

  return (
    <div className="space-y-8">
      {/* HEADER */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">Restaurant Intelligence</h1>
          <p className="text-[var(--muted)] text-sm mt-1">
            Understand your customers & grow your business
          </p>
        </div>

        <div className="flex items-center gap-3">
          {/* Menu Selector */}
          {menus.length > 1 && (
            <select
              value={selectedMenuId || ''}
              onChange={(e) => setSelectedMenuId(e.target.value)}
              className="bg-[#1a1410] border border-[#e5be63]/20 rounded-lg px-4 py-2 text-white text-sm focus:outline-none focus:border-[#e5be63]/50 transition-colors"
            >
              {menus.map((menu) => (
                <option key={menu.id} value={menu.id}>
                  {menu.shop_name || 'Untitled Menu'}
                </option>
              ))}
            </select>
          )}

          {/* Time Range */}
          <div className="flex bg-[#1a1410] border border-[#e5be63]/10 rounded-lg overflow-hidden">
            {(['7d', '30d', 'all'] as TimeRange[]).map((range) => (
              <button
                key={range}
                onClick={() => setTimeRange(range)}
                className={`px-3 py-2 text-xs transition-colors ${
                  timeRange === range
                    ? 'bg-[#e5be63] text-[#1a1410] font-medium'
                    : 'text-[var(--muted)] hover:text-white'
                }`}
              >
                {range === '7d' ? '7 Days' : range === '30d' ? '30 Days' : 'All Time'}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* STATS CARDS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          label="Total Views"
          value={analytics.totalViews}
          subtitle={`${analytics.days} days tracked`}
          icon={<Eye className="w-5 h-5" />}
          color="gold"
        />
        <StatCard
          label="Daily Average"
          value={analytics.avgPerDay}
          subtitle={`${analytics.last7Total} views this week`}
          icon={<Users className="w-5 h-5" />}
          color="blue"
        />
        <StatCard
          label="Best Day"
          value={analytics.bestDay || 'No data'}
          subtitle={
            analytics.popularDay?.total
              ? `${analytics.popularDay.total} total views`
              : 'No data'
          }
          icon={<Star className="w-5 h-5" />}
          color="green"
        />
        <StatCard
          label="Trend"
          value={
            analytics.trendDirection === 'up'
              ? `↑ ${Math.round(analytics.trendPercent)}%`
              : analytics.trendDirection === 'down'
              ? `↓ ${Math.abs(Math.round(analytics.trendPercent))}%`
              : 'Stable'
          }
          subtitle={
            analytics.prev7Total > 0
              ? `${analytics.prev7Total} → ${analytics.last7Total} views`
              : 'No previous data'
          }
          icon={
            analytics.trendDirection === 'up' ? (
              <ArrowUp className="w-5 h-5" />
            ) : analytics.trendDirection === 'down' ? (
              <ArrowDown className="w-5 h-5" />
            ) : (
              <BarChart3 className="w-5 h-5" />
            )
          }
          color={analytics.trendDirection === 'up' ? 'green' : analytics.trendDirection === 'down' ? 'purple' : 'gold'}
        />
      </div>

      {/* INSIGHTS SECTION */}
      <div className="bg-[#1a1410] border border-[#e5be63]/10 rounded-2xl p-6">
        <div className="flex items-center gap-3 mb-6">
          <Sparkles className="w-5 h-5 text-[#e5be63]" />
          <h3 className="text-white font-medium">Key Insights for Your Restaurant</h3>
        </div>

        {insights.length > 0 ? (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {insights.map((insight, index) => (
              <div
                key={index}
                className={`p-4 rounded-xl border ${
                  insight.type === 'positive'
                    ? 'border-[#63e5a5]/20 bg-[#63e5a5]/5'
                    : insight.type === 'negative'
                    ? 'border-[#e56363]/20 bg-[#e56363]/5'
                    : 'border-[#e5be63]/20 bg-[#e5be63]/5'
                }`}
              >
                <div className="flex items-start gap-3">
                  <div
                    className={`mt-0.5 w-8 h-8 rounded-full flex items-center justify-center ${
                      insight.type === 'positive'
                        ? 'bg-[#63e5a5]/20 text-[#63e5a5]'
                        : insight.type === 'negative'
                        ? 'bg-[#e56363]/20 text-[#e56363]'
                        : 'bg-[#e5be63]/20 text-[#e5be63]'
                    }`}
                  >
                    {insight.icon}
                  </div>
                  <div className="flex-1">
                    <h4 className="text-white text-sm font-medium">{insight.title}</h4>
                    <p className="text-[var(--muted)] text-sm mt-1">{insight.description}</p>
                    {insight.action && (
                      <button className="text-[#e5be63] text-xs font-medium mt-2 hover:underline">
                        {insight.action}
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-[var(--muted)] text-center py-8">
            No insights yet. Start generating views to unlock business intelligence.
          </p>
        )}
      </div>

      {/* CHARTS */}
      {hasData ? (
        <>
          {/* Line Chart */}
          <div className="bg-[#1a1410] border border-[#e5be63]/10 rounded-2xl p-6">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-white font-medium">Views Over Time</h3>
              <span className="text-xs text-[var(--muted)]">
                {analytics.days} days tracked
              </span>
            </div>
            <div className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={analytics.dailyData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#2a1f1a" />
                  <XAxis
                    dataKey="date"
                    stroke="#7a6b60"
                    fontSize={12}
                    tickLine={false}
                    interval={Math.max(0, Math.floor(analytics.dailyData.length / 10))}
                  />
                  <YAxis
                    stroke="#7a6b60"
                    fontSize={12}
                    tickLine={false}
                    axisLine={false}
                    allowDecimals={false}
                  />
                  <Tooltip
                    contentStyle={{
                      background: '#1a1410',
                      border: '1px solid rgba(229,190,99,0.2)',
                      borderRadius: '8px',
                      color: '#f5eee6',
                    }}
                    labelStyle={{ color: '#7a6b60' }}
                    formatter={(value: unknown) => {
                      const num = typeof value === 'number' ? value : 0;
                      return [`${num} views`, 'Views'];
                    }}
                  />
                  <Line
                    type="monotone"
                    dataKey="views"
                    stroke="#e5be63"
                    strokeWidth={2}
                    dot={{ fill: '#e5be63', r: 3 }}
                    activeDot={{ r: 6 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Weekday Breakdown */}
            <div className="bg-[#1a1410] border border-[#e5be63]/10 rounded-2xl p-6">
              <h3 className="text-white font-medium mb-6">Views by Day of Week</h3>
              <div className="h-[250px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={analytics.weekdayData}
                    margin={{ top: 10, right: 10, left: 0, bottom: 0 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke="#2a1f1a" />
                    <XAxis
                      dataKey="name"
                      stroke="#7a6b60"
                      fontSize={12}
                      tickLine={false}
                    />
                    <YAxis
                      stroke="#7a6b60"
                      fontSize={12}
                      tickLine={false}
                      axisLine={false}
                      allowDecimals={false}
                    />
                    <Tooltip
                      contentStyle={{
                        background: '#1a1410',
                        border: '1px solid rgba(229,190,99,0.2)',
                        borderRadius: '8px',
                        color: '#f5eee6',
                      }}
                      formatter={(value: unknown) => {
                        const num = typeof value === 'number' ? value : 0;
                        return [`${num} avg views`, 'Average'];
                      }}
                    />
                    <Bar dataKey="average" fill="#e5be63" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
              <p className="text-[var(--muted)] text-xs text-center mt-4">
                Average daily views by day of week
              </p>
            </div>

            {/* Quick Stats & Recommendations */}
            <div className="bg-[#1a1410] border border-[#e5be63]/10 rounded-2xl p-6">
              <h3 className="text-white font-medium mb-6">Recommendations</h3>
              <div className="space-y-4">
                <Recommendation
                  icon={<Utensils className="w-4 h-4" />}
                  title="Best Day to Run Promotions"
                  description={
                    analytics.bestDay
                      ? `Your menu gets the most views on ${analytics.bestDay}s. Run a special to convert viewers into customers.`
                      : 'Start tracking views to get recommendations.'
                  }
                  type="positive"
                />
                <Recommendation
                  icon={<Coffee className="w-4 h-4" />}
                  title="Slow Day Opportunity"
                  description={
                    analytics.worstDay && analytics.worstDay !== analytics.bestDay
                      ? `${analytics.worstDay}s have fewer views. Try promoting takeaway, delivery, or a mid-week special.`
                      : 'No slow days identified yet.'
                  }
                  type="neutral"
                />
                <Recommendation
                  icon={<Zap className="w-4 h-4" />}
                  title="Share More, Grow More"
                  description={
                    analytics.totalViews > 0
                      ? `You've had ${analytics.totalViews} views. Each QR code scan is a potential customer. Keep sharing!`
                      : 'Generate QR codes and place them on tables, receipts, and storefronts.'
                  }
                  type="positive"
                />
              </div>

              {/* Call to Action */}
              <div className="mt-6 pt-6 border-t border-[#e5be63]/10">
                <Link
                  href="/dashboard/qr-code"
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 bg-[#e5be63] hover:bg-[#d4a94a] text-[#1a1410] rounded-lg font-medium transition-colors"
                >
                  <QrCode className="w-4 h-4" />
                  Generate More QR Codes
                </Link>
              </div>
            </div>
          </div>
        </>
      ) : (
        // Empty State
        <div className="bg-[#1a1410] border border-[#e5be63]/10 rounded-2xl p-16 text-center">
          <div className="w-20 h-20 mx-auto rounded-full bg-[#e5be63]/10 flex items-center justify-center">
            <QrCode className="w-10 h-10 text-[#e5be63]" />
          </div>
          <h3 className="text-white text-lg font-medium mt-6">Your Menu Needs Exposure</h3>
          <p className="text-[var(--muted)] mt-2 max-w-md mx-auto">
            Generate QR codes for your tables, receipts, and storefront. Every scan
            brings a customer directly to your menu.
          </p>
          <Link
            href="/dashboard/qr-code"
            className="inline-flex items-center gap-2 mt-6 px-6 py-3 bg-[#e5be63] hover:bg-[#d4a94a] text-[#1a1410] rounded-lg font-medium transition-colors"
          >
            <QrCode className="w-4 h-4" />
            Create Your First QR Code
          </Link>
        </div>
      )}

      {/* Footer */}
      <div className="text-center text-[var(--muted)] text-xs">
        <p>
          Analytics are updated daily. Data helps you make better business decisions.
        </p>
      </div>
    </div>
  );
}

// -----------------------------------------------------------------------------
// SUB-COMPONENTS
// -----------------------------------------------------------------------------

function StatCard({
  label,
  value,
  subtitle,
  icon,
  color,
}: {
  label: string;
  value: string | number;
  subtitle?: string;
  icon: React.ReactNode;
  color: 'gold' | 'blue' | 'green' | 'purple';
}) {
  const colorClasses = {
    gold: 'text-[#e5be63] bg-[#e5be63]/10 border-[#e5be63]/20',
    blue: 'text-[#63b3e5] bg-[#63b3e5]/10 border-[#63b3e5]/20',
    green: 'text-[#63e5a5] bg-[#63e5a5]/10 border-[#63e5a5]/20',
    purple: 'text-[#b363e5] bg-[#b363e5]/10 border-[#b363e5]/20',
  };

  return (
    <div className="bg-[#1a1410] border border-[#e5be63]/10 rounded-2xl p-5 transition-all hover:border-[#e5be63]/30">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-[var(--muted)] text-xs uppercase tracking-wider">{label}</p>
          <p className="text-2xl font-bold text-white mt-1">
            {typeof value === 'number' ? value.toLocaleString() : value}
          </p>
          {subtitle && (
            <p className="text-[var(--muted)] text-xs mt-1">{subtitle}</p>
          )}
        </div>
        <div
          className={`w-10 h-10 rounded-full flex items-center justify-center border ${colorClasses[color]}`}
        >
          {icon}
        </div>
      </div>
    </div>
  );
}

function Recommendation({
  icon,
  title,
  description,
  type,
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
  type: 'positive' | 'neutral' | 'negative';
}) {
  const colors = {
    positive: 'border-[#63e5a5]/20 bg-[#63e5a5]/5',
    neutral: 'border-[#e5be63]/20 bg-[#e5be63]/5',
    negative: 'border-[#e56363]/20 bg-[#e56363]/5',
  };

  const textColors = {
    positive: 'text-[#63e5a5]',
    neutral: 'text-[#e5be63]',
    negative: 'text-[#e56363]',
  };

  return (
    <div className={`p-3 rounded-xl border ${colors[type]}`}>
      <div className="flex items-start gap-2.5">
        <div className={`mt-0.5 ${textColors[type]}`}>{icon}</div>
        <div>
          <h4 className="text-white text-xs font-medium">{title}</h4>
          <p className="text-[var(--muted)] text-xs mt-0.5">{description}</p>
        </div>
      </div>
    </div>
  );
}