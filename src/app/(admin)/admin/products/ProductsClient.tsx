'use client';

import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import {
  Plus,
  Edit2,
  Search,
  AlertCircle,
  Power,
  Layers,
  Loader2,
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
} from '@/components/ui/select';
import { Pagination, usePagination } from '@/components/ui/pagination';

import {
  createProductAction,
  updateProductAction,
  toggleProductActiveAction,
} from '@/features/products/actions';

interface MasterOption {
  id: string;
  name?: string;
  value?: number;
  width?: number;
  height?: number;
  unit?: string;
}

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

interface ProductsClientProps {
  initialProducts: ProductRecord[];
  paperTypes: MasterOption[];
  paperColors: MasterOption[];
  coreSizes: MasterOption[];
  labelSizes: MasterOption[];
  upsMasters: MasterOption[];
}

export function ProductsClient({
  initialProducts,
  paperTypes,
  paperColors,
  coreSizes,
  labelSizes,
  upsMasters,
}: ProductsClientProps) {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState('');
  const [isPending, startTransition] = useTransition();

  // Dialog State
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [dialogMode, setDialogMode] = useState<'create' | 'edit'>('create');
  const [selectedId, setSelectedId] = useState<string | null>(null);

  // Form State Fields
  const [paperTypeId, setPaperTypeId] = useState('');
  const [paperColorId, setPaperColorId] = useState('');
  const [labelSizeId, setLabelSizeId] = useState('');
  const [upsId, setUpsId] = useState('');
  const [coreSizeId, setCoreSizeId] = useState('');
  const [windingType, setWindingType] = useState<'in' | 'out'>('out');
  const [rollsPerBox, setRollsPerBox] = useState('');
  const [labelsPerRoll, setLabelsPerRoll] = useState('');

  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const toast = useToast();

  // Filter products by search query
  const filteredProducts = initialProducts.filter((product) => {
    const search = searchQuery.toLowerCase();
    const paperName = product.paper_types?.name.toLowerCase() || '';
    const colorName = product.paper_colors?.name.toLowerCase() || '';
    const sizeName = product.label_sizes
      ? `${product.label_sizes.width}x${product.label_sizes.height} ${product.label_sizes.unit}`.toLowerCase()
      : '';
    const coreName = product.core_sizes
      ? `${product.core_sizes.value} ${product.core_sizes.unit}`.toLowerCase()
      : '';

    return (
      paperName.includes(search) ||
      colorName.includes(search) ||
      sizeName.includes(search) ||
      coreName.includes(search) ||
      product.winding_type.includes(search)
    );
  });
  const {
    currentPage,
    pageSize,
    paginatedItems: paginatedProducts,
    resetPage,
    setPage,
  } = usePagination(filteredProducts);

  const openCreateDialog = () => {
    setDialogMode('create');
    setSelectedId(null);
    setPaperTypeId(paperTypes[0]?.id || '');
    setPaperColorId(paperColors[0]?.id || '');
    setLabelSizeId(labelSizes[0]?.id || '');
    setUpsId(upsMasters[0]?.id || '');
    setCoreSizeId(coreSizes[0]?.id || '');
    setWindingType('out');
    setRollsPerBox('');
    setLabelsPerRoll('');
    setErrorMsg(null);
    setIsDialogOpen(true);
  };

  const openEditDialog = (product: ProductRecord) => {
    setDialogMode('edit');
    setSelectedId(product.id);
    setPaperTypeId(product.paper_type_id);
    setPaperColorId(product.paper_color_id);
    setLabelSizeId(product.label_size_id);
    setUpsId(product.ups_id);
    setCoreSizeId(product.core_size_id);
    setWindingType(product.winding_type);
    setRollsPerBox(product.rolls_per_box.toString());
    setLabelsPerRoll(product.labels_per_roll.toString());
    setErrorMsg(null);
    setIsDialogOpen(true);
  };

  const handleToggleActive = (product: ProductRecord) => {
    startTransition(async () => {
      const res = await toggleProductActiveAction(product.id, !product.is_active);
      if (res.success) {
        toast.success(`Product successfully ${product.is_active ? 'deactivated' : 'activated'}.`, 'Product Updated');
        router.refresh();
      } else {
        setErrorMsg(res.error || 'Failed to update product state.');
      }
    });
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    // Validation
    if (!paperTypeId || !paperColorId || !labelSizeId || !upsId || !coreSizeId || !rollsPerBox || !labelsPerRoll) {
      setErrorMsg('All fields are required.');
      return;
    }

    const payload = {
      paper_type_id: paperTypeId,
      paper_color_id: paperColorId,
      label_size_id: labelSizeId,
      ups_id: upsId,
      core_size_id: coreSizeId,
      winding_type: windingType,
      rolls_per_box: parseInt(rollsPerBox, 10),
      labels_per_roll: parseInt(labelsPerRoll, 10),
    };

    startTransition(async () => {
      let res;
      if (dialogMode === 'create') {
        res = await createProductAction(payload);
      } else {
        res = await updateProductAction(selectedId!, payload);
      }

      if (res.success) {
        setIsDialogOpen(false);
        toast.success(`Product successfully ${dialogMode === 'create' ? 'created' : 'updated'}.`, 'Product Saved');
        router.refresh();
      } else {
        setErrorMsg(res.error || 'An error occurred while saving.');
      }
    });
  };

  const selectedPaperType = paperTypes.find((t) => t.id === paperTypeId);
  const selectedPaperColor = paperColors.find((c) => c.id === paperColorId);
  const selectedLabelSize = labelSizes.find((s) => s.id === labelSizeId);
  const selectedUps = upsMasters.find((u) => u.id === upsId);
  const selectedCoreSize = coreSizes.find((s) => s.id === coreSizeId);

  return (
    <div className="space-y-6">
      {/* Header section */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2">
        <Button
          onClick={openCreateDialog}
          className="bg-indigo-650 hover:bg-indigo-755 text-white font-medium shadow-[0_4px_12px_rgba(79,70,229,0.1)] px-5 py-2.5 rounded-xl flex items-center gap-2 transition-all duration-150 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Add Product Config</span>
        </Button>
      </div>

      {/* Products table container */}
      <div className="soft-card overflow-hidden">
        {/* Table Filters/Search */}
        <div className="border-b border-slate-100 px-6 py-4 flex flex-col sm:flex-row items-center justify-between gap-4 bg-slate-50/20">
          <div className="flex items-center gap-2 text-slate-600">
            <Layers className="w-5 h-5 text-indigo-550" />
            <span className="text-sm font-semibold text-slate-700">
              Total Configs: {initialProducts.length}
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
              className="pl-10 h-11 bg-white border-slate-200 text-slate-800 placeholder:text-slate-400 rounded-xl focus-visible:ring-indigo-650/30"
            />
          </div>
        </div>

        {/* Catalog Table */}
        <div className="overflow-x-auto">
          <Table>
            <TableHeader className="bg-slate-50/70 border-b border-slate-200/80">
              <TableRow className="border-slate-200 hover:bg-slate-50/10">
                <TableHead className="text-slate-650 font-bold px-6 py-4">Material Details</TableHead>
                <TableHead className="text-slate-650 font-bold px-6 py-4">Label Size</TableHead>
                <TableHead className="text-slate-650 font-bold px-6 py-4">UPS</TableHead>
                <TableHead className="text-slate-650 font-bold px-6 py-4">Core</TableHead>
                <TableHead className="text-slate-650 font-bold px-6 py-4">Winding</TableHead>
                <TableHead className="text-slate-650 font-bold px-6 py-4">Packaging Specification</TableHead>
                <TableHead className="text-slate-650 font-bold px-6 py-4">Status</TableHead>
                <TableHead className="text-slate-650 font-bold px-6 py-4 text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredProducts.length === 0 ? (
                <TableRow className="hover:bg-transparent">
                  <TableCell colSpan={8} className="text-center py-12 text-slate-400 text-sm">
                    No label configurations found matching your search.
                  </TableCell>
                </TableRow>
              ) : (
                paginatedProducts.map((product) => (
                  <TableRow key={product.id} className="border-slate-100 hover:bg-slate-50/60 group transition-colors duration-150">
                    <TableCell className="px-6 py-4 font-semibold text-slate-800">
                      <div>
                        {product.paper_types?.name}
                        <span className="text-slate-500 text-xs font-normal ml-1.5">
                          ({product.paper_colors?.name})
                        </span>
                      </div>
                    </TableCell>
                    <TableCell className="px-6 py-4 text-slate-650">
                      {product.label_sizes
                        ? `${product.label_sizes.width} x ${product.label_sizes.height} ${product.label_sizes.unit}`
                        : '—'}
                    </TableCell>
                    <TableCell className="px-6 py-4 text-slate-650">
                      {product.ups_masters ? `${product.ups_masters.value} UPS` : '—'}
                    </TableCell>
                    <TableCell className="px-6 py-4 text-slate-650">
                      {product.core_sizes
                        ? `${product.core_sizes.value} ${product.core_sizes.unit}`
                        : '—'}
                    </TableCell>
                    <TableCell className="px-6 py-4">
                      <span className={`inline-flex items-center px-2 py-0.5 rounded-md text-xs font-semibold uppercase border ${
                        product.winding_type === 'out'
                          ? 'bg-blue-50 text-blue-750 border-blue-200/80'
                          : 'bg-amber-50 text-amber-750 border-amber-200/80'
                      }`}>
                        Winding {product.winding_type}
                      </span>
                    </TableCell>
                    <TableCell className="px-6 py-4 text-slate-500 text-xs">
                      <div className="space-y-0.5">
                        <p>{product.labels_per_roll.toLocaleString()} labels / roll</p>
                        <p>{product.rolls_per_box.toLocaleString()} rolls / box</p>
                      </div>
                    </TableCell>
                    <TableCell className="px-6 py-4">
                      <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                        product.is_active
                          ? 'bg-teal-50 text-teal-700 border border-teal-200'
                          : 'bg-rose-50 text-rose-705 border border-rose-200'
                      }`}>
                        <span className={`w-1.5 h-1.5 rounded-full ${product.is_active ? 'bg-teal-500' : 'bg-rose-500'}`} />
                        {product.is_active ? 'Active' : 'Inactive'}
                      </span>
                    </TableCell>
                    <TableCell className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => openEditDialog(product)}
                          className="h-8 w-8 rounded-lg text-slate-405 hover:text-slate-800 hover:bg-slate-100 transition-colors duration-150 cursor-pointer"
                          data-tooltip="Edit"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => handleToggleActive(product)}
                          className={`h-8 w-8 rounded-lg transition-colors duration-150 cursor-pointer ${
                            product.is_active
                              ? 'text-rose-500 hover:text-rose-700 hover:bg-rose-50'
                              : 'text-teal-600 hover:text-teal-700 hover:bg-teal-50'
                          }`}
                          data-tooltip={product.is_active ? 'Deactivate' : 'Activate'}
                        >
                          <Power className="w-3.5 h-3.5" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
        <Pagination
          totalItems={filteredProducts.length}
          currentPage={currentPage}
          pageSize={pageSize}
          onPageChange={setPage}
        />
      </div>

      {/* CRUD Product Modal */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="bg-white border border-slate-200 text-slate-900 max-w-3xl rounded-2xl p-6 shadow-2xl">
          <DialogHeader>
            <DialogTitle className="text-lg font-bold text-slate-900 font-heading">
              {dialogMode === 'create' ? 'Create New' : 'Edit'} Label Configuration
            </DialogTitle>
          </DialogHeader>

          <form onSubmit={handleFormSubmit} className="space-y-6 py-3">
            {errorMsg && (
              <div className="flex items-center gap-2 bg-rose-50 border border-rose-200 text-rose-705 p-3 rounded-xl text-xs">
                <AlertCircle className="w-4 h-4 flex-shrink-0 text-rose-600" />
                <span>{errorMsg}</span>
              </div>
            )}

            {/* Parameter selection fields */}
            <div className="grid grid-cols-2 gap-x-6 gap-y-5">
              {/* Paper Type (Material) */}
              <div className="space-y-1.5">
                <Label htmlFor="paper-type" className="text-xs font-semibold text-slate-700">
                  Paper Type (Material)
                </Label>
                <Select value={paperTypeId} onValueChange={(val) => setPaperTypeId(val || '')}>
                  <SelectTrigger id="paper-type" size="lg" className="w-full bg-white border-slate-200 text-slate-805 rounded-xl">
                    <span className="truncate text-left flex-1">{selectedPaperType?.name || 'Select paper type'}</span>
                  </SelectTrigger>
                  <SelectContent className="bg-white border border-slate-200 text-slate-950">
                    {paperTypes.map((t) => (
                      <SelectItem key={t.id} value={t.id}>{t.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Paper Color */}
              <div className="space-y-1.5">
                <Label htmlFor="paper-color" className="text-xs font-semibold text-slate-700">
                  Paper Color
                </Label>
                <Select value={paperColorId} onValueChange={(val) => setPaperColorId(val || '')}>
                  <SelectTrigger id="paper-color" size="lg" className="w-full bg-white border-slate-200 text-slate-805 rounded-xl">
                    <span className="truncate text-left flex-1">{selectedPaperColor?.name || 'Select paper color'}</span>
                  </SelectTrigger>
                  <SelectContent className="bg-white border border-slate-200 text-slate-950">
                    {paperColors.map((c) => (
                      <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Label Size */}
              <div className="space-y-1.5">
                <Label htmlFor="label-size" className="text-xs font-semibold text-slate-700">
                  Label Size
                </Label>
                <Select value={labelSizeId} onValueChange={(val) => setLabelSizeId(val || '')}>
                  <SelectTrigger id="label-size" size="lg" className="w-full bg-white border-slate-200 text-slate-805 rounded-xl">
                    <span className="truncate text-left flex-1">
                      {selectedLabelSize
                        ? `${selectedLabelSize.width} x ${selectedLabelSize.height} ${selectedLabelSize.unit}`
                        : 'Select size'}
                    </span>
                  </SelectTrigger>
                  <SelectContent className="bg-white border border-slate-200 text-slate-950">
                    {labelSizes.map((s) => (
                      <SelectItem key={s.id} value={s.id}>
                        {s.width} x {s.height} {s.unit}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* UPS */}
              <div className="space-y-1.5">
                <Label htmlFor="ups-masters" className="text-xs font-semibold text-slate-700">
                  UPS
                </Label>
                <Select value={upsId} onValueChange={(val) => setUpsId(val || '')}>
                  <SelectTrigger id="ups-masters" size="lg" className="w-full bg-white border-slate-200 text-slate-805 rounded-xl">
                    <span className="truncate text-left flex-1">
                      {selectedUps ? `${selectedUps.value} UPS` : 'Select UPS'}
                    </span>
                  </SelectTrigger>
                  <SelectContent className="bg-white border border-slate-200 text-slate-950">
                    {upsMasters.map((u) => (
                      <SelectItem key={u.id} value={u.id}>{u.value} UPS</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Core Size */}
              <div className="space-y-1.5">
                <Label htmlFor="core-size" className="text-xs font-semibold text-slate-700">
                  Core Size
                </Label>
                <Select value={coreSizeId} onValueChange={(val) => setCoreSizeId(val || '')}>
                  <SelectTrigger id="core-size" size="lg" className="w-full bg-white border-slate-200 text-slate-805 rounded-xl">
                    <span className="truncate text-left flex-1">
                      {selectedCoreSize ? `${selectedCoreSize.value} ${selectedCoreSize.unit}` : 'Select core'}
                    </span>
                  </SelectTrigger>
                  <SelectContent className="bg-white border border-slate-200 text-slate-950">
                    {coreSizes.map((s) => (
                      <SelectItem key={s.id} value={s.id}>{s.value} {s.unit}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Winding Type */}
              <div className="space-y-1.5">
                <Label htmlFor="winding-type" className="text-xs font-semibold text-slate-700">
                  Winding Type
                </Label>
                <Select value={windingType} onValueChange={(val) => setWindingType(val as 'in' | 'out')}>
                  <SelectTrigger id="winding-type" size="lg" className="w-full bg-white border-slate-200 text-slate-805 rounded-xl">
                    <span className="truncate text-left flex-1">
                      {windingType === 'out' ? 'Out (Standard)' : windingType === 'in' ? 'In' : 'Select winding'}
                    </span>
                  </SelectTrigger>
                  <SelectContent className="bg-white border border-slate-200 text-slate-950">
                    <SelectItem value="out">Out (Standard)</SelectItem>
                    <SelectItem value="in">In</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Rolls per Box */}
              <div className="space-y-1.5">
                <Label htmlFor="rolls-per-box" className="text-xs font-semibold text-slate-700">
                  Rolls per Box
                </Label>
                <Input
                  id="rolls-per-box"
                  type="number"
                  placeholder="10, 20"
                  value={rollsPerBox}
                  onChange={(e) => setRollsPerBox(e.target.value)}
                  className="bg-white border-slate-200 text-slate-800 rounded-xl focus-visible:ring-indigo-650/30"
                  required
                />
              </div>

              {/* Labels per Roll */}
              <div className="space-y-1.5">
                <Label htmlFor="labels-per-roll" className="text-xs font-semibold text-slate-700">
                  Labels per Roll
                </Label>
                <Input
                  id="labels-per-roll"
                  type="number"
                  placeholder="1000, 2000"
                  value={labelsPerRoll}
                  onChange={(e) => setLabelsPerRoll(e.target.value)}
                  className="bg-white border-slate-200 text-slate-800 rounded-xl focus-visible:ring-indigo-650/30"
                  required
                />
              </div>
            </div>

            <DialogFooter className="pt-4 border-t border-slate-100">
              <Button
                type="button"
                variant="ghost"
                onClick={() => setIsDialogOpen(false)}
                className="rounded-xl border border-slate-200 text-slate-500 hover:text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={isPending}
                className="bg-indigo-650 hover:bg-indigo-755 text-white rounded-xl font-medium shadow-[0_4px_12px_rgba(79,70,229,0.1)] min-w-28 flex items-center justify-center gap-2 cursor-pointer"
              >
                {isPending ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Saving...</span>
                  </>
                ) : (
                  <span>Save Config</span>
                )}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
