'use client';

import { useState } from 'react';
import {
  Download,
  Search,
  FileSpreadsheet,
  Calendar,
} from '@/components/icons';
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
import { Pagination, usePagination } from '@/components/ui/pagination';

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
  const {
    currentPage,
    pageSize,
    paginatedItems: paginatedOrders,
    resetPage,
    setPage,
  } = usePagination(filteredOrders);

  const getStatusBadgeStyles = (status: OrderPreviewRecord['status']) => {
    switch (status) {
      case 'draft':
        return 'bg-slate-50 text-slate-700 border-slate-200';
      case 'placed':
        return 'bg-indigo-50 text-indigo-700 border-indigo-200';
      case 'processing':
        return 'bg-sky-50 text-sky-700 border-sky-200';
      case 'dispatched':
        return 'bg-blue-50 text-blue-700 border-blue-200';
      case 'delivered':
        return 'bg-emerald-50 text-emerald-700 border-emerald-200';
      case 'cancelled':
        return 'bg-rose-50 text-rose-700 border-rose-200';
      default:
        return 'bg-slate-50 text-slate-600 border-slate-200';
    }
  };

  const handleExportCsv = () => {
    window.open('/api/reports/orders', '_blank');
  };

  return (
    <div className="space-y-6">
      {/* Filtering grid bar */}
      <div className="flex flex-wrap gap-4 items-center justify-between">
        <div className="flex flex-wrap gap-4 items-center flex-1 max-w-3xl">
          {/* Search */}
          <div className="relative w-full sm:w-60">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <Input
              placeholder="Search ID, customer..."
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                resetPage();
              }}
              className="pl-9 bg-white border-slate-200 text-slate-900 placeholder:text-slate-400 rounded-xl transition-all h-11 shadow-[0_2px_8px_rgba(15,23,42,0.02)]"
            />
          </div>

          {/* Status */}
          <div className="w-full sm:w-auto">
            <Select value={statusFilter} onValueChange={(val) => {
              setStatusFilter(val || 'all');
              resetPage();
            }}>
              <SelectTrigger
                size="lg"
                className={cn(
                  "w-full sm:w-fit sm:min-w-44 rounded-xl transition-all px-4 shadow-[0_2px_8px_rgba(15,23,42,0.02)]",
                  statusFilter !== 'all'
                    ? "border-indigo-300 bg-indigo-50/50 font-bold text-indigo-700 focus-visible:ring-indigo-650/30"
                    : "bg-white border-slate-200 text-slate-900"
                )}
              >
                <SelectValue placeholder="All Status">
                  {statusFilter === 'all' && 'All Status'}
                  {statusFilter === 'draft' && 'Draft (Approval Pending)'}
                  {statusFilter === 'placed' && 'Approved'}
                  {statusFilter === 'processing' && 'Processing'}
                  {statusFilter === 'dispatched' && 'Dispatched'}
                  {statusFilter === 'delivered' && 'Delivered'}
                  {statusFilter === 'cancelled' && 'Cancelled'}
                </SelectValue>
              </SelectTrigger>
              <SelectContent className="bg-white border-slate-200 text-slate-900">
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="draft">Draft (Approval Pending)</SelectItem>
                <SelectItem value="placed">Approved</SelectItem>
                <SelectItem value="processing">Processing</SelectItem>
                <SelectItem value="dispatched">Dispatched</SelectItem>
                <SelectItem value="delivered">Delivered</SelectItem>
                <SelectItem value="cancelled">Cancelled</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Order Type */}
          <div className="w-full sm:w-auto">
            <Select value={typeFilter} onValueChange={(val) => {
              setTypeFilter(val || 'all');
              resetPage();
            }}>
              <SelectTrigger
                size="lg"
                className={cn(
                  "w-full sm:w-fit sm:min-w-40 rounded-xl transition-all px-4 shadow-[0_2px_8px_rgba(15,23,42,0.02)]",
                  typeFilter !== 'all'
                    ? "border-indigo-300 bg-indigo-50/50 font-bold text-indigo-700 focus-visible:ring-indigo-650/30"
                    : "bg-white border-slate-200 text-slate-900"
                )}
              >
                <SelectValue placeholder="All Types">
                  {typeFilter === 'all' && 'All Types'}
                  {typeFilter === 'fixed' && 'Fixed'}
                  {typeFilter === 'custom' && 'Custom'}
                </SelectValue>
              </SelectTrigger>
              <SelectContent className="bg-white border-slate-200 text-slate-900">
                <SelectItem value="all">All Types</SelectItem>
                <SelectItem value="fixed">Fixed</SelectItem>
                <SelectItem value="custom">Custom</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Download CSV */}
        <Button
          onClick={handleExportCsv}
          className="bg-slate-900 hover:bg-slate-800 text-white rounded-full py-2.5 px-6 font-semibold shadow-sm flex items-center justify-center gap-2 border border-slate-800 w-full sm:w-auto transition-colors duration-200 cursor-pointer"
        >
          <Download className="w-4 h-4" />
          <span>Export CSV Report</span>
        </Button>
      </div>

      {/* Preview Table */}
      <div className="soft-card overflow-hidden">
        <div className="p-4 border-b border-slate-100 bg-slate-50/30 flex items-center gap-2">
          <FileSpreadsheet className="w-4 h-4 text-indigo-600" />
          <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
            Reports Table Preview ({filteredOrders.length} rows)
          </span>
        </div>

        <div className="overflow-x-auto">
          <Table>
            <TableHeader className="bg-slate-50/70 border-b border-slate-200/80">
              <TableRow className="border-slate-200 hover:bg-slate-50/10">
                <TableHead className="text-slate-650 font-bold px-6 py-4">Order ID</TableHead>
                <TableHead className="text-slate-650 font-bold px-6 py-4">Date</TableHead>
                <TableHead className="text-slate-650 font-bold px-6 py-4">Type</TableHead>
                <TableHead className="text-slate-650 font-bold px-6 py-4">Customer Entity</TableHead>
                <TableHead className="text-slate-650 font-bold px-6 py-4">Boxes</TableHead>
                <TableHead className="text-slate-650 font-bold px-6 py-4">Status</TableHead>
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
                paginatedOrders.map((order) => {
                  const dateStr = new Date(order.created_at).toLocaleDateString('en-IN', {
                    day: 'numeric',
                    month: 'short',
                    year: 'numeric',
                  });
                  const totalBoxes = order.order_items.reduce((acc, item) => acc + item.boxes_required, 0);

                  return (
                    <TableRow key={order.id} className="border-slate-100 hover:bg-slate-50/30 transition-colors duration-150">
                      <TableCell className="px-6 py-4 font-mono text-xs font-bold text-slate-900">
                        #{order.id.substring(0, 8).toUpperCase()}
                      </TableCell>
                      <TableCell className="px-6 py-4 text-slate-500 text-xs">
                        <div className="flex items-center gap-1.5">
                          <Calendar className="w-3.5 h-3.5 text-slate-400" />
                          <span>{dateStr}</span>
                        </div>
                      </TableCell>
                      <TableCell className="px-6 py-4 text-slate-600 text-xs font-medium capitalize">
                        {order.order_type}
                      </TableCell>
                      <TableCell className="px-6 py-4 text-slate-800">
                        <div className="font-semibold text-slate-950 text-sm">{order.profiles?.company_name || '—'}</div>
                        <div className="text-[10px] text-slate-500 mt-0.5 font-medium">Contact: {order.profiles?.name}</div>
                      </TableCell>
                      <TableCell className="px-6 py-4 font-semibold text-slate-900 text-xs">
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
        <Pagination
          totalItems={filteredOrders.length}
          currentPage={currentPage}
          pageSize={pageSize}
          onPageChange={setPage}
        />
      </div>
    </div>
  );
}
