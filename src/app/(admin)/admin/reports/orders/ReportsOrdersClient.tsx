'use client';

import { useState } from 'react';
import {
  Download,
  Search,
  Filter,
  FileSpreadsheet,
  Calendar,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

interface OrderPreviewRecord {
  id: string;
  order_type: 'fixed' | 'custom';
  status: 'draft' | 'placed' | 'processing' | 'dispatched' | 'delivered' | 'cancelled';
  created_at: string;
  profiles: {
    name: string;
    company_name: string | null;
  } | null;
  order_items: {
    boxes_required: number;
  }[];
}

interface ReportsOrdersClientProps {
  initialOrders: OrderPreviewRecord[];
}

export function ReportsOrdersClient({ initialOrders }: ReportsOrdersClientProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [typeFilter, setTypeFilter] = useState('all');

  // Filter orders logic for client-side preview
  const filteredOrders = initialOrders.filter((order) => {
    // Status Filter
    if (statusFilter !== 'all' && order.status !== statusFilter) {
      return false;
    }
    // Type Filter
    if (typeFilter !== 'all' && order.order_type !== typeFilter) {
      return false;
    }

    // Search query filter
    const query = searchQuery.toLowerCase().trim();
    if (!query) return true;

    const shortId = order.id.substring(0, 8).toLowerCase();
    const custName = order.profiles?.name.toLowerCase() || '';
    const company = order.profiles?.company_name?.toLowerCase() || '';

    return shortId.includes(query) || custName.includes(query) || company.includes(query);
  });

  const getStatusBadgeStyles = (status: OrderPreviewRecord['status']) => {
    switch (status) {
      case 'draft':
        return 'bg-amber-500/10 text-amber-400 border-amber-500/20';
      case 'placed':
        return 'bg-indigo-500/10 text-indigo-400 border-indigo-500/20';
      case 'processing':
        return 'bg-sky-500/10 text-sky-400 border-sky-500/20';
      case 'dispatched':
        return 'bg-blue-500/10 text-blue-400 border-blue-500/20';
      case 'delivered':
        return 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20';
      case 'cancelled':
        return 'bg-rose-500/10 text-rose-400 border-rose-500/20';
      default:
        return 'bg-slate-800 text-slate-400 border-slate-700';
    }
  };

  const handleExportCsv = () => {
    // In real B2B production, you can pass filters as query params to route handler if supported:
    // e.g. window.open(`/api/reports/orders?status=${statusFilter}&type=${typeFilter}`)
    // Since our stream is configured to dump the whole table, let's open the endpoint directly:
    window.open('/api/reports/orders', '_blank');
  };

  return (
    <div className="space-y-6">
      {/* Filtering grid bar */}
      <div className="bg-slate-900/40 border border-slate-800 p-5 rounded-2xl backdrop-blur-md flex flex-wrap gap-4 items-center justify-between">
        <div className="flex flex-wrap gap-4 items-center flex-1 max-w-3xl">
          {/* Search */}
          <div className="relative w-full sm:w-60">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
            <Input
              placeholder="Search ID, customer..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9 bg-slate-950/60 border-slate-800 text-slate-100 placeholder:text-slate-500 rounded-xl"
            />
          </div>

          {/* Status */}
          <div className="w-full sm:w-44">
            <Select value={statusFilter} onValueChange={(val) => setStatusFilter(val || 'all')}>
              <SelectTrigger className="bg-slate-950/60 border-slate-800 text-slate-100 rounded-xl">
                <SelectValue placeholder="All Status" />
              </SelectTrigger>
              <SelectContent className="bg-slate-950 border-slate-800 text-slate-100">
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="draft">Draft (Review Pending)</SelectItem>
                <SelectItem value="placed">Approved</SelectItem>
                <SelectItem value="processing">Processing</SelectItem>
                <SelectItem value="dispatched">Dispatched</SelectItem>
                <SelectItem value="delivered">Delivered</SelectItem>
                <SelectItem value="cancelled">Cancelled</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Order Type */}
          <div className="w-full sm:w-40">
            <Select value={typeFilter} onValueChange={(val) => setTypeFilter(val || 'all')}>
              <SelectTrigger className="bg-slate-950/60 border-slate-800 text-slate-100 rounded-xl">
                <SelectValue placeholder="All Types" />
              </SelectTrigger>
              <SelectContent className="bg-slate-950 border-slate-800 text-slate-100">
                <SelectItem value="all">All Types</SelectItem>
                <SelectItem value="fixed">Fixed Catalog</SelectItem>
                <SelectItem value="custom">Custom Spec</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Download CSV */}
        <Button
          onClick={handleExportCsv}
          className="bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl py-2.5 px-5 font-semibold shadow-md shadow-indigo-600/10 flex items-center gap-2 border border-indigo-500/20 w-full sm:w-auto"
        >
          <Download className="w-4 h-4" />
          <span>Export CSV Report</span>
        </Button>
      </div>

      {/* Preview Table */}
      <div className="bg-slate-900/40 border border-slate-800 rounded-2xl backdrop-blur-md overflow-hidden">
        <div className="p-4 border-b border-slate-800 flex items-center gap-2">
          <FileSpreadsheet className="w-4 h-4 text-indigo-400" />
          <span className="text-xs font-bold text-slate-350 uppercase tracking-wider">
            Reports Table Preview ({filteredOrders.length} rows)
          </span>
        </div>

        <div className="overflow-x-auto">
          <Table>
            <TableHeader className="bg-slate-950/40 border-b border-slate-800">
              <TableRow className="border-slate-800 hover:bg-slate-950/10">
                <TableHead className="text-slate-400 font-semibold px-6 py-4">Order ID</TableHead>
                <TableHead className="text-slate-400 font-semibold px-6 py-4">Date</TableHead>
                <TableHead className="text-slate-400 font-semibold px-6 py-4">Type</TableHead>
                <TableHead className="text-slate-400 font-semibold px-6 py-4">Customer Entity</TableHead>
                <TableHead className="text-slate-400 font-semibold px-6 py-4">Boxes</TableHead>
                <TableHead className="text-slate-400 font-semibold px-6 py-4">Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredOrders.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} className="text-center py-8 text-slate-500 text-sm">
                    No orders match selected query criteria.
                  </TableCell>
                </TableRow>
              ) : (
                filteredOrders.map((order) => {
                  const dateStr = new Date(order.created_at).toLocaleDateString('en-IN', {
                    day: 'numeric',
                    month: 'short',
                    year: 'numeric',
                  });
                  const totalBoxes = order.order_items.reduce((acc, item) => acc + item.boxes_required, 0);

                  return (
                    <TableRow key={order.id} className="border-slate-800 hover:bg-slate-900/10 transition-colors duration-150">
                      <TableCell className="px-6 py-4 font-mono text-xs font-bold text-slate-200">
                        #{order.id.substring(0, 8).toUpperCase()}
                      </TableCell>
                      <TableCell className="px-6 py-4 text-slate-400 text-xs">
                        <div className="flex items-center gap-1.5">
                          <Calendar className="w-3.5 h-3.5 text-slate-500" />
                          <span>{dateStr}</span>
                        </div>
                      </TableCell>
                      <TableCell className="px-6 py-4 text-slate-350 text-xs capitalize">
                        {order.order_type}
                      </TableCell>
                      <TableCell className="px-6 py-4 text-slate-300">
                        <div>{order.profiles?.company_name || '—'}</div>
                        <div className="text-[10px] text-slate-500 mt-0.5">Contact: {order.profiles?.name}</div>
                      </TableCell>
                      <TableCell className="px-6 py-4 font-semibold text-slate-200 text-xs">
                        {totalBoxes} box(es)
                      </TableCell>
                      <TableCell className="px-6 py-4">
                        <span
                          className={cn(
                            'inline-flex items-center px-2.5 py-0.5 rounded-full text-[9px] uppercase font-bold tracking-wider border',
                            getStatusBadgeStyles(order.status)
                          )}
                        >
                          {order.status}
                        </span>
                      </TableCell>
                    </TableRow>
                  );
                })
              )}
            </TableBody>
          </Table>
        </div>
      </div>
    </div>
  );
}
