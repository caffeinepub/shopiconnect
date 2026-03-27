import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { format } from "date-fns";
import { ChevronLeft, ChevronRight, Search } from "lucide-react";
import { useState } from "react";
import { MessageStatus, ShopifyEvent } from "../backend";
import StatusChip from "../components/StatusChip";
import { useMessageLogs } from "../hooks/useQueries";

const SAMPLE_LOGS = Array.from({ length: 18 }, (_, i) => ({
  sentAt: BigInt(Date.now() - i * 180000),
  recipientName: [
    "Emma Wilson",
    "James Carter",
    "Sofia Martinez",
    "Noah Thompson",
    "Aria Johnson",
    "Liam Davis",
  ][i % 6],
  recipientPhone: `+1 555 ${String(1000 + i).padStart(4, "0")}`,
  orderId: `#${5821 - i}`,
  templateName: [
    "Order Confirmed",
    "Shipping Update",
    "Abandoned Cart",
    "Order Delivered",
    "Order Cancelled",
  ][i % 5],
  shopifyEvent: [
    ShopifyEvent.orderCreated,
    ShopifyEvent.orderFulfilled,
    ShopifyEvent.checkoutAbandoned,
    ShopifyEvent.orderCancelled,
  ][i % 4],
  status: [
    MessageStatus.delivered,
    MessageStatus.read,
    MessageStatus.sent,
    MessageStatus.failed,
  ][i % 4],
  errorMessage: undefined as string | undefined,
}));

const PAGE_SIZE = 8;

const eventLabel: Record<string, string> = {
  [ShopifyEvent.orderCreated]: "Order Created",
  [ShopifyEvent.orderFulfilled]: "Order Fulfilled",
  [ShopifyEvent.checkoutAbandoned]: "Checkout Abandoned",
  [ShopifyEvent.orderCancelled]: "Order Cancelled",
};

export default function MessageLogs() {
  const { data: logs, isLoading } = useMessageLogs();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [page, setPage] = useState(1);

  const displayLogs = logs && logs.length > 0 ? logs : SAMPLE_LOGS;

  const filtered = displayLogs.filter((l) => {
    const matchStatus = statusFilter === "all" || l.status === statusFilter;
    const q = search.toLowerCase();
    const matchSearch =
      !q ||
      l.recipientName.toLowerCase().includes(q) ||
      l.orderId.toLowerCase().includes(q) ||
      l.templateName.toLowerCase().includes(q);
    return matchStatus && matchSearch;
  });

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const paginated = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  return (
    <div data-ocid="logs.page" className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Message Logs</h1>
        <p className="text-muted-foreground text-sm mt-0.5">
          Complete history of all outbound WhatsApp messages
        </p>
      </div>

      <Card className="shadow-card border-border">
        <CardHeader className="pb-3">
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                data-ocid="logs.search_input"
                placeholder="Search recipient, order, template…"
                className="pl-9 h-9"
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
              />
            </div>
            <Select
              value={statusFilter}
              onValueChange={(v) => {
                setStatusFilter(v);
                setPage(1);
              }}
            >
              <SelectTrigger
                data-ocid="logs.status.select"
                className="h-9 w-full sm:w-36"
              >
                <SelectValue placeholder="All Statuses" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Statuses</SelectItem>
                <SelectItem value={MessageStatus.delivered}>
                  Delivered
                </SelectItem>
                <SelectItem value={MessageStatus.sent}>Sent</SelectItem>
                <SelectItem value={MessageStatus.read}>Read</SelectItem>
                <SelectItem value={MessageStatus.failed}>Failed</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          {isLoading ? (
            <div className="p-6 space-y-3" data-ocid="logs.loading_state">
              <Skeleton className="h-10 w-full" />
              <Skeleton className="h-10 w-full" />
              <Skeleton className="h-10 w-full" />
              <Skeleton className="h-10 w-full" />
              <Skeleton className="h-10 w-full" />
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border bg-muted/30">
                    <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wide">
                      Date / Time
                    </th>
                    <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wide">
                      Recipient
                    </th>
                    <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wide">
                      Order #
                    </th>
                    <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wide">
                      Template
                    </th>
                    <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wide">
                      Event
                    </th>
                    <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wide">
                      Status
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {paginated.length === 0 ? (
                    <tr>
                      <td
                        colSpan={6}
                        className="px-4 py-12 text-center text-muted-foreground"
                        data-ocid="logs.empty_state"
                      >
                        No messages found
                      </td>
                    </tr>
                  ) : (
                    paginated.map((log, idx) => (
                      <tr
                        key={`${log.orderId}-${log.sentAt}`}
                        data-ocid={`logs.item.${idx + 1}`}
                        className="border-b border-border last:border-0 hover:bg-muted/20"
                      >
                        <td className="px-4 py-3 text-muted-foreground text-xs whitespace-nowrap">
                          {format(
                            new Date(Number(log.sentAt)),
                            "MMM d, yyyy HH:mm",
                          )}
                        </td>
                        <td className="px-4 py-3">
                          <div className="font-medium text-foreground">
                            {log.recipientName}
                          </div>
                          <div className="text-xs text-muted-foreground">
                            {log.recipientPhone}
                          </div>
                        </td>
                        <td className="px-4 py-3 text-muted-foreground">
                          {log.orderId}
                        </td>
                        <td className="px-4 py-3 font-medium text-foreground">
                          {log.templateName}
                        </td>
                        <td className="px-4 py-3 text-xs text-muted-foreground">
                          {log.shopifyEvent
                            ? (eventLabel[log.shopifyEvent] ?? log.shopifyEvent)
                            : "—"}
                        </td>
                        <td className="px-4 py-3">
                          <StatusChip status={log.status as string} />
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          )}
          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-between px-4 py-3 border-t border-border">
              <span className="text-xs text-muted-foreground">
                Showing {(page - 1) * PAGE_SIZE + 1}–
                {Math.min(page * PAGE_SIZE, filtered.length)} of{" "}
                {filtered.length}
              </span>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="icon"
                  className="h-8 w-8"
                  data-ocid="logs.pagination_prev"
                  disabled={page === 1}
                  onClick={() => setPage((p) => p - 1)}
                >
                  <ChevronLeft className="w-4 h-4" />
                </Button>
                <Button
                  variant="outline"
                  size="icon"
                  className="h-8 w-8"
                  data-ocid="logs.pagination_next"
                  disabled={page === totalPages}
                  onClick={() => setPage((p) => p + 1)}
                >
                  <ChevronRight className="w-4 h-4" />
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
