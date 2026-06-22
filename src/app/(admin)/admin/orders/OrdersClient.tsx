'use client';

import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import {
  Package,
  Search,
  ChevronDown,
  ChevronUp,
  Clock,
  CheckCircle,
  Truck,
  Layers,
  AlertTriangle,
  AlertCircle,
  FileText,
  FileCheck2,
  Calendar,
  Building,
  User,
  Phone,
  Mail,
  Landmark,
  Loader2,
  ArrowRight,
  Info,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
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
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';

import {
  approveOrderAction,
  updateOrderStatusAction,
  cancelOrderAction,
} from '@/features/orders/actions';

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
  profiles: {
    id: string;
    name: string;
    email: string;
    mobile_number: string;
    company_name: string | null;
    gst_number: string | null;
  };
  order_items: OrderItem[];
  order_status_history: OrderStatusHistory[];
}

interface OrdersClientProps {
  initialOrders: OrderRecord[];
  userRole: 'admin' | 'salesperson';
}

const LIFECYCLE_STEPS = [
  { key: 'draft', label: 'Draft', description: 'Pending approval', icon: Clock },
  { key: 'placed', label: 'Approved', description: 'Order confirmed', icon: FileCheck2 },
  { key: 'processing', label: 'Processing', description: 'In manufacturing', icon: Layers },
  { key: 'dispatched', label: 'Dispatched', description: 'In transit', icon: Truck },
  { key: 'delivered', label: 'Delivered', description: 'Completed', icon: CheckCircle },
];

