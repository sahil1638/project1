'use client';

import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import {
  Package,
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
  ShieldCheck,
  PackageCheck,
} from '@/components/icons';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/components/ui/toast-provider';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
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
} from '../../../../../features/orders/actions';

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

interface OrderDetailClientProps {
  order: OrderRecord;
  userRole: 'admin' | 'salesperson';
}

const LIFECYCLE_STEPS = [
  { status: 'draft', label: 'Draft', icon: FileText },
  { status: 'placed', label: 'Placed', icon: FileCheck2 },
  { status: 'processing', label: 'Processing', icon: Loader2 },
  { status: 'dispatched', label: 'Dispatched', icon: Truck },
  { status: 'delivered', label: 'Delivered', icon: PackageCheck },
];

export function OrderDetailClient({ order, userRole }: OrderDetailClientProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  // Status Action Form States
  const [actionNote, setActionNote] = useState('');
  const [actioning, setActioning] = useState(false);

  // Dialog State for Cancel Order
  const [isCancelDialogOpen, setIsCancelDialogOpen] = useState(false);
  const [cancelReason, setCancelReason] = useState('');

  // Outcome messaging state
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const toast = useToast();

  const getStatusBadgeStyles = (status: OrderRecord['status']) => {
    switch (status) {
      case 'draft':
        return 'bg-amber-50 text-amber-700 border-amber-200';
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
        return 'bg-slate-50 text-slate-500 border-slate-200';
    }
  };

  const getStatusLabel = (status: OrderRecord['status']) => {
    switch (status) {
      case 'draft':
        return 'Pending Approval';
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

  const calculateOrderTotals = (ord: OrderRecord) => {
    let totalBoxes = 0;
    let totalRolls = 0;

    ord.order_items.forEach((item) => {
      totalBoxes += item.boxes_required;
      if (item.product_id && item.products) {
        totalRolls += item.boxes_required * item.products.rolls_per_box;
      } else if (item.custom_rolls_per_box) {
        totalRolls += item.boxes_required * item.custom_rolls_per_box;
      }
    });

    return { totalBoxes, totalRolls };
  };

  const { totalBoxes, totalRolls } = calculateOrderTotals(order);
  const orderDateStr = new Date(order.created_at).toLocaleDateString('en-US', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });

  const activeIndex = ['draft', 'placed', 'processing', 'dispatched', 'delivered'].indexOf(order.status);
  const isCancelled = order.status === 'cancelled';
  const cancellationRecord = isCancelled 
    ? order.order_status_history.find(h => h.status === 'cancelled')
    : null;

  // Status transition handlers
  const handleApproveOrder = () => {
    setActioning(true);
    setErrorMsg(null);

    startTransition(async () => {
      const res = await approveOrderAction(order.id, actionNote);
      setActioning(false);
      if (res.success) {
        toast.success('Order draft approved successfully.', 'Order Approved');
        setActionNote('');
        router.refresh();
      } else {
        setErrorMsg(res.error || 'Failed to approve order.');
      }
    });
  };

  const handleUpdateStatus = (nextStatus: string) => {
    setActioning(true);
    setErrorMsg(null);

    startTransition(async () => {
      const res = await updateOrderStatusAction(order.id, nextStatus, actionNote);
      setActioning(false);
      if (res.success) {
        toast.success(`Order status successfully updated to ${nextStatus}.`, 'Status Updated');
        setActionNote('');
        router.refresh();
      } else {
        setErrorMsg(res.error || 'Failed to update order status.');
      }
    });
  };

  const handleCancelOrder = (e: React.FormEvent) => {
    e.preventDefault();
    if (!cancelReason.trim()) return;

    setErrorMsg(null);
    startTransition(async () => {
      const res = await cancelOrderAction(order.id, cancelReason);
      setIsCancelDialogOpen(false);
      setCancelReason('');
      if (res.success) {
        toast.success('Order successfully cancelled.', 'Order Cancelled');
        router.refresh();
      } else {
        setErrorMsg(res.error || 'Failed to cancel order.');
      }
    });
  };

  // Helper to render spec row
  const renderSpecCell = (icon: any, label: string, value: string | React.ReactNode, subValue?: string) => {
    const Icon = icon;
    return (
      <div className="flex items-center justify-between gap-4 py-2.5 border-b border-slate-100 last:border-0 hover:bg-slate-50/30 px-1 transition-colors duration-150">
        <div className="flex items-center gap-2.5">
          <Icon className="w-4 h-4 text-slate-400" />
          <span className="text-xs font-semibold text-slate-500">{label}</span>
        </div>
        <div className="text-right">
          <span className="text-xs font-bold text-slate-800">{value}</span>
          {subValue && <span className="text-[10px] text-slate-400 block mt-0.5">{subValue}</span>}
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-6 px-4 py-2 font-sans text-slate-900">
      {/* Main Order Header Block */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 pb-4 border-b border-slate-100">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-3">
            <span
              className={cn(
                'inline-flex items-center px-3 py-1 rounded-full text-xs uppercase font-extrabold tracking-wider border',
                getStatusBadgeStyles(order.status)
              )}
            >
              {getStatusLabel(order.status)}
            </span>
            <span
              className={cn(
                'inline-flex items-center px-3 py-1 rounded-full text-xs uppercase font-extrabold tracking-wider border bg-purple-50 text-purple-700 border-purple-200'
              )}
            >
              {order.order_type}
            </span>
          </div>
        </div>

        {/* Date, Boxes and Rolls summary stats */}
        <div className="flex flex-wrap items-center gap-4 md:gap-8 bg-white border border-slate-200/60 p-4 rounded-2xl shadow-sm">
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-600">
            <Calendar className="w-4.5 h-4.5 text-slate-400" />
            <div>
              <span className="text-slate-400 block text-[10px] uppercase">Order Date</span>
              <span className="text-slate-800">{orderDateStr}</span>
            </div>
          </div>
          <div className="h-8 w-px bg-slate-250 hidden sm:block" />
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-600">
            <Package className="w-4.5 h-4.5 text-slate-400" />
            <div>
              <span className="text-slate-400 block text-[10px] uppercase">Quantity</span>
              <span className="text-slate-800">{totalBoxes} Boxes</span>
            </div>
          </div>
          <div className="h-8 w-px bg-slate-250 hidden sm:block" />
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-600">
            <Layers className="w-4.5 h-4.5 text-slate-450" />
            <div>
              <span className="text-slate-400 block text-[10px] uppercase">Total Size</span>
              <span className="text-indigo-650 font-extrabold">{totalRolls.toLocaleString()} Rolls</span>
            </div>
          </div>
        </div>
      </div>

      {errorMsg && (
        <div className="flex items-center gap-2 bg-rose-50 border border-rose-200 text-rose-700 p-4 rounded-xl text-sm animate-in fade-in slide-in-from-top-2 duration-300">
          <AlertCircle className="w-5 h-5 flex-shrink-0 text-rose-600" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Horizontal Order Stepper Card */}
      <div className="soft-card p-4 space-y-4">
        {/* Stepper container */}
        <div className="overflow-x-auto scrollbar-thin">
          <div className="min-w-[680px] relative py-3 flex items-center justify-between">
            {/* Background Connector Line */}
            <div className="absolute top-[30px] left-[10%] right-[10%] h-0.5 bg-slate-100 z-0 rounded-full">
              <div 
                className={cn(
                  "h-full rounded-full transition-all duration-500",
                  order.status === 'cancelled' ? "bg-rose-500" : "bg-emerald-500"
                )}
                style={{ width: `${(Math.max(0, activeIndex) / 4) * 100}%` }}
              />
            </div>

            {LIFECYCLE_STEPS.map((step) => {
              const stepHistory = order.order_status_history.find(h => h.status === step.status);
              const isCompleted = !!stepHistory && step.status !== order.status;
              const isActive = step.status === order.status;
              
              const StepIcon = step.icon;

              const stepDateStr = stepHistory
                ? new Date(stepHistory.changed_at).toLocaleString('en-US', {
                    day: 'numeric',
                    month: 'short',
                    hour: '2-digit',
                    minute: '2-digit',
                  })
                : '—';

              return (
                <div key={step.status} className="flex flex-col items-center text-center space-y-2 flex-1 relative z-10">
                  {/* Icon Wrapper */}
                  <div 
                    className={cn(
                      "w-9 h-9 rounded-xl flex items-center justify-center border transition-all duration-300 shadow-sm bg-white",
                      isCompleted 
                        ? "bg-emerald-500 border-emerald-400 text-white" 
                        : isActive 
                        ? "bg-slate-900 border-slate-800 text-white shadow-md ring-4 ring-slate-900/5" 
                        : "bg-white border-slate-100 text-slate-400"
                    )}
                  >
                    {isCompleted ? (
                      <CheckCircle className="w-4 h-4 text-white" />
                    ) : (
                      <StepIcon className={cn("w-4 h-4", isActive && step.status === 'processing' && "animate-spin")} />
                    )}
                  </div>

                  {/* Label & Date */}
                  <div className="flex flex-col items-center">
                    <span 
                      className={cn(
                        "text-[11px] font-bold font-heading",
                        isActive ? "text-slate-900" : isCompleted ? "text-slate-700" : "text-slate-400"
                      )}
                    >
                      {step.label}
                    </span>
                    <span 
                      className={cn(
                        "text-[9px] mt-0.5 font-semibold",
                        stepHistory ? "text-slate-400" : "text-slate-300"
                      )}
                    >
                      {stepDateStr}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Cancellation Alert Banner */}
        {order.status === 'cancelled' && (
          <div className="bg-rose-50 border border-rose-100 rounded-2xl p-4 flex items-start gap-3 mt-4">
            <AlertCircle className="w-5 h-5 text-rose-600 mt-0.5 flex-shrink-0" />
            <div>
              <h4 className="text-sm font-bold text-rose-800 font-heading">Order Cancelled</h4>
              {cancellationRecord && (
                <p className="text-xs text-rose-700 mt-0.5">
                  This order was cancelled on {new Date(cancellationRecord.changed_at).toLocaleString('en-US', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}.
                  {cancellationRecord.note && <span className="block mt-1 font-semibold italic">Reason: "{cancellationRecord.note}"</span>}
                </p>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Details Columns */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left column - Customer details, Specs */}
        <div className={cn(
          "flex flex-col gap-6",
          (order.status === 'cancelled' || order.status === 'delivered') ? "lg:col-span-3" : "lg:col-span-2"
        )}>
          
          {/* Customer Card */}
          <div className="soft-card p-5 space-y-4">
            <h2 className="text-sm font-bold text-slate-800 flex items-center gap-2 border-b border-slate-100 pb-3 font-heading">
              <User className="w-4.5 h-4.5 text-indigo-650" />
              <span>Customer & Contact Information</span>
            </h2>

            <div className="space-y-0.5">
              {renderSpecCell(User, 'Contact Person', order.profiles?.name || '—')}
              {renderSpecCell(Mail, 'Email Address', order.profiles?.email || '—')}
              {renderSpecCell(Phone, 'Mobile Number', order.profiles?.mobile_number || '—')}
              {renderSpecCell(Building, 'Company Name', order.profiles?.company_name || 'B2B Customer')}
              {renderSpecCell(Landmark, 'GST Number', order.profiles?.gst_number ? order.profiles.gst_number.toUpperCase() : '—')}
            </div>
          </div>
        </div>

        {/* Right column - Workflow transition actions */}
        {order.status !== 'cancelled' && order.status !== 'delivered' && (
          <div className="lg:col-span-1">
            {/* Workflow Transitions Actions Card */}
            <div className="soft-card p-6 space-y-6">
              <h2 className="text-base font-bold text-slate-850 flex items-center gap-2 border-b border-slate-100 pb-4 font-heading">
                <ShieldCheck className="w-5 h-5 text-indigo-600" />
                <span>Workflow Transition Actions</span>
              </h2>

              <div className="space-y-4">
                <div className="space-y-1.5">
                  <Label htmlFor="transition-note" className="text-xs font-semibold text-slate-650 uppercase tracking-wider">
                    Logistics / Progress transition Note
                  </Label>
                  <Input
                    id="transition-note"
                    placeholder={
                      order.status === 'draft'
                        ? 'e.g. Order verified and approved, routing to shop floor'
                        : order.status === 'placed'
                        ? 'e.g. Initiating manufacturing line setup'
                        : order.status === 'processing'
                        ? 'e.g. Dispatched via DHL. Tracking ID: B2B-893240'
                        : 'e.g. Handover complete, signed by receiver'
                    }
                    value={actionNote}
                    onChange={(e) => setActionNote(e.target.value)}
                    className="bg-white border-slate-200 text-slate-800 rounded-xl h-11 text-xs"
                  />
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  {/* Draft -> Placed */}
                  {order.status === 'draft' && (
                    <Button
                      onClick={handleApproveOrder}
                      disabled={actioning}
                      className="bg-indigo-650 hover:bg-indigo-755 text-white rounded-xl text-xs font-semibold px-5 shadow-[0_4px_12px_rgba(79,70,229,0.1)] flex items-center gap-1.5 cursor-pointer h-11 w-full justify-center"
                    >
                      {actioning ? (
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
                      onClick={() => handleUpdateStatus('processing')}
                      disabled={actioning}
                      className="bg-sky-600 hover:bg-sky-700 text-white rounded-xl text-xs font-semibold px-5 shadow-[0_4px_12px_rgba(2,132,199,0.1)] flex items-center gap-1.5 cursor-pointer h-11 w-full justify-center"
                    >
                      {actioning ? (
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
                      onClick={() => handleUpdateStatus('dispatched')}
                      disabled={actioning}
                      className="bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-semibold px-5 shadow-[0_4px_12px_rgba(37,99,235,0.1)] flex items-center gap-1.5 cursor-pointer h-11 w-full justify-center"
                    >
                      {actioning ? (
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
                      onClick={() => handleUpdateStatus('delivered')}
                      disabled={actioning}
                      className="bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-semibold px-5 shadow-[0_4px_12px_rgba(5,150,105,0.1)] flex items-center gap-1.5 cursor-pointer h-11 w-full justify-center"
                    >
                      {actioning ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <>
                          <CheckCircle className="w-4 h-4" />
                          <span>Confirm Delivered</span>
                        </>
                      )}
                    </Button>
                  )}

                  {/* Cancel (Admin Only) */}
                  {userRole === 'admin' && (
                    <Button
                      onClick={() => setIsCancelDialogOpen(true)}
                      variant="ghost"
                      className="text-rose-600 hover:text-rose-700 hover:bg-rose-50 text-xs font-semibold rounded-xl h-11 cursor-pointer w-full justify-center border border-rose-100 mt-2"
                    >
                      Cancel Order
                    </Button>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Specification Breakdown Card */}
      <div className="space-y-3">
        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 font-heading">
          Specification Breakdown
        </h3>
        <div className="soft-card overflow-hidden border border-slate-200 bg-white">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader className="bg-slate-50/50 border-b border-slate-100">
                <TableRow className="hover:bg-transparent border-slate-100">
                  <TableHead className="text-slate-800 font-bold text-xs px-6 py-4">Catalog Product Spec</TableHead>
                  <TableHead className="text-slate-800 font-bold text-xs px-6 py-4">Size & UPS</TableHead>
                  <TableHead className="text-slate-800 font-bold text-xs px-6 py-4">Core/Winding</TableHead>
                  <TableHead className="text-slate-800 font-bold text-xs px-6 py-4">Packaging</TableHead>
                  <TableHead className="text-slate-800 font-bold text-xs px-6 py-4">Boxes</TableHead>
                  <TableHead className="text-slate-800 font-bold text-xs px-6 py-4">Total Rolls</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {order.order_items.map((item) => {
                  const isCustom = !item.product_id;
                  
                  let specName = '';
                  let specColor = '';
                  let sizeUps = '';
                  let coreWinding = '';
                  let packaging = '';
                  const boxes = `${item.boxes_required} boxes`;
                  let totalRollsStr = '—';

                  if (!isCustom && item.products) {
                    const prod = item.products;
                    specName = prod.paper_types?.name || '—';
                    specColor = prod.paper_colors?.name ? `(${prod.paper_colors.name})` : '';
                    sizeUps = `${prod.label_sizes?.width || 0}×${prod.label_sizes?.height || 0} ${prod.label_sizes?.unit || 'mm'} | ${prod.ups_masters?.value || 0} UPS`;
                    coreWinding = `${prod.core_sizes?.value || 0} ${prod.core_sizes?.unit || 'inch'} Core / Winding ${prod.winding_type.toUpperCase()}`;
                    packaging = `${prod.rolls_per_box} rolls/box (${prod.labels_per_roll.toLocaleString()} labels/roll)`;
                    totalRollsStr = `${(item.boxes_required * prod.rolls_per_box).toLocaleString()} rolls`;
                  } else {
                    specName = item.custom_paper_type || 'Custom';
                    specColor = item.custom_paper_color ? `(${item.custom_paper_color})` : '';
                    sizeUps = `${item.custom_label_size || '—'} | ${item.custom_ups || '—'} UPS`;
                    coreWinding = `${item.custom_core_size || '—'} Core / Winding ${item.custom_winding_type?.toUpperCase() || '—'}`;
                    packaging = `${item.custom_rolls_per_box || '—'} rolls/box (${(item.custom_labels_per_roll || 0).toLocaleString()} labels/roll)`;
                    if (item.custom_rolls_per_box) {
                      totalRollsStr = `${(item.boxes_required * item.custom_rolls_per_box).toLocaleString()} rolls`;
                    }
                  }

                  return (
                    <TableRow key={item.id} className="border-slate-100 hover:bg-slate-50/20">
                      <TableCell className="px-6 py-4 text-xs font-semibold text-slate-800">
                        <span>{specName}</span>
                        {specColor && <span className="text-slate-400 font-normal ml-1">{specColor}</span>}
                      </TableCell>
                      <TableCell className="px-6 py-4 text-xs text-slate-500 font-medium">
                        {sizeUps}
                      </TableCell>
                      <TableCell className="px-6 py-4 text-xs text-slate-500 font-medium">
                        {coreWinding}
                      </TableCell>
                      <TableCell className="px-6 py-4 text-xs text-slate-500 font-medium">
                        {packaging}
                      </TableCell>
                      <TableCell className="px-6 py-4 text-xs font-bold text-slate-800">
                        {boxes}
                      </TableCell>
                      <TableCell className="px-6 py-4 text-xs font-bold text-indigo-650">
                        {totalRollsStr}
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </div>
        </div>

        {order.notes && (
          <div className="bg-slate-50 border border-slate-100 p-4 rounded-xl mt-2">
            <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block mb-1">Customer Instructions / Notes</span>
            <p className="text-xs text-slate-600 italic">"{order.notes}"</p>
          </div>
        )}
      </div>

      {/* Cancel Order Dialog Modal */}
      <Dialog open={isCancelDialogOpen} onOpenChange={setIsCancelDialogOpen}>
        <DialogContent className="bg-white border border-slate-200 text-slate-900 max-w-md rounded-2xl p-6 shadow-2xl">
          <DialogHeader>
            <DialogTitle className="text-lg font-bold text-rose-600 flex items-center gap-2 font-heading">
              <AlertTriangle className="w-5 h-5" />
              <span>Cancel B2B Order</span>
            </DialogTitle>
            <DialogDescription className="text-xs text-slate-500">
              Please provide a valid cancellation reason. The customer will be notified and this action cannot be undone.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleCancelOrder} className="space-y-4 pt-4">
            <div className="space-y-1.5">
              <Label htmlFor="cancel-notes" className="text-xs font-semibold text-slate-700">
                Cancellation Reason
              </Label>
              <Textarea
                id="cancel-notes"
                placeholder="e.g. Custom size requested cannot be produced, out of material, duplicate order..."
                value={cancelReason}
                onChange={(e) => setCancelReason(e.target.value)}
                required
                className="bg-white border-slate-200 text-slate-800 placeholder:text-slate-400 rounded-xl min-h-24 resize-none text-xs"
              />
            </div>

            <DialogFooter className="pt-4 border-t border-slate-100 gap-2">
              <Button
                type="button"
                variant="ghost"
                onClick={() => setIsCancelDialogOpen(false)}
                className="text-slate-500 hover:text-slate-700 hover:bg-slate-50 text-sm font-semibold rounded-xl cursor-pointer"
              >
                Go Back
              </Button>
              <Button
                type="submit"
                disabled={isPending}
                className="bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-sm font-semibold px-5 cursor-pointer h-10 shadow-sm"
              >
                {isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Confirm Cancel'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
