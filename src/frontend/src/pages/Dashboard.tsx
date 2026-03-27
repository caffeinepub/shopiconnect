import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { format } from "date-fns";
import {
  AlertTriangle,
  Eye,
  MessageSquare,
  Plus,
  TrendingDown,
  TrendingUp,
} from "lucide-react";
import { useMemo } from "react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import StatusChip from "../components/StatusChip";
import {
  useAnalytics,
  useMessageLogs,
  useTemplates,
} from "../hooks/useQueries";

function generateTrendData(total: number) {
  const days = 30;
  const data: { date: string; delivered: number; failed: number }[] = [];
  for (let i = days; i >= 0; i--) {
    const date = new Date();
    date.setDate(date.getDate() - i);
    const daily = Math.round((total / days) * (0.6 + Math.random() * 0.8));
    data.push({
      date: format(date, "MMM d"),
      delivered: Math.round(daily * 0.85),
      failed: Math.round(daily * 0.05),
    });
  }
  return data;
}

function SparkLine({ data }: { data: number[] }) {
  const chartData = data.map((v, i) => ({ i, v }));
  return (
    <ResponsiveContainer width="100%" height={32}>
      <LineChart data={chartData}>
        <Line
          type="monotone"
          dataKey="v"
          stroke="oklch(0.52 0.11 183)"
          strokeWidth={1.5}
          dot={false}
        />
      </LineChart>
    </ResponsiveContainer>
  );
}

const SAMPLE_LOGS = [
  {
    id: "1",
    sentAt: BigInt(Date.now() - 120000),
    templateName: "Order Confirmed",
    orderId: "#5821",
    recipientName: "Emma Wilson",
    status: "delivered",
  },
  {
    id: "2",
    sentAt: BigInt(Date.now() - 360000),
    templateName: "Shipping Update",
    orderId: "#5820",
    recipientName: "James Carter",
    status: "read",
  },
  {
    id: "3",
    sentAt: BigInt(Date.now() - 600000),
    templateName: "Abandoned Cart",
    orderId: "#5819",
    recipientName: "Sofia Martinez",
    status: "sent",
  },
  {
    id: "4",
    sentAt: BigInt(Date.now() - 900000),
    templateName: "Order Delivered",
    orderId: "#5818",
    recipientName: "Noah Thompson",
    status: "failed",
  },
  {
    id: "5",
    sentAt: BigInt(Date.now() - 1200000),
    templateName: "Order Confirmed",
    orderId: "#5817",
    recipientName: "Aria Johnson",
    status: "delivered",
  },
];

const SAMPLE_TEMPLATES = [
  {
    name: "Order Confirmed",
    subtitle: "Trigger: order.created",
    usage: 12450,
    engagement: 82,
  },
  {
    name: "Shipping Update",
    subtitle: "Trigger: order.fulfilled",
    usage: 9820,
    engagement: 74,
  },
  {
    name: "Abandoned Cart",
    subtitle: "Trigger: checkout.abandoned",
    usage: 4210,
    engagement: 61,
  },
];

