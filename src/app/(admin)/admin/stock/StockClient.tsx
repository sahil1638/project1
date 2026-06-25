'use client';

import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import {
  Search,
  Loader2,
  Layers,
  ArrowRightLeft,
  Package,
} from '@/components/icons';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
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
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Pagination, usePagination } from '@/components/ui/pagination';

import { updateStockAction } from '@/features/products/actions';

interface ProductStockRecord {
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
  stock?: {
    roll_count: number;
    updated_at: string;
    profiles?: { name: string } | null;
  } | null;
  paper_types?: { name: string } | null;
  paper_colors?: { name: string } | null;
  label_sizes?: { width: number; height: number; unit: string } | null;
  core_sizes?: { value: number; unit: string } | null;
  ups_masters?: { value: number } | null;
}

interface StockClientProps {
  initialProductsStock: ProductStockRecord[];
}

export function StockClient({ initialProductsStock }: StockClientProps) {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState('');
  const [isPending, startTransition] = useTransition();

  // Dialog State
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<ProductStockRecord | null>(null);

  // Form State
  const [rollCountInput, setRollCountInput] = useState('');
  const toast = useToast();

  // Filter stock lists
  const filteredStock = initialProductsStock.filter((item) => {
    const search = searchQuery.toLowerCase();
    const paperName = item.paper_types?.name.toLowerCase() || '';
    const colorName = item.paper_colors?.name.toLowerCase() || '';
    const sizeName = item.label_sizes
      ? `${item.label_sizes.width}x${item.label_sizes.height} ${item.label_sizes.unit}`.toLowerCase()
      : '';
    const coreName = item.core_sizes
      ? `${item.core_sizes.value} ${item.core_sizes.unit}`.toLowerCase()
      : '';

    return (
      paperName.includes(search) ||
      colorName.includes(search) ||
      sizeName.includes(search) ||
      coreName.includes(search)
    );
  });
  const {
    currentPage,
    pageSize,
    paginatedItems: paginatedStock,
    resetPage,
    setPage,
  } = usePagination(filteredStock);

  const openAdjustmentDialog = (product: ProductStockRecord) => {
    setSelectedProduct(product);
    setRollCountInput(product.stock?.roll_count.toString() || '0');
    setIsDialogOpen(true);
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!selectedProduct) return;

    const count = parseInt(rollCountInput, 10);
    if (isNaN(count) || count < 0) {
      toast.error('Roll count must be a non-negative integer.');
      return;
    }

    startTransition(async () => {
      const res = await updateStockAction(selectedProduct.id, count);
      if (res.success) {
        setIsDialogOpen(false);
        toast.success(`Successfully adjusted stock for ${selectedProduct.paper_types?.name}.`, 'Stock Adjusted');
        router.refresh();
      } else {
        toast.error(res.error || 'Failed to update stock quantity.');
      }
    });
  };

  // Helper to format derived box count beautifully
  const formatBoxCount = (rollCount: number, rollsPerBox: number) => {
    const boxes = Math.floor(rollCount / rollsPerBox);
    const remainder = rollCount % rollsPerBox;
    if (remainder === 0) {
      return `${boxes.toLocaleString()} boxes`;
    }
    return `${boxes.toLocaleString()} boxes (+${remainder} rolls)`;
  };

  // Helper for derived box count in dialog
  const getDerivedBoxes = () => {
    if (!selectedProduct) return '';
    const count = parseInt(rollCountInput, 10);
    if (isNaN(count) || count < 0) return 'Invalid quantity';
    return formatBoxCount(count, selectedProduct.rolls_per_box);
  };

  return (
    <div className="space-y-6">
      {/* Stock list container */}
      <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
        {/* Table Filters/Search */}
        <div className="border-b border-slate-100 px-6 py-4 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2 text-slate-600">
            <Layers className="w-5 h-5 text-teal-650" />
            <span className="text-sm font-semibold">
              Total Products Logged: {initialProductsStock.length}
            </span>
          </div>

          <div className="relative w-full sm:w-72">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <Input
              type="text"
              placeholder="Search by material, size..."
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                resetPage();
              }}
              className="pl-10 h-11 bg-slate-50 border-slate-200 text-slate-800 placeholder:text-slate-400 rounded-xl focus-visible:ring-indigo-650/30"
            />
          </div>
        </div>

        {/* Stock table */}
        <div className="overflow-x-auto">
          <Table>
            <TableHeader className="bg-slate-50/70 border-b border-slate-200/80">
              <TableRow className="border-slate-200 hover:bg-slate-50/10">
                <TableHead className="text-slate-650 font-bold px-6 py-4">Material</TableHead>
                <TableHead className="text-slate-650 font-bold px-6 py-4">Specifications</TableHead>
                <TableHead className="text-slate-650 font-bold px-6 py-4">Box Config</TableHead>
                <TableHead className="text-slate-650 font-bold px-6 py-4">Roll Count</TableHead>
                <TableHead className="text-slate-650 font-bold px-6 py-4">Box Count (Derived)</TableHead>
                <TableHead className="text-slate-650 font-bold px-6 py-4">Last Updated</TableHead>
                <TableHead className="text-slate-650 font-bold px-6 py-4 text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredStock.length === 0 ? (
                <TableRow className="border-slate-100">
                  <TableCell colSpan={7} className="text-center py-12 text-slate-400 text-sm">
                    No matching stock items found.
                  </TableCell>
                </TableRow>
              ) : (
                paginatedStock.map((item) => {
                  const rollCount = item.stock?.roll_count || 0;
                  const rollsPerBox = item.rolls_per_box;

                  return (
                    <TableRow key={item.id} className="border-slate-100 hover:bg-slate-50/50 transition-colors">
                      <TableCell className="px-6 py-4 font-semibold text-slate-800">
                        <div>
                          {item.paper_types?.name}
                          <span className="text-slate-500 text-xs font-normal ml-1.5">
                            ({item.paper_colors?.name})
                          </span>
                        </div>
                      </TableCell>
                      <TableCell className="px-6 py-4 text-slate-600 text-xs">
                        <div className="space-y-0.5">
                          <p>{item.label_sizes ? `${item.label_sizes.width}x${item.label_sizes.height} ${item.label_sizes.unit}` : '—'} | {item.ups_masters?.value} UPS</p>
                          <p>{item.core_sizes ? `${item.core_sizes.value} ${item.core_sizes.unit}` : '—'} Core | Winding {item.winding_type}</p>
                        </div>
                      </TableCell>
                      <TableCell className="px-6 py-4 text-slate-500 text-xs">
                        {rollsPerBox.toLocaleString()} rolls / box
                      </TableCell>
                      <TableCell className="px-6 py-4 font-bold text-slate-800">
                        {rollCount.toLocaleString()} rolls
                      </TableCell>
                      <TableCell className="px-6 py-4 font-bold text-indigo-650">
                        {formatBoxCount(rollCount, rollsPerBox)}
                      </TableCell>
                      <TableCell className="px-6 py-4 text-slate-500 text-xs">
                        {item.stock ? (
                          <div className="space-y-0.5">
                            <p className="font-medium text-slate-700">
                              {new Date(item.stock.updated_at).toLocaleDateString('en-US', {
                                month: 'short',
                                day: 'numeric',
                                year: 'numeric',
                              })}
                            </p>
                            <p className="text-[10px] text-slate-400">
                              by {item.stock.profiles?.name || 'System'}
                            </p>
                          </div>
                        ) : (
                          <span className="text-slate-400">Never</span>
                        )}
                      </TableCell>
                      <TableCell className="px-6 py-4 text-right">
                        <Button
                          onClick={() => openAdjustmentDialog(item)}
                          className="h-8 px-3 rounded-lg text-xs font-semibold text-teal-650 bg-teal-50 border border-teal-100 hover:bg-teal-600 hover:text-white transition-all duration-150 cursor-pointer"
                        >
                          <ArrowRightLeft className="w-3.5 h-3.5 mr-1.5" />
                          <span>Adjust Stock</span>
                        </Button>
                      </TableCell>
                    </TableRow>
                  );
                })
              )}
            </TableBody>
          </Table>
        </div>
        <Pagination
          totalItems={filteredStock.length}
          currentPage={currentPage}
          pageSize={pageSize}
          onPageChange={setPage}
        />
      </div>

      {/* Adjust Stock Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="bg-white border border-slate-200 text-slate-800 max-w-md rounded-2xl p-6 shadow-2xl">
          <DialogHeader>
            <DialogTitle className="text-lg font-bold text-slate-850 font-heading">
              Adjust Roll Inventory
            </DialogTitle>
          </DialogHeader>

          {selectedProduct && (
            <form onSubmit={handleFormSubmit} className="space-y-4 py-3">
              {/* Product specifications summary */}
              <div className="bg-slate-50/50 border border-slate-200/80 p-5 rounded-2xl space-y-4">
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-indigo-50 text-indigo-700 border border-indigo-200/80">
                    {selectedProduct.paper_types?.name}
                  </span>
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-slate-100 text-slate-700 border border-slate-200/80">
                    {selectedProduct.paper_colors?.name}
                  </span>
                </div>

                <h3 className="text-xl font-bold text-slate-850 font-heading">
                  {selectedProduct.label_sizes
                    ? `${selectedProduct.label_sizes.width} x ${selectedProduct.label_sizes.height} ${selectedProduct.label_sizes.unit}`
                    : '—'}
                </h3>

                <div className="grid grid-cols-2 gap-y-3 gap-x-4 text-xs">
                  <div>
                    <span className="text-slate-400 block uppercase tracking-wider text-[10px] font-bold">UPS Layout</span>
                    <span className="font-semibold text-slate-700 mt-0.5 block">
                      {selectedProduct.ups_masters?.value || '—'} UPS
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-400 block uppercase tracking-wider text-[10px] font-bold">Core Size</span>
                    <span className="font-semibold text-slate-700 mt-0.5 block">
                      {selectedProduct.core_sizes ? `${selectedProduct.core_sizes.value} ${selectedProduct.core_sizes.unit}` : '—'}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-400 block uppercase tracking-wider text-[10px] font-bold">Winding Direction</span>
                    <span className="font-semibold text-slate-700 mt-0.5 block">
                      WINDING {selectedProduct.winding_type.toUpperCase()}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-400 block uppercase tracking-wider text-[10px] font-bold">Labels per Roll</span>
                    <span className="font-semibold text-slate-700 mt-0.5 block">
                      {selectedProduct.labels_per_roll.toLocaleString()}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-1.5 text-xs text-slate-600 border-t border-slate-100 pt-3">
                  <Package className="w-4 h-4 text-teal-600" />
                  <span>Packing: <strong className="font-semibold text-slate-700">{selectedProduct.rolls_per_box} rolls/box</strong></span>
                </div>
              </div>

              {/* Input field */}
              <div className="space-y-2">
                <Label htmlFor="roll-count" className="text-xs font-semibold text-slate-600 uppercase tracking-wider">
                  Current Roll Quantity
                </Label>
                <Input
                  id="roll-count"
                  type="number"
                  placeholder="50"
                  min="0"
                  value={rollCountInput}
                  onChange={(e) => setRollCountInput(e.target.value)}
                  className="bg-slate-50 border-slate-200 text-slate-800 placeholder-slate-400 rounded-xl focus-visible:ring-indigo-650/30 h-11 text-lg font-bold"
                  required
                />
              </div>

              {/* Derived feedback */}
              <div className="flex justify-between items-center text-xs text-slate-500 border-t border-slate-100 pt-3">
                <span>Derived Box Count:</span>
                <span className="font-bold text-indigo-655 text-sm">
                  {getDerivedBoxes()}
                </span>
              </div>

              <DialogFooter className="pt-4 border-t border-slate-100 gap-2 sm:gap-0">
                <Button
                  type="button"
                  variant="ghost"
                  onClick={() => setIsDialogOpen(false)}
                  className="rounded-xl border border-slate-200 text-slate-500 hover:text-slate-800 hover:bg-slate-50 cursor-pointer"
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={isPending}
                  className="bg-indigo-650 hover:bg-indigo-700 text-white rounded-xl font-medium shadow-[0_4px_12px_rgba(79,70,229,0.1)] min-w-28 flex items-center justify-center gap-2 cursor-pointer"
                >
                  {isPending ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Saving...</span>
                    </>
                  ) : (
                    <span>Adjust Stock</span>
                  )}
                </Button>
              </DialogFooter>
            </form>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
