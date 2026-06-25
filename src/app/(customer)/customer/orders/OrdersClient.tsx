'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  Search,
  ShoppingCart,
} from '@/components/icons';
import { cn } from '@/lib/utils';
import { Input } from '@/components/ui/input';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Pagination, usePagination } from '@/components/ui/pagination';

interface OrderItem {
  id: string;
  order_id: string;
  product_id: string | null;
  custom_paper_type: string | null;
  custom_paper_color: string | null;
  custom_label_size: string | null;
  custom_ups: string | null;
  custom_core_size: string | null;
  custom_winding_type: string | null;
  custom_labels_per_roll: number | null;
  custom_rolls_per_box: number | null;
  boxes_required: number;
  created_at: string;
  products?: {
    id: string;
    rolls_per_box: number;
    labels_per_roll: number;
    winding_type: 'in' | 'out';
    paper_types?: { name: string } | null;
    paper_colors?: { name: string } | null;
    label_sizes?: { width: number; height: number; unit: string } | null;
    core_sizes?: { value: number; unit: string } | null;
    ups_masters?: { value: number } | null;
  } | null;
}

interface OrderStatusHistory {
  id: string;
  order_id: string;
  status: 'draft' | 'placed' | 'processing' | 'dispatched' | 'delivered' | 'cancelled';
  changed_by: string | null;
  changed_at: string;
  note: string | null;
  profiles?: { name: string } | null;
}

interface OrderRecord {
  id: string;
  customer_id: string;
  order_type: 'fixed' | 'custom';
  status: 'draft' | 'placed' | 'processing' | 'dispatched' | 'delivered' | 'cancelled';
  notes: string | null;
  created_at: string;
  updated_at: string;
  order_items: OrderItem[];
  order_status_history: OrderStatusHistory[];
}

interface OrdersClientProps {
  initialOrders: OrderRecord[];
}

