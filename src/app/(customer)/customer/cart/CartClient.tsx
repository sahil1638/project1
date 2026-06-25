'use client';

import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  Trash2,
  AlertCircle,
  Loader2,
  ShoppingCart,
  ArrowRight,
  Package,
  FileText,
  FileCheck2,
} from '@/components/icons';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/components/ui/toast-provider';
import { Pagination, usePagination } from '@/components/ui/pagination';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';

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

  const [notes, setNotes] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const toast = useToast();

  const totalBoxes = initialCartItems.reduce((acc, item) => acc + item.boxes_required, 0);
  const totalRolls = initialCartItems.reduce(
    (acc, item) => acc + item.boxes_required * (item.products?.rolls_per_box || 0),
    0
  );

  const {
    currentPage,
    pageSize,
    paginatedItems: paginatedCartItems,
    setPage,
  } = usePagination(initialCartItems);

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
        toast.success(`Removed ${name} configuration from your cart.`, 'Item Removed');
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
        setIsModalOpen(false);
        toast.success('Your order request has been submitted successfully!', 'Order Placed');
        setTimeout(() => router.push('/customer/orders'), 1000);
      } else {
        setErrorMsg(res.error || 'Checkout failed.');
      }
    });
  };

  if (initialCartItems.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16 px-4 soft-card max-w-xl mx-auto space-y-6">
        <div className="w-16 h-16 rounded-full bg-slate-50 flex items-center justify-center border border-slate-150">
          <ShoppingCart className="w-8 h-8 text-slate-400" />
        </div>
        <div className="text-center space-y-2">
          <h2 className="text-xl font-bold text-slate-800 font-heading">Your Cart is Empty</h2>
        </div>
        <Link href="/customer/products">
          <Button className="bg-indigo-650 hover:bg-indigo-755 text-white font-medium rounded-xl px-6 cursor-pointer">
            Browse Label Catalog
          </Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">

      {errorMsg && (
        <div className="flex items-center gap-2 bg-rose-50 border border-rose-200 text-rose-705 p-4 rounded-xl text-sm animate-in fade-in slide-in-from-top-2 duration-300">
          <AlertCircle className="w-5 h-5 flex-shrink-0 text-rose-600" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Cart items grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {paginatedCartItems.map((item) => {
          const product = item.products;
          if (!product) return null;

          const paperName = product.paper_types?.name || 'Label Material';
          const colorName = product.paper_colors?.name || 'Color';
          const sizeName = product.label_sizes
            ? `${product.label_sizes.width} × ${product.label_sizes.height} ${product.label_sizes.unit}`
            : '—';
          const totalItemRolls = item.boxes_required * product.rolls_per_box;

          return (
            <article
              key={item.id}
              className="soft-card flex flex-col overflow-hidden hover:shadow-lg hover:shadow-slate-200/70 hover:border-slate-300 transition-all duration-300"
            >
              {/* Section 1 — Badges + size + rolls/box */}
              <div className="px-5 pt-5 pb-3">
                <div className="flex items-center justify-between mb-3">
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-indigo-50 text-indigo-700 border border-indigo-200/80">
                    {paperName}
                  </span>
                  <div className="flex items-center gap-2">
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-slate-50 text-slate-700 border border-slate-200/80">
                      {colorName}
                    </span>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => handleRemoveItem(item.id, paperName)}
                      aria-label={`Remove ${paperName} from cart`}
                      className="h-7 w-7 rounded-lg text-rose-500 hover:text-rose-700 hover:bg-rose-50 transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </Button>
                  </div>
                </div>
                <div className="flex items-end justify-between">
                  <h2 className="text-2xl font-bold text-slate-850 tracking-tight font-heading">
                    {sizeName}
                  </h2>
                  <div className="flex items-center gap-1.5 text-xs text-slate-600 pb-0.5">
                    <Package className="w-3.5 h-3.5 text-teal-600 flex-shrink-0" />
                    <span><strong className="font-bold text-slate-800">{product.rolls_per_box}</strong> rolls/box</span>
                  </div>
                </div>
              </div>

              {/* Section 2 — Spec grid */}
              <div className="border-t border-slate-100 px-5 py-4 grid grid-cols-2 gap-y-3 gap-x-4 text-xs">
                <div>
                  <span className="text-slate-400 block mb-0.5">UPS Layout</span>
                  <span className="font-semibold text-slate-700">
                    {product.ups_masters ? `${product.ups_masters.value} UPS` : '—'}
                  </span>
                </div>
                <div>
                  <span className="text-slate-400 block mb-0.5">Core Size</span>
                  <span className="font-semibold text-slate-700">
                    {product.core_sizes ? `${product.core_sizes.value} ${product.core_sizes.unit}` : '—'}
                  </span>
                </div>
                <div>
                  <span className="text-slate-400 block mb-0.5">Winding</span>
                  <span className="font-semibold text-slate-700">
                    {product.winding_type === 'out' ? 'Out (Standard)' : 'In'}
                  </span>
                </div>
                <div>
                  <span className="text-slate-400 block mb-0.5">Labels / Roll</span>
                  <span className="font-semibold text-slate-700">
                    {product.labels_per_roll.toLocaleString()}
                  </span>
                </div>
              </div>

              {/* Section 3 — Quantity + total */}
              <div className="border-t border-slate-100 px-5 py-4 space-y-2 mt-auto">
                <Label htmlFor={`cart-boxes-${item.id}`} className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">
                  Quantity (Boxes)
                </Label>
                <div className="flex items-center justify-between gap-3">
                  <div className="relative">
                    <Input
                      id={`cart-boxes-${item.id}`}
                      type="number"
                      min="1"
                      value={item.boxes_required}
                      onChange={(e) => handleUpdateQuantity(item.id, e.target.value)}
                      disabled={updatingId === item.id}
                      className="w-24 h-9 bg-white border-slate-200 text-slate-800 rounded-xl focus-visible:ring-indigo-650/30 font-bold [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
                    />
                    {updatingId === item.id && (
                      <Loader2 className="absolute right-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400 animate-spin" />
                    )}
                  </div>
                  <span className="text-xs text-slate-500 font-medium text-right ml-auto">
                    Total:{' '}
                    <strong className="font-bold text-slate-800">
                      {totalItemRolls.toLocaleString()} Rolls
                    </strong>
                  </span>
                </div>
              </div>
            </article>
          );
        })}
      </div>

      {/* Pagination */}
      <Pagination
        totalItems={initialCartItems.length}
        currentPage={currentPage}
        pageSize={pageSize}
        onPageChange={setPage}
      />

      {/* Submit Order button — sticky bottom-right */}
      <div className="fixed bottom-6 right-6 z-40">
        <Button
          onClick={() => setIsModalOpen(true)}
          className="bg-indigo-650 hover:bg-indigo-755 text-white font-semibold rounded-xl px-6 py-3.5 shadow-[0_8px_24px_rgba(79,70,229,0.25)] flex items-center gap-2 cursor-pointer group transition-all duration-200 hover:scale-[1.03]"
        >
          <FileCheck2 className="w-4 h-4" />
          <span>Submit Order Draft</span>
          <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform duration-200" />
        </Button>
      </div>

      {/* Order Summary + Confirm Modal */}
      <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
        <DialogContent className="bg-white border border-slate-200 text-slate-800 max-w-md rounded-2xl p-6 shadow-2xl">
          <DialogHeader>
            <DialogTitle className="text-lg font-bold text-slate-850 font-heading flex items-center gap-2">
              <Package className="w-5 h-5 text-indigo-650" />
              Order Summary
            </DialogTitle>
          </DialogHeader>

          <div className="py-2 space-y-4">
            {/* Summary rows */}
            <div className="space-y-3 text-sm bg-slate-50/60 rounded-xl p-4 border border-slate-100">
              <div className="flex justify-between text-slate-500">
                <span>Total Configurations</span>
                <span className="font-semibold text-slate-800">{initialCartItems.length}</span>
              </div>
              <div className="flex justify-between text-slate-500">
                <span>Total Boxes</span>
                <span className="font-semibold text-slate-800">{totalBoxes.toLocaleString()}</span>
              </div>
              <div className="flex justify-between border-t border-slate-200 pt-3 text-slate-700">
                <span className="font-medium">Total Rolls</span>
                <span className="font-bold text-indigo-650 text-base">{totalRolls.toLocaleString()}</span>
              </div>
            </div>

            {/* Notes */}
            <div className="space-y-2">
              <Label htmlFor="checkout-notes" className="text-xs font-semibold text-slate-600 flex items-center gap-1.5">
                <FileText className="w-3.5 h-3.5 text-indigo-650" />
                <span>Operational Notes (optional)</span>
              </Label>
              <Textarea
                id="checkout-notes"
                placeholder="Expedite requests, packaging notes, shipping details..."
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="bg-slate-50/50 border-slate-200 text-slate-800 placeholder:text-slate-400 rounded-xl focus-visible:ring-indigo-650/30 min-h-24 resize-none text-xs"
              />
            </div>

            {errorMsg && (
              <div className="flex items-center gap-2 bg-rose-50 border border-rose-100 text-rose-600 p-3 rounded-xl text-xs">
                <AlertCircle className="w-4 h-4 flex-shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}
          </div>

          <DialogFooter className="gap-2 sm:gap-0 pt-2 border-t border-slate-100">
            <Button
              type="button"
              variant="ghost"
              onClick={() => setIsModalOpen(false)}
              className="rounded-xl border border-slate-200 text-slate-500 hover:text-slate-800 hover:bg-slate-50 cursor-pointer"
            >
              Cancel
            </Button>
            <Button
              onClick={handleCheckout}
              disabled={isPending}
              className="bg-indigo-650 hover:bg-indigo-700 text-white rounded-xl font-medium shadow-[0_4px_12px_rgba(79,70,229,0.1)] min-w-36 flex items-center justify-center gap-2 cursor-pointer"
            >
              {isPending ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Submitting...</span>
                </>
              ) : (
                <>
                  <span>Confirm Order</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

    </div>
  );
}
