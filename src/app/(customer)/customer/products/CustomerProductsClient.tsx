'use client';

import { useState, useTransition, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import {
  Search,
  Loader2,
  Package,
  ShoppingCart,
  ReloadIcon,
} from '@/components/icons';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { FilterCombobox } from '@/components/ui/filter-combobox';
import { addToCartAction } from '@/features/cart/actions';
import { useToast } from '@/components/ui/toast-provider';
import { Pagination, usePagination } from '@/components/ui/pagination';

interface ProductRecord {
  id: string;
  paper_type_id: string;
  paper_color_id: string;
  label_size_id: string;
  ups_id: string;
  core_size_id: string;
  winding_type: 'in' | 'out';
  rolls_per_box: number;
  labels_per_roll: number;
  is_active: boolean;
  created_at: string;
  paper_types?: { name: string } | null;
  paper_colors?: { name: string } | null;
  label_sizes?: { width: number; height: number; unit: string } | null;
  core_sizes?: { value: number; unit: string } | null;
  ups_masters?: { value: number } | null;
}

interface CustomerProductsClientProps {
  initialProducts: ProductRecord[];
}

export function CustomerProductsClient({ initialProducts }: CustomerProductsClientProps) {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState('');
  const [, startTransition] = useTransition();

  // Filter states
  const [filterMaterial, setFilterMaterial] = useState('all');
  const [filterColor, setFilterColor] = useState('all');
  const [filterUps, setFilterUps] = useState('all');
  const [filterWinding, setFilterWinding] = useState('all');

  // Derived unique filter options from products
  const materialOptions = useMemo(() =>
    [...new Set(initialProducts.map(p => p.paper_types?.name).filter(Boolean))] as string[],
    [initialProducts]
  );
  const colorOptions = useMemo(() =>
    [...new Set(initialProducts.map(p => p.paper_colors?.name).filter(Boolean))] as string[],
    [initialProducts]
  );
  const upsOptions = useMemo(() =>
    [...new Set(initialProducts.map(p => p.ups_masters?.value).filter((v): v is number => v != null))].sort((a, b) => a - b),
    [initialProducts]
  );

  // Quantity input states mapped by product ID
  const [quantities, setQuantities] = useState<Record<string, string>>({});
  // Loading states mapped by product ID (specifically for "adding" animations)
  const [addingId, setAddingId] = useState<string | null>(null);

  const toast = useToast();

  // Tolerance for fuzzy size matching (±mm)
  const SIZE_TOLERANCE = 5;

  // Filter products by search query and dropdowns
  const filteredProducts = initialProducts.filter((product) => {
    const search = searchQuery.trim().toLowerCase();

    const paperName = product.paper_types?.name.toLowerCase() || '';
    const colorName = product.paper_colors?.name.toLowerCase() || '';

    const width = product.label_sizes?.width ?? 0;
    const height = product.label_sizes?.height ?? 0;

    // Normal text search (material / color name)
    const textMatch =
      paperName.includes(search) ||
      colorName.includes(search);

    let sizeMatch = false;

    if (search) {
      // Single number — e.g. "100"
      const single = search.match(/^(\d+(?:\.\d+)?)$/);
      if (single) {
        const value = Number(single[1]);
        sizeMatch =
          Math.abs(width - value) <= SIZE_TOLERANCE ||
          Math.abs(height - value) <= SIZE_TOLERANCE;
      }

      // Pair — e.g. "75x100" or "75 x 100"
      const pair = search.match(/^(\d+(?:\.\d+)?)\s*x\s*(\d+(?:\.\d+)?)$/);
      if (pair) {
        const w = Number(pair[1]);
        const h = Number(pair[2]);
        sizeMatch =
          Math.abs(width - w) <= SIZE_TOLERANCE &&
          Math.abs(height - h) <= SIZE_TOLERANCE;
      }
    }

    if (search && !textMatch && !sizeMatch) return false;
    if (filterMaterial !== 'all' && product.paper_types?.name !== filterMaterial) return false;
    if (filterColor !== 'all' && product.paper_colors?.name !== filterColor) return false;
    if (filterUps !== 'all' && String(product.ups_masters?.value) !== filterUps) return false;
    if (filterWinding !== 'all' && product.winding_type !== filterWinding) return false;

    return true;
  });
  const {
    currentPage,
    pageSize,
    paginatedItems: paginatedProducts,
    resetPage,
    setPage,
  } = usePagination(filteredProducts);

  const getQuantity = (productId: string) => {
    return quantities[productId] ?? '1';
  };

  const handleQuantityChange = (productId: string, value: string) => {
    setQuantities((prev) => ({
      ...prev,
      [productId]: value,
    }));
  };

  const handleAddToCart = (product: ProductRecord) => {
    const qtyStr = getQuantity(product.id);
    const boxes = parseInt(qtyStr, 10);

    if (isNaN(boxes) || boxes <= 0) {
      toast.error('Please specify a positive number of boxes to add.', 'Invalid Quantity');
      return;
    }

    setAddingId(product.id);
    startTransition(async () => {
      const res = await addToCartAction(product.id, boxes);
      setAddingId(null);
      if (res.success) {
        toast.success(`Added ${boxes} box(es) of ${product.paper_types?.name} to your cart!`, 'Cart Updated');
        router.refresh();
      } else {
        toast.error(res.error || 'Failed to add item to cart.', 'Error');
      }
    });
  };
  return (
    <div className="space-y-6">
      {/* Header: search + filters */}
      <div className="flex flex-col sm:flex-row sm:items-center gap-3 flex-wrap">
        {/* Search */}
        <div className="relative w-full sm:w-72">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <Input
            type="text"
            placeholder="Search by size, material..."
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              resetPage();
            }}
            className="pl-10 h-11 bg-white border-slate-200 text-slate-800 placeholder:text-slate-400 rounded-xl focus-visible:ring-indigo-650/30"
          />
        </div>

        {/* Filters — pushed to right */}
        <div className="flex items-center gap-2 flex-wrap sm:ml-auto">
          {/* Material */}
          <FilterCombobox
            value={filterMaterial}
            onValueChange={(v) => { setFilterMaterial(v); resetPage(); }}
            options={materialOptions.map((m) => ({ value: m, label: m }))}
            allLabel="All Materials"
            className="w-40"
          />

          {/* Color */}
          <FilterCombobox
            value={filterColor}
            onValueChange={(v) => { setFilterColor(v); resetPage(); }}
            options={colorOptions.map((c) => ({ value: c, label: c }))}
            allLabel="All Colors"
            className="w-36"
          />

          {/* UPS */}
          <FilterCombobox
            value={filterUps}
            onValueChange={(v) => { setFilterUps(v); resetPage(); }}
            options={upsOptions.map((u) => ({ value: String(u), label: `${u} UPS` }))}
            allLabel="All UPS"
            className="w-32"
          />

          {/* Winding */}
          <FilterCombobox
            value={filterWinding}
            onValueChange={(v) => { setFilterWinding(v); resetPage(); }}
            options={[
              { value: 'in', label: 'Winding IN' },
              { value: 'out', label: 'Winding OUT' },
            ]}
            allLabel="All Windings"
            className="w-36"
          />

          {/* Clear filters — only shown when any filter is active */}
          {(filterMaterial !== 'all' || filterColor !== 'all' || filterUps !== 'all' || filterWinding !== 'all') && (
            <button
              type="button"
              onClick={() => {
                setFilterMaterial('all');
                setFilterColor('all');
                setFilterUps('all');
                setFilterWinding('all');
                resetPage();
              }}
              data-tooltip="Clear"
              className="h-11 w-12 flex items-center justify-center text-slate-800 hover:text-slate-900 hover:bg-slate-100 border border-slate-200 rounded-xl transition-colors cursor-pointer flex-shrink-0"
            >
              <ReloadIcon className="w-5 h-5" />
            </button>
          )}
        </div>
      </div>

      {/* Catalog Grid */}
      {filteredProducts.length === 0 ? (
        <div className="soft-card p-12 text-center text-slate-400">
          No configurations available matching your search parameters.
        </div>
      ) : (
        <div className="space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {paginatedProducts.map((product) => (
              <div
                key={product.id}
                className="soft-card flex flex-col overflow-hidden hover:scale-[1.01] hover:border-slate-300 hover:shadow-lg hover:shadow-slate-200/70 transition-all duration-300"
              >
                {/* Section 1 — Material + Color badges + Label Size */}
                <div className="px-5 pt-5 pb-3">
                  <div className="flex items-center justify-between mb-3">
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-indigo-50 text-indigo-700 border border-indigo-200/80">
                      {product.paper_types?.name}
                    </span>
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-slate-50 text-slate-700 border border-slate-200/80">
                      {product.paper_colors?.name}
                    </span>
                  </div>
                  <div className="flex items-end justify-between">
                    <h3 className="text-2xl font-bold text-slate-850 tracking-tight font-heading">
                      {product.label_sizes
                        ? `${product.label_sizes.width} × ${product.label_sizes.height} ${product.label_sizes.unit}`
                        : '—'}
                    </h3>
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
                    <span className="font-semibold text-slate-700 uppercase">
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
                <div className="border-t border-slate-100 px-5 py-4 space-y-2">
                  <Label className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">
                    Quantity (Boxes)
                  </Label>
                  <div className="flex items-center justify-between gap-3">
                    <input
                      type="number"
                      min="1"
                      value={getQuantity(product.id)}
                      onChange={(e) => handleQuantityChange(product.id, e.target.value)}
                      className="w-24 h-9 px-3 text-sm font-bold text-slate-800 bg-white border border-slate-200 rounded-xl outline-none focus:ring-[3px] focus:ring-indigo-650/30 [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
                    />
                    <span className="text-xs text-slate-500 font-medium text-right ml-auto">
                      Total:{' '}
                      <strong className="font-bold text-slate-800">
                        {((parseInt(getQuantity(product.id), 10) || 1) * product.rolls_per_box).toLocaleString()} Rolls
                      </strong>
                    </span>
                  </div>
                </div>

                {/* Section 5 — Add to Cart */}
                <div className="border-t border-slate-100 px-5 py-4 mt-auto">
                  <Button
                    onClick={() => handleAddToCart(product)}
                    disabled={addingId !== null}
                    className="w-full bg-indigo-650 hover:bg-indigo-755 text-white rounded-xl py-2.5 font-medium shadow-[0_4px_12px_rgba(79,70,229,0.1)] flex items-center justify-center gap-2 cursor-pointer"
                  >
                    {addingId === product.id ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>Adding to Cart...</span>
                      </>
                    ) : (
                      <>
                        <ShoppingCart className="w-4 h-4" />
                        <span>Add to Cart</span>
                      </>
                    )}
                  </Button>
                </div>
              </div>
            ))}
          </div>
          <Pagination
            totalItems={filteredProducts.length}
            currentPage={currentPage}
            pageSize={pageSize}
            onPageChange={setPage}
          />
        </div>
      )}
    </div>
  );
}