export function OrdersClient({ initialOrders, userRole }: OrdersClientProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  // Filter States
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState<'all' | 'pending_approval' | 'active_fulfillment' | 'completed' | 'cancelled'>('all');
  const [expandedOrderId, setExpandedOrderId] = useState<string | null>(null);

  // Status Action Form States
  const [actionNote, setActionNote] = useState('');
  const [actioningId, setActioningId] = useState<string | null>(null);

  // Dialog State for Cancel Order
  const [cancelOrderId, setCancelOrderId] = useState<string | null>(null);
  const [cancelReason, setCancelReason] = useState('');

  // Outcome messaging state
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const showTemporarySuccess = (msg: string) => {
    setSuccessMsg(msg);
    setTimeout(() => setSuccessMsg(null), 4000);
  };

  const toggleExpandOrder = (orderId: string) => {
    setExpandedOrderId(prev => (prev === orderId ? null : orderId));
    setActionNote('');
    setErrorMsg(null);
  };

  // Filter logic
  const filteredOrders = initialOrders.filter((order) => {
    // Tab filter
    if (activeTab === 'pending_approval' && order.status !== 'draft') {
      return false;
    }
    if (activeTab === 'active_fulfillment' && !['placed', 'processing', 'dispatched'].includes(order.status)) {
      return false;
    }
    if (activeTab === 'completed' && order.status !== 'delivered') {
      return false;
    }
    if (activeTab === 'cancelled' && order.status !== 'cancelled') {
      return false;
    }

    // Search query filter
    const query = searchQuery.toLowerCase();
    if (!query) return true;

    const shortId = order.id.substring(0, 8).toLowerCase();
    const custName = order.profiles?.name.toLowerCase() || '';
    const custCompany = order.profiles?.company_name?.toLowerCase() || '';
    const notesStr = order.notes?.toLowerCase() || '';

    const isMatchingItems = order.order_items.some(item => {
      if (item.product_id) {
        const paper = item.products?.paper_types?.name.toLowerCase() || '';
        const color = item.products?.paper_colors?.name.toLowerCase() || '';
        return paper.includes(query) || color.includes(query);
      } else {
        const paper = item.custom_paper_type?.toLowerCase() || '';
        const color = item.custom_paper_color?.toLowerCase() || '';
        return paper.includes(query) || color.includes(query);
      }
    });

    return shortId.includes(query) || custName.includes(query) || custCompany.includes(query) || notesStr.includes(query) || isMatchingItems;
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
        return 'Draft (Pending Approval)';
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

  // Status transition handlers
  const handleApproveOrder = (orderId: string) => {
    setActioningId(orderId);
    setErrorMsg(null);

    startTransition(async () => {
      const res = await approveOrderAction(orderId, actionNote);
      setActioningId(null);
      if (res.success) {
        showTemporarySuccess('Order draft approved successfully.');
        setActionNote('');
        router.refresh();
      } else {
        setErrorMsg(res.error || 'Failed to approve order.');
      }
    });
  };

  const handleUpdateStatus = (orderId: string, nextStatus: string) => {
    setActioningId(orderId);
    setErrorMsg(null);

    startTransition(async () => {
      const res = await updateOrderStatusAction(orderId, nextStatus, actionNote);
      setActioningId(null);
      if (res.success) {
        showTemporarySuccess(`Order status successfully updated to ${nextStatus}.`);
        setActionNote('');
        router.refresh();
      } else {
        setErrorMsg(res.error || 'Failed to update order status.');
      }
    });
  };

  const handleCancelOrder = (e: React.FormEvent) => {
    e.preventDefault();
    if (!cancelOrderId || !cancelReason.trim()) return;

    setErrorMsg(null);
    startTransition(async () => {
      const res = await cancelOrderAction(cancelOrderId, cancelReason);
      setCancelOrderId(null);
      setCancelReason('');
      if (res.success) {
        showTemporarySuccess('Order successfully cancelled.');
        router.refresh();
      } else {
        setErrorMsg(res.error || 'Failed to cancel order.');
      }
    });
  };

  return (
    <div className="space-y-6">
      {/* Header section */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-slate-900/40 border border-slate-800 p-6 rounded-2xl backdrop-blur-md">
        <div>
          <h1 className="text-2xl font-bold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-indigo-200 via-white to-teal-200">
            Order Fulfillment Center
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Track validation, verify custom specs, authorize manufacturing, and process delivery timelines.
          </p>
        </div>

        {/* Search */}
        <div className="relative w-full md:w-72">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
          <Input
            type="text"
            placeholder="Search by Order ID, customer, specs..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10 bg-slate-950/60 border-slate-800 text-slate-100 placeholder:text-slate-500 rounded-xl focus-visible:ring-indigo-600/50"
          />
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-slate-800 space-x-6 overflow-x-auto">
        {(['all', 'pending_approval', 'active_fulfillment', 'completed', 'cancelled'] as const).map((tab) => {
          const tabLabels: Record<string, string> = {
            all: 'All Orders',
            pending_approval: 'Pending Approvals',
            active_fulfillment: 'Active Fulfillment',
            completed: 'Delivered',
            cancelled: 'Cancelled',
          };
          const count = initialOrders.filter((o) => {
            if (tab === 'all') return true;
            if (tab === 'pending_approval') return o.status === 'draft';
            if (tab === 'active_fulfillment') return ['placed', 'processing', 'dispatched'].includes(o.status);
            if (tab === 'completed') return o.status === 'delivered';
            if (tab === 'cancelled') return o.status === 'cancelled';
            return false;
          }).length;

          return (
            <button
              key={tab}
              onClick={() => {
                setActiveTab(tab);
                setExpandedOrderId(null);
              }}
              className={cn(
                'pb-4 text-sm font-semibold tracking-wide border-b-2 px-1 transition-all duration-200 whitespace-nowrap',
                activeTab === tab
                  ? 'border-indigo-500 text-indigo-400'
                  : 'border-transparent text-slate-400 hover:text-slate-200'
              )}
            >
              {tabLabels[tab]} ({count})
            </button>
          );
        })}
      </div>

      {/* Outcome banners */}
      {successMsg && (
        <div className="flex items-center gap-2 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 p-4 rounded-xl text-sm animate-in fade-in slide-in-from-top-2 duration-300">
          <CheckCircle className="w-5 h-5 flex-shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      {errorMsg && (
        <div className="flex items-center gap-2 bg-rose-500/10 border border-rose-500/20 text-rose-400 p-4 rounded-xl text-sm animate-in fade-in slide-in-from-top-2 duration-300">
          <AlertCircle className="w-5 h-5 flex-shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Orders List */}
      {filteredOrders.length === 0 ? (
        <div className="bg-slate-900/40 border border-slate-800 p-12 text-center text-slate-500 rounded-2xl">
          No B2B orders matching filters.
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
                  isExpanded ? 'border-slate-700/85 shadow-lg' : 'border-slate-800/80 hover:border-slate-700/60'
                )}
              >
                {/* Order Item header */}
                <div
                  onClick={() => toggleExpandOrder(order.id)}
                  className="p-6 flex flex-col md:flex-row md:items-center justify-between gap-4 cursor-pointer hover:bg-slate-800/10 transition-colors duration-150 select-none"
                >
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2.5">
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
                        {order.order_type}
                      </span>
                    </div>

                    <div className="text-xs text-slate-400 flex items-center gap-1.5 pt-0.5">
                      <Building className="w-3.5 h-3.5 text-slate-500" />
                      <span className="font-semibold text-slate-350">{order.profiles?.company_name || 'B2B Customer'}</span>
                      <span className="text-slate-500">({order.profiles?.name})</span>
                    </div>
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

                {/* Details Section */}
                {isExpanded && (
                  <div className="border-t border-slate-800/80 p-6 space-y-8 bg-slate-950/20 animate-in fade-in slide-in-from-top-1 duration-200">
                    {/* B2B Customer details Card */}
                    <div className="space-y-3">
                      <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                        Customer & Entity Information
                      </h3>
                      <div className="bg-slate-900/60 border border-slate-850 p-4 rounded-xl grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 text-xs">
                        <div className="space-y-1">
                          <span className="text-slate-500 block">Contact Person</span>
                          <span className="font-semibold text-slate-200 flex items-center gap-1">
                            <User className="w-3.5 h-3.5 text-slate-455" />
                            {order.profiles?.name}
                          </span>
                        </div>
                        <div className="space-y-1">
                          <span className="text-slate-500 block">Email Address</span>
                          <span className="font-semibold text-slate-200 flex items-center gap-1">
                            <Mail className="w-3.5 h-3.5 text-slate-455" />
                            {order.profiles?.email}
                          </span>
                        </div>
                        <div className="space-y-1">
                          <span className="text-slate-500 block">Mobile Number</span>
                          <span className="font-semibold text-slate-200 flex items-center gap-1">
                            <Phone className="w-3.5 h-3.5 text-slate-455" />
                            {order.profiles?.mobile_number}
                          </span>
                        </div>
                        <div className="space-y-1">
                          <span className="text-slate-500 block">GST Number</span>
                          <span className="font-mono font-semibold text-slate-200 flex items-center gap-1 uppercase tracking-wide">
                            <Landmark className="w-3.5 h-3.5 text-slate-455" />
                            {order.profiles?.gst_number || '—'}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Specifications table */}
                    <div className="space-y-4">
                      <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                        Requested Specifications details
                      </h3>

                      {order.order_type === 'fixed' ? (
                        <div className="bg-slate-950/40 border border-slate-900 rounded-xl overflow-hidden">
                          <Table>
                            <TableHeader className="bg-slate-950 border-b border-slate-900">
                              <TableRow className="border-slate-900 hover:bg-transparent">
                                <TableHead className="text-slate-500 font-bold text-xs py-3 px-4">Catalog Spec Sheet</TableHead>
                                <TableHead className="text-slate-500 font-bold text-xs py-3 px-4">Core/Winding</TableHead>
                                <TableHead className="text-slate-500 font-bold text-xs py-3 px-4">Packaging Info</TableHead>
                                <TableHead className="text-slate-500 font-bold text-xs py-3 px-4">Boxes Required</TableHead>
                                <TableHead className="text-slate-500 font-bold text-xs py-3 px-4">Derived Rolls</TableHead>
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

                    {/* Customer Notes */}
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

                    {/* Timeline Activity Log */}
                    <div className="space-y-3">
                      <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                        Order Lifecycle Activity Log
                      </h3>
                      <div className="bg-slate-950/60 border border-slate-900 rounded-xl divide-y divide-slate-900 overflow-hidden text-xs">
                        {order.order_status_history.map((history) => (
                          <div key={history.id} className="p-3 flex items-start gap-2.5">
                            <FileText className="w-4 h-4 text-slate-500 mt-0.5 flex-shrink-0" />
                            <div>
                              <span className="font-semibold text-slate-300 block capitalize">
                                Status set to {getStatusLabel(history.status)} by {history.profiles?.name || 'System / Staff'}
                              </span>
                              <p className="text-slate-400 mt-1 italic">"{history.note || 'No description provided.'}"</p>
                              <span className="text-[10px] text-slate-500 block mt-1.5">
                                {new Date(history.changed_at).toLocaleString('en-IN')}
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Fulfillment actions form */}
                    {order.status !== 'cancelled' && order.status !== 'delivered' && (
                      <div className="border-t border-slate-800/80 pt-6 space-y-4">
                        <h3 className="text-xs font-bold uppercase tracking-wider text-indigo-400">
                          Workflow Transition Actions
                        </h3>

                        <div className="bg-slate-900/40 border border-slate-850 p-6 rounded-xl space-y-4 max-w-xl">
                          <div className="space-y-1.5">
                            <Label htmlFor={`note-${order.id}`} className="text-xs font-semibold text-slate-300">
                              Fulfillment Note / Logistics details
                            </Label>
                            <Input
                              id={`note-${order.id}`}
                              placeholder={
                                order.status === 'draft'
                                  ? 'e.g. Order approved, routing to production'
                                  : order.status === 'processing'
                                  ? 'e.g. Tracking ID DHL-12345, dispatched today'
                                  : 'e.g. Received by security desk Ramesh'
                              }
                              value={actionNote}
                              onChange={(e) => setActionNote(e.target.value)}
                              className="bg-slate-950 border-slate-800 text-slate-100 placeholder:text-slate-600 rounded-xl text-xs"
                            />
                          </div>

                          <div className="flex flex-wrap items-center gap-3">
                            {/* Draft -> Placed */}
                            {order.status === 'draft' && (
                              <Button
                                onClick={() => handleApproveOrder(order.id)}
                                disabled={actioningId !== null}
                                className="bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-semibold px-5 shadow-md shadow-indigo-600/10 flex items-center gap-1.5"
                              >
                                {actioningId === order.id ? (
                                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                                ) : (
                                  <>
                                    <FileCheck2 className="w-4 h-4" />
                                    <span>Approve & Place Order</span>
                                  </>
                                )}
                              </Button>
                            )}

                            {/* Placed -> Processing */}
                            {order.status === 'placed' && (
                              <Button
                                onClick={() => handleUpdateStatus(order.id, 'processing')}
                                disabled={actioningId !== null}
                                className="bg-sky-600 hover:bg-sky-500 text-white rounded-xl text-xs font-semibold px-5 shadow-md shadow-sky-600/10 flex items-center gap-1.5"
                              >
                                {actioningId === order.id ? (
                                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                                ) : (
                                  <>
                                    <Layers className="w-4 h-4" />
                                    <span>Start Manufacturing</span>
                                  </>
                                )}
                              </Button>
                            )}

                            {/* Processing -> Dispatched */}
                            {order.status === 'processing' && (
                              <Button
                                onClick={() => handleUpdateStatus(order.id, 'dispatched')}
                                disabled={actioningId !== null}
                                className="bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-xs font-semibold px-5 shadow-md shadow-blue-600/10 flex items-center gap-1.5"
                              >
                                {actioningId === order.id ? (
                                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                                ) : (
                                  <>
                                    <Truck className="w-4 h-4" />
                                    <span>Dispatch Shipment</span>
                                  </>
                                )}
                              </Button>
                            )}

                            {/* Dispatched -> Delivered */}
                            {order.status === 'dispatched' && (
                              <Button
                                onClick={() => handleUpdateStatus(order.id, 'delivered')}
                                disabled={actioningId !== null}
                                className="bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-semibold px-5 shadow-md shadow-emerald-600/10 flex items-center gap-1.5"
                              >
                                {actioningId === order.id ? (
                                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                                ) : (
                                  <>
                                    <CheckCircle className="w-4 h-4" />
                                    <span>Confirm Delivered</span>
                                  </>
                                )}
                              </Button>
                            )}

                            {/* Cancel Order (Admin Only) */}
                            {userRole === 'admin' && (
                              <Button
                                onClick={() => setCancelOrderId(order.id)}
                                variant="ghost"
                                className="text-rose-400 hover:text-white hover:bg-rose-500/15 text-xs font-semibold rounded-xl"
                              >
                                Cancel Order
                              </Button>
                            )}
                          </div>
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

      {/* Cancel Order Dialog */}
      <Dialog open={cancelOrderId !== null} onOpenChange={(open) => !open && setCancelOrderId(null)}>
        <DialogContent className="bg-slate-900 border border-slate-800 text-slate-100 max-w-md rounded-2xl p-6 shadow-2xl">
          <DialogHeader>
            <DialogTitle className="text-lg font-bold text-rose-450 flex items-center gap-2">
              <AlertTriangle className="w-5 h-5" />
              <span>Cancel B2B Order</span>
            </DialogTitle>
            <DialogDescription className="text-xs text-slate-400">
              Please provide a valid cancellation reason. The customer will be notified and all processing stages will be locked.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleCancelOrder} className="space-y-4 pt-4">
            <div className="space-y-1.5">
              <Label htmlFor="cancel-notes" className="text-xs font-semibold text-slate-350">
                Cancellation Reason
              </Label>
              <Textarea
                id="cancel-notes"
                placeholder="e.g. Dimensions requested are out of stock, material not available, duplicates..."
                value={cancelReason}
                onChange={(e) => setCancelReason(e.target.value)}
                required
                className="bg-slate-950 border-slate-800 text-slate-100 placeholder:text-slate-600 rounded-xl min-h-24 resize-none text-xs"
              />
            </div>

            <DialogFooter className="pt-4 border-t border-slate-800 gap-2">
              <Button
                type="button"
                variant="ghost"
                onClick={() => setCancelOrderId(null)}
                className="text-slate-450 hover:text-white hover:bg-slate-800 text-sm font-semibold rounded-xl"
              >
                Go Back
              </Button>
              <Button
                type="submit"
                disabled={isPending}
                className="bg-rose-600 hover:bg-rose-500 text-white text-sm font-semibold rounded-xl"
              >
                {isPending ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin mr-1.5" />
                    <span>Processing...</span>
                  </>
                ) : (
                  <span>Confirm Cancellation</span>
                )}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