export function OrdersClient({ initialOrders }: OrdersClientProps) {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState<'all' | 'draft' | 'placed' | 'processing' | 'dispatched' | 'delivered' | 'cancelled'>('all');

  // Filter logic
  const filteredOrders = initialOrders.filter((order) => {
    // Tab filter
    if (activeTab !== 'all' && order.status !== activeTab) {
      return false;
    }

    // Search query filter (Order ID, notes, custom specification values)
    const query = searchQuery.toLowerCase();
    if (!query) return true;

    const shortId = order.id.substring(0, 8).toLowerCase();
    const notesStr = order.notes?.toLowerCase() || '';
    const isMatchingItems = order.order_items.some(item => {
      if (item.product_id) {
        const paper = item.products?.paper_types?.name.toLowerCase() || '';
        const color = item.products?.paper_colors?.name.toLowerCase() || '';
        const size = item.products?.label_sizes
          ? `${item.products.label_sizes.width}x${item.products.label_sizes.height}`.toLowerCase()
          : '';
        return paper.includes(query) || color.includes(query) || size.includes(query);
      } else {
        const paper = item.custom_paper_type?.toLowerCase() || '';
        const color = item.custom_paper_color?.toLowerCase() || '';
        const size = item.custom_label_size?.toLowerCase() || '';
        return paper.includes(query) || color.includes(query) || size.includes(query);
      }
    });

    return shortId.includes(query) || notesStr.includes(query) || isMatchingItems;
  });
  const {
    currentPage,
    pageSize,
    paginatedItems: paginatedOrders,
    resetPage,
    setPage,
  } = usePagination(filteredOrders);

  const getStatusBadgeStyles = (status: OrderRecord['status']) => {
    switch (status) {
      case 'draft':
        return 'bg-amber-50 text-amber-700 border-amber-200';
      case 'placed':
        return 'bg-indigo-50 text-indigo-755 border-indigo-200/80';
      case 'processing':
        return 'bg-sky-50 text-sky-750 border-sky-200/80';
      case 'dispatched':
        return 'bg-blue-50 text-blue-755 border-blue-200/80';
      case 'delivered':
        return 'bg-emerald-50 text-emerald-705 border-emerald-200';
      case 'cancelled':
        return 'bg-rose-50 text-rose-700 border-rose-200';
      default:
        return 'bg-slate-50 text-slate-500 border-slate-200';
    }
  };

  const getStatusLabel = (status: OrderRecord['status']) => {
    switch (status) {
      case 'draft':
        return 'Draft (Approval Pending)';
      case 'placed':
        return 'Approved';
      case 'processing':
        return 'Processing';
      case 'dispatched':
        return 'Dispatched';
      case 'delivered':
        return 'Delivered';
      case 'cancelled':
        return 'Cancelled';
      default:
        return status;
    }
  };

  const calculateOrderTotals = (order: OrderRecord) => {
    let totalBoxes = 0;
    let totalRolls = 0;

    order.order_items.forEach((item) => {
      totalBoxes += item.boxes_required;
      if (item.product_id && item.products) {
        totalRolls += item.boxes_required * item.products.rolls_per_box;
      } else if (item.custom_rolls_per_box) {
        totalRolls += item.boxes_required * item.custom_rolls_per_box;
      }
    });

    return { totalBoxes, totalRolls };
  };

  return (
    <div className="space-y-6">
      {/* Tabs */}
      <div className="flex border-b border-slate-200/80 space-x-6 overflow-x-auto">
        {([
          { key: 'all',        label: 'All Orders' },
          { key: 'draft',      label: 'Draft' },
          { key: 'placed',     label: 'Approved' },
          { key: 'processing', label: 'Processing' },
          { key: 'dispatched', label: 'Dispatched' },
          { key: 'delivered',  label: 'Delivered' },
          { key: 'cancelled',  label: 'Cancelled' },
        ] as const).map(({ key, label }) => {
          const count = initialOrders.filter((o) =>
            key === 'all' ? true : o.status === key
          ).length;

          return (
            <button
              key={key}
              type="button"
              role="tab"
              aria-selected={activeTab === key}
              onClick={() => {
                setActiveTab(key);
                resetPage();
              }}
              className={cn(
                'pb-4 text-sm font-semibold tracking-wide border-b-2 px-1 transition-all duration-200 whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/40',
                activeTab === key
                  ? 'border-indigo-600 text-indigo-650'
                  : 'border-transparent text-slate-400 hover:text-slate-650'
              )}
            >
              {label} ({count})
            </button>
          );
        })}
      </div>

      {/* Orders table container */}
      <div className="soft-card overflow-hidden">
        {/* Search bar */}
        <div className="border-b border-slate-100 px-6 py-4 flex flex-col sm:flex-row items-center justify-between gap-4 bg-slate-50/20">
          <div className="flex items-center gap-2 text-slate-600">
            <ShoppingCart className="w-5 h-5 text-indigo-550" />
            <span className="text-sm font-semibold text-slate-700">
              Total Orders: {initialOrders.length}
            </span>
          </div>

          <div className="relative w-full sm:w-72">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <Input
              type="text"
              placeholder="Search by Order ID, materials..."
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                resetPage();
              }}
              className="pl-10 h-11 bg-white border-slate-200 text-slate-800 placeholder:text-slate-400 rounded-xl focus-visible:ring-indigo-650/30"
            />
          </div>
        </div>

        {/* Orders table */}
        <div className="overflow-x-auto">
          <Table>
            <TableHeader className="bg-slate-50/70 border-b border-slate-200/80">
              <TableRow className="border-slate-200 hover:bg-slate-50/10">
                <TableHead className="text-slate-650 font-bold px-6 py-4">Order ID</TableHead>
                <TableHead className="text-slate-650 font-bold px-6 py-4">Type</TableHead>
                <TableHead className="text-slate-650 font-bold px-6 py-4">Items</TableHead>
                <TableHead className="text-slate-650 font-bold px-6 py-4">Boxes</TableHead>
                <TableHead className="text-slate-650 font-bold px-6 py-4">Total Rolls</TableHead>
                <TableHead className="text-slate-650 font-bold px-6 py-4">Date</TableHead>
                <TableHead className="text-slate-650 font-bold px-6 py-4">Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredOrders.length === 0 ? (
                <TableRow className="hover:bg-transparent">
                  <TableCell colSpan={7} className="text-center py-12 text-slate-400 text-sm">
                    No orders found matching the filter criteria.
                  </TableCell>
                </TableRow>
              ) : (
                paginatedOrders.map((order) => {
                  const { totalBoxes, totalRolls } = calculateOrderTotals(order);
                  const dateStr = new Date(order.created_at).toLocaleDateString('en-IN', {
                    day: 'numeric',
                    month: 'short',
                    year: 'numeric',
                  });
                  const itemSummaries = order.order_items.map((item) => {
                    if (item.product_id && item.products) {
                      return `${item.products.paper_types?.name || 'Material'} (${item.products.paper_colors?.name || 'Color'})`;
                    }
                    return `${item.custom_paper_type || 'Custom'} (${item.custom_paper_color || 'Color'})`;
                  });

                  return (
                    <TableRow
                      key={order.id}
                      onClick={() => router.push(`/customer/orders/${order.id}`)}
                      className="border-slate-100 hover:bg-slate-50/60 transition-colors duration-150 cursor-pointer"
                    >
                      <TableCell className="px-6 py-4">
                        <span className="font-mono text-sm font-bold text-slate-900">
                          #{order.id.substring(0, 8).toUpperCase()}
                        </span>
                      </TableCell>

                      <TableCell className="px-6 py-4">
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] uppercase font-bold tracking-wider border bg-blue-50/60 text-slate-800 border-blue-200">
                          {order.order_type}
                        </span>
                      </TableCell>

                      <TableCell className="px-6 py-4 text-slate-600 text-xs">
                        <div className="space-y-0.5">
                          {itemSummaries.slice(0, 2).map((title, i) => (
                            <p key={i} className="truncate max-w-[200px]">{title}</p>
                          ))}
                          {itemSummaries.length > 2 && (
                            <p className="text-slate-400">+{itemSummaries.length - 2} more</p>
                          )}
                        </div>
                      </TableCell>

                      <TableCell className="px-6 py-4 font-semibold text-slate-800">
                        {totalBoxes.toLocaleString()}
                      </TableCell>

                      <TableCell className="px-6 py-4 font-bold text-indigo-650">
                        {totalRolls.toLocaleString()}
                      </TableCell>

                      <TableCell className="px-6 py-4 text-slate-500 text-xs">
                        {dateStr}
                      </TableCell>

                      <TableCell className="px-6 py-4">
                        <span
                          className={cn(
                            'inline-flex items-center px-2.5 py-1 rounded-full text-[10px] uppercase font-bold tracking-wider border',
                            getStatusBadgeStyles(order.status)
                          )}
                        >
                          {getStatusLabel(order.status)}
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