export default function Dashboard() {
  const { data: analytics, isLoading: analyticsLoading } = useAnalytics();
  const { data: logs } = useMessageLogs();
  const { data: templates } = useTemplates();

  const total = analytics ? Number(analytics.totalMessages) : 34102;
  const trendData = useMemo(() => generateTrendData(total), [total]);

  const sparkData = [45, 52, 38, 62, 71, 55, 68, 73, 61, 80];

  const kpis = [
    {
      label: "Total Messages",
      value: analytics
        ? Number(analytics.totalMessages).toLocaleString()
        : "34,102",
      delta: "+5.1%",
      positive: true,
      icon: MessageSquare,
    },
    {
      label: "Delivery Rate",
      value: analytics
        ? `${(analytics.deliveryRate * 100).toFixed(1)}%`
        : "87.4%",
      delta: "+2.3%",
      positive: true,
      icon: TrendingUp,
    },
    {
      label: "Read Rate",
      value: analytics ? `${(analytics.readRate * 100).toFixed(1)}%` : "61.2%",
      delta: "+0.8%",
      positive: true,
      icon: Eye,
    },
    {
      label: "Failed",
      value: analytics ? Number(analytics.failedCount).toLocaleString() : "428",
      delta: "-1.4%",
      positive: false,
      icon: AlertTriangle,
    },
  ];

  const displayLogs = (logs && logs.length > 0 ? logs : SAMPLE_LOGS).slice(
    0,
    5,
  );
  const displayTemplates =
    templates && templates.length > 0
      ? templates.slice(0, 3).map((t) => ({
          name: t.name,
          subtitle: t.category,
          usage: Number(t.usageCount),
          engagement: Math.round(Math.random() * 30 + 55),
        }))
      : SAMPLE_TEMPLATES;

  return (
    <div data-ocid="dashboard.page" className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Dashboard</h1>
          <p className="text-muted-foreground text-sm mt-0.5">
            ShopiConnect overview
          </p>
        </div>
        <Button
          data-ocid="dashboard.create_template.primary_button"
          className="gap-2 text-sm font-semibold"
          style={{ background: "oklch(0.52 0.11 183)" }}
        >
          <Plus className="w-4 h-4" />
          Create New Template
        </Button>
      </div>

      {/* KPI cards */}
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
        {kpis.map((kpi, i) => (
          <Card
            key={kpi.label}
            data-ocid={`dashboard.kpi.item.${i + 1}`}
            className="shadow-card border-border"
          >
            <CardContent className="p-5">
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                  {kpi.label}
                </span>
                <div
                  className="w-8 h-8 rounded-lg flex items-center justify-center"
                  style={{ background: "oklch(0.92 0.020 183)" }}
                >
                  <kpi.icon
                    className="w-4 h-4"
                    style={{ color: "oklch(0.52 0.11 183)" }}
                  />
                </div>
              </div>
              {analyticsLoading ? (
                <Skeleton className="h-8 w-24 mb-2" />
              ) : (
                <div className="text-3xl font-bold text-foreground mb-1">
                  {kpi.value}
                </div>
              )}
              <div className="flex items-center gap-1.5 mb-2">
                <span
                  className="inline-flex items-center gap-0.5 text-xs font-semibold px-1.5 py-0.5 rounded-full"
                  style={{
                    background: kpi.positive
                      ? "oklch(0.95 0.05 152)"
                      : "oklch(0.93 0.04 27)",
                    color: kpi.positive
                      ? "oklch(0.50 0.14 152)"
                      : "oklch(0.52 0.18 27)",
                  }}
                >
                  {kpi.positive ? (
                    <TrendingUp className="w-3 h-3" />
                  ) : (
                    <TrendingDown className="w-3 h-3" />
                  )}
                  {kpi.delta}
                </span>
                <span className="text-xs text-muted-foreground">
                  vs last month
                </span>
              </div>
              <SparkLine data={sparkData.map((v) => v + i * 5)} />
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Analytics + Logs */}
      <div className="grid grid-cols-1 xl:grid-cols-5 gap-4">
        {/* Delivery chart */}
        <Card className="xl:col-span-3 shadow-card border-border">
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <CardTitle className="text-sm font-semibold text-foreground">
                Message Delivery Analytics
              </CardTitle>
              <span className="text-xs text-muted-foreground">
                Last 30 days
              </span>
            </div>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={220}>
              <AreaChart
                data={trendData}
                margin={{ top: 4, right: 4, left: -20, bottom: 0 }}
              >
                <defs>
                  <linearGradient
                    id="deliveredGrad"
                    x1="0"
                    y1="0"
                    x2="0"
                    y2="1"
                  >
                    <stop
                      offset="5%"
                      stopColor="oklch(0.52 0.11 183)"
                      stopOpacity={0.18}
                    />
                    <stop
                      offset="95%"
                      stopColor="oklch(0.52 0.11 183)"
                      stopOpacity={0}
                    />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="oklch(0.93 0 0)" />
                <XAxis
                  dataKey="date"
                  tick={{ fontSize: 11, fill: "oklch(0.55 0.028 220)" }}
                  tickLine={false}
                  interval={6}
                />
                <YAxis
                  tick={{ fontSize: 11, fill: "oklch(0.55 0.028 220)" }}
                  tickLine={false}
                  axisLine={false}
                />
                <Tooltip
                  contentStyle={{
                    background: "white",
                    border: "1px solid oklch(0.91 0.010 220)",
                    borderRadius: "8px",
                    fontSize: "12px",
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="delivered"
                  stroke="oklch(0.52 0.11 183)"
                  strokeWidth={2}
                  fill="url(#deliveredGrad)"
                  name="Delivered"
                />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Recent logs */}
        <Card className="xl:col-span-2 shadow-card border-border">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-semibold text-foreground">
              Recent Activity Logs
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <table className="w-full text-xs">
              <thead>
                <tr className="border-b border-border">
                  <th className="text-left px-4 py-2 text-muted-foreground font-medium">
                    Template
                  </th>
                  <th className="text-left px-4 py-2 text-muted-foreground font-medium">
                    Order
                  </th>
                  <th className="text-left px-4 py-2 text-muted-foreground font-medium">
                    Status
                  </th>
                </tr>
              </thead>
              <tbody>
                {displayLogs.map((log, idx) => (
                  <tr
                    key={`${log.orderId}-${idx}`}
                    data-ocid={`dashboard.logs.item.${idx + 1}`}
                    className="border-b border-border last:border-0 hover:bg-muted/30"
                  >
                    <td className="px-4 py-2.5">
                      <div className="font-medium text-foreground truncate max-w-[100px]">
                        {log.templateName}
                      </div>
                      <div className="text-muted-foreground">
                        {typeof log.recipientName === "string"
                          ? log.recipientName
                          : ""}
                      </div>
                    </td>
                    <td className="px-4 py-2.5 text-muted-foreground">
                      {log.orderId}
                    </td>
                    <td className="px-4 py-2.5">
                      <StatusChip status={log.status as string} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </CardContent>
        </Card>
      </div>

      {/* Most Used Templates */}
      <div>
        <h2 className="text-base font-semibold text-foreground mb-3">
          Most Used Templates
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {displayTemplates.map((t, i) => (
            <Card
              key={t.name}
              data-ocid={`dashboard.templates.item.${i + 1}`}
              className="shadow-card border-border"
            >
              <CardContent className="p-5">
                <div className="font-semibold text-foreground text-sm mb-0.5">
                  {t.name}
                </div>
                <div className="text-xs text-muted-foreground mb-3">
                  {t.subtitle}
                </div>
                <div className="grid grid-cols-2 gap-4 mb-3">
                  <div>
                    <div className="text-xs text-muted-foreground font-medium mb-0.5">
                      Usage
                    </div>
                    <div className="text-lg font-bold text-foreground">
                      {t.usage.toLocaleString()}
                    </div>
                  </div>
                  <div>
                    <div className="text-xs text-muted-foreground font-medium mb-0.5">
                      Engagement
                    </div>
                    <div className="text-lg font-bold text-foreground">
                      {t.engagement}%
                    </div>
                  </div>
                </div>
                <Progress
                  value={t.engagement}
                  className="h-1.5"
                  style={
                    {
                      "--progress-foreground": "oklch(0.52 0.11 183)",
                    } as React.CSSProperties
                  }
                />
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}
