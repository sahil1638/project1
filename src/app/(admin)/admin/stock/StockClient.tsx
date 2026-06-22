'use client';

import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import {
  Search,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Layers,
  ArrowRightLeft,
} from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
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
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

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

  const openAdjustmentDialog = (product: ProductStockRecord) => {
    setSelectedProduct(product);
    setRollCountInput(product.stock?.roll_count.toString() || '0');
    setErrorMsg(null);
    setIsDialogOpen(true);
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (!selectedProduct) return;

    const count = parseInt(rollCountInput, 10);
    if (isNaN(count) || count < 0) {
      setErrorMsg('Roll count must be a non-negative integer.');
      return;
    }

    startTransition(async () => {
      const res = await updateStockAction(selectedProduct.id, count);
      if (res.success) {
        setIsDialogOpen(false);
        showTemporarySuccess(`Successfully adjusted stock for ${selectedProduct.paper_types?.name}.`);
        router.refresh();
      } else {
        setErrorMsg(res.error || 'Failed to update stock quantity.');
      }
    });
  };

  const showTemporarySuccess = (message: string) => {
    setSuccessMsg(message);
    setTimeout(() => setSuccessMsg(null), 3000);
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
      {/* Header section */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-slate-900/40 border border-slate-800 p-6 rounded-2xl backdrop-blur-md">
        <div>
          <h1 className="text-2xl font-bold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-indigo-200 via-white to-teal-200">
            Stock Management
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Monitor rolls inventory, check auto-derived box counts, and adjust stock quantities.
          </p>
        </div>
      </div>

      {/* Success Banner */}
      {successMsg && (
        <div className="flex items-center gap-2 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 p-4 rounded-xl text-sm animate-in fade-in slide-in-from-top-2 duration-300">
          <CheckCircle2 className="w-5 h-5 flex-shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      {/* Stock list container */}
      <div className="bg-slate-900/40 border border-slate-800 rounded-2xl backdrop-blur-md overflow-hidden">
        {/* Table Filters/Search */}
        <div className="border-b border-slate-800 px-6 py-4 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2 text-slate-400">
            <Layers className="w-5 h-5 text-teal-400" />
            <span className="text-sm font-semibold">
              Total Products Logged: {initialProductsStock.length}
            </span>
          </div>

          <div className="relative w-full sm:w-72">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
            <Input
              type="text"
              placeholder="Search by material, size..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 bg-slate-950/60 border-slate-800 text-slate-100 placeholder:text-slate-500 rounded-xl focus-visible:ring-indigo-600/50"
            />
          </div>
        </div>

        {/* Stock table */}
        <div className="overflow-x-auto">
          <Table>
            <TableHeader className="bg-slate-950/40 border-b border-slate-800">
              <TableRow className="border-slate-800 hover:bg-slate-950/10">
                <TableHead className="text-slate-400 font-semibold px-6 py-4">Material</TableHead>
                <TableHead className="text-slate-400 font-semibold px-6 py-4">Specifications</TableHead>
                <TableHead className="text-slate-400 font-semibold px-6 py-4">Box Config</TableHead>
                <TableHead className="text-slate-400 font-semibold px-6 py-4">Roll Count</TableHead>
                <TableHead className="text-slate-400 font-semibold px-6 py-4">Box Count (Derived)</TableHead>
                <TableHead className="text-slate-400 font-semibold px-6 py-4">Last Updated</TableHead>
                <TableHead className="text-slate-400 font-semibold px-6 py-4 text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredStock.length === 0 ? (
                <TableRow className="border-slate-800 hover:bg-transparent">
                  <TableCell colSpan={7} className="text-center py-12 text-slate-500 text-sm">
                    No matching stock items found.
                  </TableCell>
                </TableRow>
              ) : (
                filteredStock.map((item) => {
                  const rollCount = item.stock?.roll_count || 0;
                  const rollsPerBox = item.rolls_per_box;

                  return (
                    <TableRow key={item.id} className="border-slate-800 hover:bg-slate-900/20 group transition-colors duration-150">
                      <TableCell className="px-6 py-4 font-semibold text-slate-200">
                        <div>
                          {item.paper_types?.name}
                          <span className="text-slate-400 text-xs font-normal ml-1.5">
                            ({item.paper_colors?.name})
                          </span>
                        </div>
                      </TableCell>
                      <TableCell className="px-6 py-4 text-slate-300 text-xs">
                        <div className="space-y-0.5">
                          <p>{item.label_sizes ? `${item.label_sizes.width}x${item.label_sizes.height} ${item.label_sizes.unit}` : '—'} | {item.ups_masters?.value} UPS</p>
                          <p>{item.core_sizes ? `${item.core_sizes.value} ${item.core_sizes.unit}` : '—'} Core | Winding {item.winding_type}</p>
                        </div>
                      </TableCell>
                      <TableCell className="px-6 py-4 text-slate-400 text-xs">
                        {rollsPerBox.toLocaleString()} rolls / box
                      </TableCell>
                      <TableCell className="px-6 py-4 font-bold text-slate-100">
                        {rollCount.toLocaleString()} rolls
                      </TableCell>
                      <TableCell className="px-6 py-4 font-bold text-indigo-400">
                        {formatBoxCount(rollCount, rollsPerBox)}
                      </TableCell>
                      <TableCell className="px-6 py-4 text-slate-400 text-xs">
                        {item.stock ? (
                          <div className="space-y-0.5">
                            <p>
                              {new Date(item.stock.updated_at).toLocaleDateString(undefined, {
                                year: 'numeric',
                                month: 'short',
                                day: 'numeric',
                              })}
                            </p>
                            <p className="text-[10px] text-slate-500">
                              By {item.stock.profiles?.name || 'System'}
                            </p>
                          </div>
                        ) : (
                          'Not initialized'
                        )}
                      </TableCell>
                      <TableCell className="px-6 py-4 text-right">
                        <Button
                          variant="ghost"
                          onClick={() => openAdjustmentDialog(item)}
                          className="h-8 px-3 rounded-lg text-xs font-medium text-teal-400 hover:text-white hover:bg-teal-500/10 border border-teal-500/20 transition-all duration-150"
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
      </div>

      {/* Adjust Stock Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="bg-slate-900 border border-slate-800 text-slate-100 max-w-md rounded-2xl p-6 shadow-2xl">
          <DialogHeader>
            <DialogTitle className="text-lg font-bold text-white">
              Adjust Roll Inventory
            </DialogTitle>
            <DialogDescription className="text-xs text-slate-400">
              Update the current roll count for the label configuration below.
            </DialogDescription>
          </DialogHeader>

          {selectedProduct && (
            <form onSubmit={handleFormSubmit} className="space-y-4 py-3">
              {errorMsg && (
                <div className="flex items-center gap-2 bg-rose-500/10 border border-rose-500/20 text-rose-400 p-3 rounded-xl text-xs">
                  <AlertCircle className="w-4 h-4 flex-shrink-0" />
                  <span>{errorMsg}</span>
                </div>
              )}

              {/* Product specifications summary */}
              <div className="bg-slate-950/60 border border-slate-800/80 p-4 rounded-xl space-y-1.5">
                <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Product Config</p>
                <p className="text-sm font-semibold text-slate-200">
                  {selectedProduct.paper_types?.name} ({selectedProduct.paper_colors?.name})
                </p>
                <p className="text-xs text-slate-400">
                  {selectedProduct.label_sizes ? `${selectedProduct.label_sizes.width}x${selectedProduct.label_sizes.height} ${selectedProduct.label_sizes.unit}` : '—'} | {selectedProduct.core_sizes ? `${selectedProduct.core_sizes.value} ${selectedProduct.core_sizes.unit}` : '—'} Core
                </p>
                <p className="text-xs text-slate-500">
                  Packaging: {selectedProduct.rolls_per_box} rolls / box
                </p>
              </div>

              {/* Input field */}
              <div className="space-y-2">
                <Label htmlFor="roll-count" className="text-xs font-semibold text-slate-300">
                  Current Roll Quantity
                </Label>
                <Input
                  id="roll-count"
                  type="number"
                  placeholder="e.g. 50"
                  value={rollCountInput}
                  onChange={(e) => setRollCountInput(e.target.value)}
                  className="bg-slate-950 border-slate-800 text-slate-100 rounded-xl focus-visible:ring-indigo-600/50 text-lg font-bold"
                  required
                />
              </div>

              {/* Derived feedback */}
              <div className="flex justify-between items-center text-xs text-slate-400 border-t border-slate-800/60 pt-3">
                <span>Derived Box Count:</span>
                <span className="font-bold text-indigo-400 text-sm">
                  {getDerivedBoxes()}
                </span>
              </div>

              <DialogFooter className="pt-4 border-t border-slate-800">
                <Button
                  type="button"
                  variant="ghost"
                  onClick={() => setIsDialogOpen(false)}
                  className="rounded-xl border border-slate-800 text-slate-400 hover:text-white hover:bg-slate-800"
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={isPending}
                  className="bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl font-medium shadow-md shadow-indigo-600/10 min-w-28 flex items-center justify-center gap-2"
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
