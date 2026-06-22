'use client';

import { useState } from 'react';
import {
  Package,
  Search,
  ChevronDown,
  ChevronUp,
  Clock,
  CheckCircle,
  Truck,
  PackageCheck,
  AlertTriangle,
  FileText,
  FileCheck2,
  Calendar,
  Layers,
  ArrowRight,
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

const LIFECYCLE_STEPS = [
  { key: 'draft', label: 'Draft', description: 'Pending approval', icon: Clock },
  { key: 'placed', label: 'Approved', description: 'Order confirmed', icon: FileCheck2 },
  { key: 'processing', label: 'Processing', description: 'In manufacturing', icon: Layers },
  { key: 'dispatched', label: 'Dispatched', description: 'In transit', icon: Truck },
  { key: 'delivered', label: 'Delivered', description: 'Completed', icon: CheckCircle },
];

export function OrdersClient({ initialOrders }: OrdersClientProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState<'all' | 'pending' | 'completed' | 'cancelled'>('all');
  const [expandedOrderId, setExpandedOrderId] = useState<string | null>(null);

  const toggleExpandOrder = (orderId: string) => {
    setExpandedOrderId(prev => (prev === orderId ? null : orderId));
  };

  // Filter logic
  const filteredOrders = initialOrders.filter((order) => {
    // Tab filter
    if (activeTab === 'pending' && !['draft', 'placed', 'processing', 'dispatched'].includes(order.status)) {
      return false;
    }
    if (activeTab === 'completed' && order.status !== 'delivered') {
      return false;
    }
    if (activeTab === 'cancelled' && order.status !== 'cancelled') {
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

  const getStatusBadgeStyles = (status: OrderRecord['status']) => {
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

  const getStatusLabel = (status: OrderRecord['status']) => {
    switch (status) {
      case 'draft':
        return 'Draft (Review Pending)';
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
      {/* Header section */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-slate-900/40 border border-slate-800 p-6 rounded-2xl backdrop-blur-md">
        <div>
          <h1 className="text-2xl font-bold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-indigo-200 via-white to-teal-200">
            My Orders
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Track validation, approvals, production, and transit status for your fixed and custom orders.
          </p>
        </div>

        {/* Search */}
        <div className="relative w-full md:w-72">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
          <Input
            type="text"
            placeholder="Search by Order ID, materials..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10 bg-slate-950/60 border-slate-800 text-slate-100 placeholder:text-slate-500 rounded-xl focus-visible:ring-indigo-600/50"
          />
        </div>
      </div>

      {/* Tabs list */}
      <div className="flex border-b border-slate-800 space-x-6">
        {(['all', 'pending', 'completed', 'cancelled'] as const).map((tab) => (
          <button
            key={tab}
            onClick={() => {
              setActiveTab(tab);
              setExpandedOrderId(null);
            }}
            className={cn(
              'pb-4 text-sm font-semibold tracking-wide border-b-2 px-1 transition-all duration-200 capitalize',
              activeTab === tab
                ? 'border-indigo-500 text-indigo-400'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            )}
          >
            {tab === 'all' ? 'All Orders' : `${tab} Orders`}
          </button>
        ))}
      </div>

      {/* Orders List */}
      {filteredOrders.length === 0 ? (
        <div className="bg-slate-900/40 border border-slate-800 p-12 text-center text-slate-500 rounded-2xl">
          No orders found matching the filter criteria.
        </div>
      ) : (
        <div className="space-y-4">
          {filteredOrders.map((order) => {
            const isExpanded = expandedOrderId === order.id;
            const { totalBoxes, totalRolls } = calculateOrderTotals(order);
            const dateStr = new Date(order.created_at).toLocaleDateString('en-IN', {
              day: 'numeric',
              month: 'short',
              year: 'numeric',
              hour: '2-digit',
              minute: '2-digit',
            });

            return (
              <div
                key={order.id}
                className={cn(
                  'bg-slate-900/40 border rounded-2xl transition-all duration-300 overflow-hidden backdrop-blur-md',
                  isExpanded ? 'border-slate-700/80 shadow-lg' : 'border-slate-800/80 hover:border-slate-700/60'
                )}
              >
                {/* Order Item Header Summary */}
                <div
                  onClick={() => toggleExpandOrder(order.id)}
                  className="p-6 flex flex-col md:flex-row md:items-center justify-between gap-4 cursor-pointer hover:bg-slate-800/10 transition-colors duration-150 select-none"
                >
                  <div className="flex flex-wrap items-center gap-3">
                    <span className="font-mono text-sm font-bold text-slate-200">
                      #{order.id.substring(0, 8).toUpperCase()}
                    </span>

                    <span
                      className={cn(
                        'inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] uppercase font-bold tracking-wider border',
                        getStatusBadgeStyles(order.status)
                      )}
                    >
                      {getStatusLabel(order.status)}
                    </span>

                    <span
                      className={cn(
                        'inline-flex items-center px-2 py-0.5 rounded-md text-[10px] uppercase font-semibold border',
                        order.order_type === 'custom'
                          ? 'bg-purple-500/10 text-purple-400 border-purple-500/20'
                          : 'bg-indigo-500/10 text-indigo-400 border-indigo-500/20'
                      )}
                    >
                      {order.order_type} Order
                    </span>
                  </div>

                  <div className="flex flex-col md:flex-row md:items-center gap-4 md:gap-8 text-xs text-slate-400">
                    <div className="flex items-center gap-1.5">
                      <Calendar className="w-4 h-4 text-slate-500" />
                      <span>{dateStr}</span>
                    </div>

                    <div className="flex items-center gap-4">
                      <div>
                        <span className="text-slate-500">Boxes:</span>{' '}
                        <span className="font-semibold text-slate-300">{totalBoxes}</span>
                      </div>
                      <div>
                        <span className="text-slate-500">Total Rolls:</span>{' '}
                        <span className="font-bold text-indigo-400">{totalRolls.toLocaleString()}</span>
                      </div>
                    </div>

                    {isExpanded ? (
                      <ChevronUp className="w-5 h-5 text-slate-400 hidden md:block" />
                    ) : (
                      <ChevronDown className="w-5 h-5 text-slate-400 hidden md:block" />
                    )}
                  </div>
                </div>

                {/* Expanded Details section */}
                {isExpanded && (
                  <div className="border-t border-slate-800/80 p-6 space-y-8 bg-slate-950/20 animate-in fade-in slide-in-from-top-1 duration-200">
                    {/* Status Timeline */}
                    <div className="space-y-4">
                      <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                        Fulfillment Lifecycle Tracking
                      </h3>

                      {order.status === 'cancelled' ? (
                        <div className="flex items-center gap-3 bg-rose-500/10 border border-rose-500/20 text-rose-400 p-4 rounded-xl text-xs">
                          <AlertTriangle className="w-5 h-5 flex-shrink-0" />
                          <div>
                            <p className="font-semibold">This order has been cancelled.</p>
                            {order.order_status_history.find(h => h.status === 'cancelled')?.note && (
                              <p className="mt-1 text-slate-400">
                                Reason: "{order.order_status_history.find(h => h.status === 'cancelled')?.note}"
                              </p>
                            )}
                          </div>
                        </div>
                      ) : (
                        <div className="grid grid-cols-1 sm:grid-cols-5 gap-4 pt-2">
                          {LIFECYCLE_STEPS.map((step, idx) => {
                            const stepStatuses = LIFECYCLE_STEPS.map(s => s.key);
                            const currentStatusIdx = stepStatuses.indexOf(order.status);
                            const thisStepIdx = stepStatuses.indexOf(step.key);

                            const isCompleted = thisStepIdx < currentStatusIdx;
                            const isActive = thisStepIdx === currentStatusIdx;
                            const isPending = thisStepIdx > currentStatusIdx;

                            const StepIcon = step.icon;

                            // Find status change event if completed or active
                            const statusLog = order.order_status_history.find(h => h.status === step.key);
                            const logTimeStr = statusLog
                              ? new Date(statusLog.changed_at).toLocaleDateString('en-IN', {
                                  day: 'numeric',
                                  month: 'short',
                                })
                              : null;

                            return (
                              <div
                                key={step.key}
                                className={cn(
                                  'relative flex items-center sm:flex-col sm:text-center p-3 rounded-xl border transition-all duration-200',
                                  isActive
                                    ? 'bg-indigo-600/15 border-indigo-500/30 text-indigo-400 font-medium'
                                    : isCompleted
                                    ? 'bg-emerald-500/5 border-emerald-500/15 text-emerald-400'
                                    : 'bg-slate-950/40 border-slate-900 text-slate-500'
                                )}
                              >
                                <div className="flex items-center justify-center w-8 h-8 rounded-lg mr-3 sm:mr-0 sm:mb-2 border bg-slate-900 border-slate-800">
                                  <StepIcon className={cn('w-4 h-4', isActive ? 'text-indigo-400' : isCompleted ? 'text-emerald-400' : 'text-slate-600')} />
                                </div>
                                <div className="text-left sm:text-center">
                                  <p className="text-xs font-bold">{step.label}</p>
                                  <p className="text-[10px] text-slate-500 mt-0.5">{step.description}</p>
                                  {logTimeStr && (
                                    <span className="inline-block text-[9px] uppercase tracking-wider text-slate-400 bg-slate-800/80 px-1.5 py-0.5 rounded-md mt-1.5 font-semibold">
                                      {logTimeStr}
                                    </span>
                                  )}
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>

                    {/* Timeline Activity Log Notes */}
                    {order.order_status_history.some(h => h.note) && (
                      <div className="space-y-3">
                        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                          Timeline Updates & Notes
                        </h3>
                        <div className="bg-slate-950/60 border border-slate-900 rounded-xl divide-y divide-slate-900 overflow-hidden text-xs">
                          {order.order_status_history
                            .filter(h => h.note)
                            .map((history) => (
                              <div key={history.id} className="p-3 flex items-start gap-2.5">
                                <FileText className="w-4 h-4 text-slate-500 mt-0.5 flex-shrink-0" />
                                <div>
                                  <span className="font-semibold text-slate-300 block capitalize">
                                    Status set to {getStatusLabel(history.status)} by {history.profiles?.name || 'Staff'}
                                  </span>
                                  <p className="text-slate-400 mt-1 italic font-medium">"{history.note}"</p>
                                  <span className="text-[10px] text-slate-500 block mt-1.5">
                                    {new Date(history.changed_at).toLocaleString('en-IN')}
                                  </span>
                                </div>
                              </div>
                            ))}
                        </div>
                      </div>
                    )}

                    {/* Products details */}
                    <div className="space-y-4">
                      <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                        Specification Breakdown
                      </h3>

                      {order.order_type === 'fixed' ? (
                        <div className="bg-slate-950/40 border border-slate-900 rounded-xl overflow-hidden">
                          <Table>
                            <TableHeader className="bg-slate-950 border-b border-slate-900">
                              <TableRow className="border-slate-900 hover:bg-transparent">
                                <TableHead className="text-slate-500 font-bold text-xs py-3 px-4">Catalog Product Spec</TableHead>
                                <TableHead className="text-slate-500 font-bold text-xs py-3 px-4">Core/Winding</TableHead>
                                <TableHead className="text-slate-500 font-bold text-xs py-3 px-4">Packaging</TableHead>
                                <TableHead className="text-slate-500 font-bold text-xs py-3 px-4">Boxes</TableHead>
                                <TableHead className="text-slate-500 font-bold text-xs py-3 px-4">Total Rolls</TableHead>
                              </TableRow>
                            </TableHeader>
                            <TableBody>
                              {order.order_items.map((item) => {
                                const product = item.products;
                                if (!product) return null;

                                return (
                                  <TableRow key={item.id} className="border-slate-900 hover:bg-slate-900/10">
                                    <TableCell className="py-3 px-4 font-semibold text-slate-300">
                                      <div>
                                        {product.paper_types?.name}
                                        <span className="text-slate-400 text-xs font-normal ml-1.5">
                                          ({product.paper_colors?.name})
                                        </span>
                                      </div>
                                      <div className="text-[10px] text-slate-500 mt-0.5">
                                        {product.label_sizes ? `${product.label_sizes.width}x${product.label_sizes.height} ${product.label_sizes.unit}` : ''} | {product.ups_masters?.value} UPS
                                      </div>
                                    </TableCell>
                                    <TableCell className="py-3 px-4 text-xs text-slate-400">
                                      {product.core_sizes ? `${product.core_sizes.value} ${product.core_sizes.unit}` : ''} Core / Winding {product.winding_type.toUpperCase()}
                                    </TableCell>
                                    <TableCell className="py-3 px-4 text-xs text-slate-400">
                                      {product.rolls_per_box} rolls/box ({product.labels_per_roll.toLocaleString()} labels/roll)
                                    </TableCell>
                                    <TableCell className="py-3 px-4 text-slate-300 font-bold">
                                      {item.boxes_required} boxes
                                    </TableCell>
                                    <TableCell className="py-3 px-4 text-indigo-400 font-bold">
                                      {(item.boxes_required * product.rolls_per_box).toLocaleString()} rolls
                                    </TableCell>
                                  </TableRow>
                                );
                              })}
                            </TableBody>
                          </Table>
                        </div>
                      ) : (
                        <div className="bg-slate-950/40 border border-slate-900 p-6 rounded-xl space-y-6 text-xs">
                          {order.order_items.map((item) => (
                            <div key={item.id} className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
                              <div>
                                <span className="text-slate-500 block">Custom Material & Color</span>
                                <span className="font-semibold text-slate-300 mt-1 block">
                                  {item.custom_paper_type} ({item.custom_paper_color})
                                </span>
                              </div>
                              <div>
                                <span className="text-slate-500 block">Custom Label Dimension</span>
                                <span className="font-semibold text-slate-300 mt-1 block">
                                  {item.custom_label_size}
                                </span>
                              </div>
                              <div>
                                <span className="text-slate-500 block">Custom UPS Layout</span>
                                <span className="font-semibold text-slate-300 mt-1 block">
                                  {item.custom_ups}
                                </span>
                              </div>
                              <div>
                                <span className="text-slate-500 block">Core Size & Winding</span>
                                <span className="font-semibold text-slate-300 mt-1 block">
                                  {item.custom_core_size} Core / Winding {item.custom_winding_type?.toUpperCase()}
                                </span>
                              </div>
                              <div>
                                <span className="text-slate-500 block">Roll / Box Configuration</span>
                                <span className="font-semibold text-slate-300 mt-1 block">
                                  {item.custom_rolls_per_box} rolls/box ({item.custom_labels_per_roll?.toLocaleString()} labels/roll)
                                </span>
                              </div>
                              <div>
                                <span className="text-slate-500 block">Quantities</span>
                                <span className="font-bold text-indigo-400 mt-1 block">
                                  {item.boxes_required} boxes ({(item.boxes_required * (item.custom_rolls_per_box || 0)).toLocaleString()} total rolls)
                                </span>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* Customer Checkout Notes */}
                    {order.notes && (
                      <div className="space-y-2">
                        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                          Order Instructions (Customer Notes)
                        </h3>
                        <div className="bg-slate-950/60 border border-slate-900 p-4 rounded-xl text-xs text-slate-300 italic leading-relaxed">
                          "{order.notes}"
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
