'use client';

import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  Trash2,
  CheckCircle2,
  AlertCircle,
  Loader2,
  ShoppingCart,
  ArrowRight,
  Package,
  FileText,
} from 'lucide-react';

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
  updateCartQuantityAction,
  removeFromCartAction,
  placeFixedOrderAction,
} from '@/features/cart/actions';

interface CartItemRecord {
  id: string;
  customer_id: string;
  product_id: string;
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

interface CartClientProps {
  initialCartItems: CartItemRecord[];
}

export function CartClient({ initialCartItems }: CartClientProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  // Form states
  const [notes, setNotes] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const totalBoxes = initialCartItems.reduce((acc, item) => acc + item.boxes_required, 0);
  const totalRolls = initialCartItems.reduce(
    (acc, item) => acc + item.boxes_required * (item.products?.rolls_per_box || 0),
    0
  );

  const handleUpdateQuantity = (itemId: string, value: string) => {
    const boxes = parseInt(value, 10);
    if (isNaN(boxes) || boxes < 1) return;

    setUpdatingId(itemId);
    startTransition(async () => {
      const res = await updateCartQuantityAction(itemId, boxes);
      setUpdatingId(null);
      if (res.success) {
        router.refresh();
      } else {
        setErrorMsg(res.error || 'Failed to update quantity.');
      }
    });
  };

  const handleRemoveItem = (itemId: string, name: string) => {
    startTransition(async () => {
      const res = await removeFromCartAction(itemId);
      if (res.success) {
        showTemporarySuccess(`Removed ${name} configuration from your cart.`);
        router.refresh();
      } else {
        setErrorMsg(res.error || 'Failed to remove item.');
      }
    });
  };

  const handleCheckout = () => {
    setErrorMsg(null);
    startTransition(async () => {
      const res = await placeFixedOrderAction(notes);
      if (res.success) {
        showTemporarySuccess('Your order request has been submitted successfully!');
        // Redirect to order history
        setTimeout(() => router.push('/customer/orders'), 1000);
      } else {
        setErrorMsg(res.error || 'Checkout failed.');
      }
    });
  };

  const showTemporarySuccess = (message: string) => {
    setSuccessMsg(message);
    setTimeout(() => setSuccessMsg(null), 4000);
  };

  if (initialCartItems.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16 px-4 bg-slate-900/40 border border-slate-800 rounded-2xl backdrop-blur-md max-w-xl mx-auto space-y-6">
        <div className="w-16 h-16 rounded-full bg-slate-850 flex items-center justify-center border border-slate-800">
          <ShoppingCart className="w-8 h-8 text-slate-500" />
        </div>
        <div className="text-center space-y-2">
          <h2 className="text-xl font-bold text-slate-200">Your Cart is Empty</h2>
          <p className="text-sm text-slate-400 max-w-sm">
            You do not have any items added to your shopping cart yet. Select dimensions from our product catalog.
          </p>
        </div>
        <Link href="/customer/products">
          <Button className="bg-indigo-600 hover:bg-indigo-500 text-white font-medium rounded-xl px-6">
            Browse Label Catalog
          </Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
      {/* Items list column */}
      <div className="lg:col-span-2 space-y-6">
        <div className="bg-slate-900/40 border border-slate-800 p-6 rounded-2xl backdrop-blur-md flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-indigo-200 via-white to-teal-200">
              Shopping Cart
            </h1>
            <p className="text-sm text-slate-400 mt-1">
              Review specified roll configurations and box counts before submitting order drafts.
            </p>
          </div>
        </div>

        {/* Outcome Alerts */}
        {successMsg && (
          <div className="flex items-center gap-2 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 p-4 rounded-xl text-sm animate-in fade-in slide-in-from-top-2 duration-300">
            <CheckCircle2 className="w-5 h-5 flex-shrink-0" />
            <span>{successMsg}</span>
          </div>
        )}

        {errorMsg && (
          <div className="flex items-center gap-2 bg-rose-500/10 border border-rose-500/20 text-rose-400 p-4 rounded-xl text-sm animate-in fade-in slide-in-from-top-2 duration-300">
            <AlertCircle className="w-5 h-5 flex-shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        {/* Items Table */}
        <div className="bg-slate-900/40 border border-slate-800 rounded-2xl backdrop-blur-md overflow-hidden">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader className="bg-slate-950/40 border-b border-slate-800">
                <TableRow className="border-slate-800 hover:bg-slate-950/10">
                  <TableHead className="text-slate-400 font-semibold px-6 py-4">Item Details</TableHead>
                  <TableHead className="text-slate-400 font-semibold px-6 py-4">Packaging</TableHead>
                  <TableHead className="text-slate-400 font-semibold px-6 py-4 w-32">Boxes</TableHead>
                  <TableHead className="text-slate-400 font-semibold px-6 py-4">Total Rolls</TableHead>
                  <TableHead className="text-slate-400 font-semibold px-6 py-4 text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {initialCartItems.map((item) => {
                  const product = item.products;
                  if (!product) return null;

                  const paperName = product.paper_types?.name || '';
                  const colorName = product.paper_colors?.name || '';
                  const sizeName = product.label_sizes
                    ? `${product.label_sizes.width}x${product.label_sizes.height} ${product.label_sizes.unit}`
                    : '';

                  return (
                    <TableRow key={item.id} className="border-slate-800 hover:bg-slate-900/20 group transition-colors duration-150">
                      <TableCell className="px-6 py-4 font-semibold text-slate-200">
                        <div>
                          {paperName}
                          <span className="text-slate-400 text-xs font-normal ml-1.5">
                            ({colorName})
                          </span>
                        </div>
                        <div className="text-[10px] text-slate-500 mt-1 uppercase font-semibold">
                          {sizeName} | {product.core_sizes ? `${product.core_sizes.value} ${product.core_sizes.unit}` : ''} Core | Winding {product.winding_type} | {product.ups_masters?.value} UPS
                        </div>
                      </TableCell>
                      <TableCell className="px-6 py-4 text-slate-400 text-xs">
                        {product.rolls_per_box} rolls / box
                      </TableCell>
                      <TableCell className="px-6 py-4">
                        <div className="relative">
                          <Input
                            type="number"
                            min="1"
                            value={item.boxes_required}
                            onChange={(e) => handleUpdateQuantity(item.id, e.target.value)}
                            disabled={updatingId === item.id}
                            className="bg-slate-950 border-slate-800 text-slate-100 rounded-xl focus-visible:ring-indigo-600/50 font-bold text-center h-9 w-20"
                          />
                          {updatingId === item.id && (
                            <Loader2 className="absolute right-1 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 animate-spin" />
                          )}
                        </div>
                      </TableCell>
                      <TableCell className="px-6 py-4 text-slate-300 font-bold">
                        {(item.boxes_required * product.rolls_per_box).toLocaleString()} rolls
                      </TableCell>
                      <TableCell className="px-6 py-4 text-right">
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => handleRemoveItem(item.id, paperName)}
                          className="h-8 w-8 rounded-lg text-rose-400 hover:text-white hover:bg-rose-500/20 transition-colors duration-150"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </div>
        </div>
      </div>

      {/* Summary Checkout Card */}
      <div className="space-y-6">
        <div className="bg-slate-900/40 border border-slate-800 rounded-2xl p-6 backdrop-blur-md space-y-6">
          <h2 className="text-lg font-bold text-white border-b border-slate-800 pb-3 flex items-center gap-2">
            <Package className="w-5 h-5 text-indigo-400" />
            <span>Order Summary</span>
          </h2>

          <div className="space-y-3 text-sm">
            <div className="flex justify-between text-slate-400">
              <span>Total Configurations:</span>
              <span className="font-semibold text-slate-200">{initialCartItems.length}</span>
            </div>
            <div className="flex justify-between text-slate-400">
              <span>Total Boxes:</span>
              <span className="font-semibold text-slate-200">{totalBoxes.toLocaleString()} boxes</span>
            </div>
            <div className="flex justify-between text-slate-400 border-t border-slate-800/60 pt-3">
              <span>Total Roll Count:</span>
              <span className="font-bold text-indigo-400 text-lg">{totalRolls.toLocaleString()} rolls</span>
            </div>
          </div>

          {/* Operational notes */}
          <div className="space-y-2 border-t border-slate-800/60 pt-4">
            <Label htmlFor="checkout-notes" className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
              <FileText className="w-3.5 h-3.5 text-indigo-400" />
              <span>Operational Notes / Instructions</span>
            </Label>
            <Textarea
              id="checkout-notes"
              placeholder="e.g. Please expedite manufacturing, custom packaging labels requests, shipping details..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="bg-slate-950 border-slate-800 text-slate-100 placeholder:text-slate-500 rounded-xl focus-visible:ring-indigo-600/50 min-h-24 resize-none text-xs"
            />
          </div>

          <Button
            onClick={handleCheckout}
            disabled={isPending}
            className="w-full bg-gradient-to-r from-indigo-600 to-indigo-700 hover:from-indigo-500 hover:to-indigo-600 text-white font-semibold rounded-xl py-3 shadow-lg shadow-indigo-600/20 flex items-center justify-center gap-2 border border-indigo-500/20 group transition-all duration-200 hover:scale-[1.01]"
          >
            {isPending ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Submitting Order Draft...</span>
              </>
            ) : (
              <>
                <span>Submit Order Draft</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform duration-200" />
              </>
            )}
          </Button>

          <p className="text-[10px] text-slate-500 text-center leading-relaxed">
            * Order submissions are set as **Draft** (Pending Approval). An administrator or salesperson will verify and approve the order before processing begins.
          </p>
        </div>
      </div>
    </div>
  );
}
