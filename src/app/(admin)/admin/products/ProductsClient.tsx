'use client';

import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import {
  Plus,
  Edit2,
  Search,
  CheckCircle2,
  AlertCircle,
  Power,
  Layers,
  Loader2,
  Package,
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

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
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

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
        showTemporarySuccess(`Product successfully ${product.is_active ? 'deactivated' : 'activated'}.`);
        router.refresh();
      } else {
        setErrorMsg(res.error || 'Failed to update product state.');
      }
    });
  };

  const showTemporarySuccess = (message: string) => {
    setSuccessMsg(message);
    setTimeout(() => setSuccessMsg(null), 3000);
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
        showTemporarySuccess(`Product successfully ${dialogMode === 'create' ? 'created' : 'updated'}.`);
        router.refresh();
      } else {
        setErrorMsg(res.error || 'An error occurred while saving.');
      }
    });
  };

  return (
    <div className="space-y-6">
      {/* Header section */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-slate-900/40 border border-slate-800 p-6 rounded-2xl backdrop-blur-md">
        <div>
          <h1 className="text-2xl font-bold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-indigo-200 via-white to-teal-200">
            Product Catalog
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Create and manage standardized B2B label configurations linked to parameter master entries.
          </p>
        </div>
        <Button
          onClick={openCreateDialog}
          className="bg-indigo-600 hover:bg-indigo-500 text-white font-medium shadow-md shadow-indigo-600/20 px-5 py-2.5 rounded-xl flex items-center gap-2 border border-indigo-500/30 transition-all duration-200 hover:scale-[1.02]"
        >
          <Plus className="w-4 h-4" />
          <span>Add Product Config</span>
        </Button>
      </div>

      {/* Success Notification */}
      {successMsg && (
        <div className="flex items-center gap-2 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 p-4 rounded-xl text-sm animate-in fade-in slide-in-from-top-2 duration-300">
          <CheckCircle2 className="w-5 h-5 flex-shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      {/* Products table container */}
      <div className="bg-slate-900/40 border border-slate-800 rounded-2xl backdrop-blur-md overflow-hidden">
        {/* Table Filters/Search */}
        <div className="border-b border-slate-800 px-6 py-4 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2 text-slate-400">
            <Package className="w-5 h-5 text-indigo-400" />
            <span className="text-sm font-semibold">
              Total Configs: {initialProducts.length}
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

        {/* Catalog Table */}
        <div className="overflow-x-auto">
          <Table>
            <TableHeader className="bg-slate-950/40 border-b border-slate-800">
              <TableRow className="border-slate-800 hover:bg-slate-950/10">
                <TableHead className="text-slate-400 font-semibold px-6 py-4">Material Details</TableHead>
                <TableHead className="text-slate-400 font-semibold px-6 py-4">Label Size</TableHead>
                <TableHead className="text-slate-400 font-semibold px-6 py-4">UPS</TableHead>
                <TableHead className="text-slate-400 font-semibold px-6 py-4">Core</TableHead>
                <TableHead className="text-slate-400 font-semibold px-6 py-4">Winding</TableHead>
                <TableHead className="text-slate-400 font-semibold px-6 py-4">Packaging Specification</TableHead>
                <TableHead className="text-slate-400 font-semibold px-6 py-4">Status</TableHead>
                <TableHead className="text-slate-400 font-semibold px-6 py-4 text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredProducts.length === 0 ? (
                <TableRow className="border-slate-800 hover:bg-transparent">
                  <TableCell colSpan={8} className="text-center py-12 text-slate-500 text-sm">
                    No label configurations found matching your search.
                  </TableCell>
                </TableRow>
              ) : (
                filteredProducts.map((product) => (
                  <TableRow key={product.id} className="border-slate-800 hover:bg-slate-900/20 group transition-colors duration-150">
                    <TableCell className="px-6 py-4 font-semibold text-slate-200">
                      <div>
                        {product.paper_types?.name}
                        <span className="text-slate-400 text-xs font-normal ml-1.5">
                          ({product.paper_colors?.name})
                        </span>
                      </div>
                    </TableCell>
                    <TableCell className="px-6 py-4 text-slate-300">
                      {product.label_sizes
                        ? `${product.label_sizes.width} x ${product.label_sizes.height} ${product.label_sizes.unit}`
                        : '—'}
                    </TableCell>
                    <TableCell className="px-6 py-4 text-slate-300">
                      {product.ups_masters ? `${product.ups_masters.value} UPS` : '—'}
                    </TableCell>
                    <TableCell className="px-6 py-4 text-slate-300">
                      {product.core_sizes
                        ? `${product.core_sizes.value} ${product.core_sizes.unit}`
                        : '—'}
                    </TableCell>
                    <TableCell className="px-6 py-4">
                      <span className={`inline-flex items-center px-2 py-0.5 rounded-md text-xs font-medium uppercase border ${
                        product.winding_type === 'out'
                          ? 'bg-blue-500/10 text-blue-400 border-blue-500/20'
                          : 'bg-amber-500/10 text-amber-400 border-amber-500/20'
                      }`}>
                        Winding {product.winding_type}
                      </span>
                    </TableCell>
                    <TableCell className="px-6 py-4 text-slate-400 text-xs">
                      <div className="space-y-0.5">
                        <p>{product.labels_per_roll.toLocaleString()} labels / roll</p>
                        <p>{product.rolls_per_box.toLocaleString()} rolls / box</p>
                      </div>
                    </TableCell>
                    <TableCell className="px-6 py-4">
                      <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                        product.is_active
                          ? 'bg-teal-500/10 text-teal-400 border border-teal-500/20'
                          : 'bg-rose-500/10 text-rose-400 border border-rose-500/20'
                      }`}>
                        <span className={`w-1.5 h-1.5 rounded-full ${product.is_active ? 'bg-teal-400' : 'bg-rose-400'}`} />
                        {product.is_active ? 'Active' : 'Inactive'}
                      </span>
                    </TableCell>
                    <TableCell className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => openEditDialog(product)}
                          className="h-8 w-8 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors duration-150"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => handleToggleActive(product)}
                          className={`h-8 w-8 rounded-lg transition-colors duration-150 ${
                            product.is_active
                              ? 'text-rose-400 hover:text-white hover:bg-rose-500/20'
                              : 'text-teal-400 hover:text-white hover:bg-teal-500/20'
                          }`}
                          title={product.is_active ? 'Deactivate product' : 'Activate product'}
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
      </div>

      {/* CRUD Product Modal */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="bg-slate-900 border border-slate-800 text-slate-100 max-w-lg rounded-2xl p-6 shadow-2xl">
          <DialogHeader>
            <DialogTitle className="text-lg font-bold text-white">
              {dialogMode === 'create' ? 'Create New' : 'Edit'} Label Configuration
            </DialogTitle>
            <DialogDescription className="text-xs text-slate-400">
              Set specifications to form standard product configurations. All fields are mandatory.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleFormSubmit} className="space-y-4 py-3">
            {errorMsg && (
              <div className="flex items-center gap-2 bg-rose-500/10 border border-rose-500/20 text-rose-400 p-3 rounded-xl text-xs">
                <AlertCircle className="w-4 h-4 flex-shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

            {/* Parameter selection fields */}
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label htmlFor="paper-type" className="text-xs font-semibold text-slate-300">
                  Paper Type (Material)
                </Label>
                <Select value={paperTypeId} onValueChange={(val) => setPaperTypeId(val || '')}>
                  <SelectTrigger id="paper-type" className="bg-slate-950 border-slate-800 text-slate-100 rounded-xl">
                    <SelectValue placeholder="Select paper type" />
                  </SelectTrigger>
                  <SelectContent className="bg-slate-950 border-slate-800 text-slate-100">
                    {paperTypes.map((t) => (
                      <SelectItem key={t.id} value={t.id}>{t.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="paper-color" className="text-xs font-semibold text-slate-300">
                  Paper Color
                </Label>
                <Select value={paperColorId} onValueChange={(val) => setPaperColorId(val || '')}>
                  <SelectTrigger id="paper-color" className="bg-slate-950 border-slate-800 text-slate-100 rounded-xl">
                    <SelectValue placeholder="Select paper color" />
                  </SelectTrigger>
                  <SelectContent className="bg-slate-950 border-slate-800 text-slate-100">
                    {paperColors.map((c) => (
                      <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-4">
              <div className="space-y-1.5">
                <Label htmlFor="label-size" className="text-xs font-semibold text-slate-300">
                  Label Size
                </Label>
                <Select value={labelSizeId} onValueChange={(val) => setLabelSizeId(val || '')}>
                  <SelectTrigger id="label-size" className="bg-slate-950 border-slate-800 text-slate-100 rounded-xl">
                    <SelectValue placeholder="Select size" />
                  </SelectTrigger>
                  <SelectContent className="bg-slate-950 border-slate-800 text-slate-100">
                    {labelSizes.map((s) => (
                      <SelectItem key={s.id} value={s.id}>
                        {s.width} x {s.height} {s.unit}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="ups-masters" className="text-xs font-semibold text-slate-300">
                  UPS
                </Label>
                <Select value={upsId} onValueChange={(val) => setUpsId(val || '')}>
                  <SelectTrigger id="ups-masters" className="bg-slate-950 border-slate-800 text-slate-100 rounded-xl">
                    <SelectValue placeholder="Select UPS" />
                  </SelectTrigger>
                  <SelectContent className="bg-slate-950 border-slate-800 text-slate-100">
                    {upsMasters.map((u) => (
                      <SelectItem key={u.id} value={u.id}>{u.value} UPS</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="core-size" className="text-xs font-semibold text-slate-300">
                  Core Size
                </Label>
                <Select value={coreSizeId} onValueChange={(val) => setCoreSizeId(val || '')}>
                  <SelectTrigger id="core-size" className="bg-slate-950 border-slate-800 text-slate-100 rounded-xl">
                    <SelectValue placeholder="Select core" />
                  </SelectTrigger>
                  <SelectContent className="bg-slate-950 border-slate-800 text-slate-100">
                    {coreSizes.map((s) => (
                      <SelectItem key={s.id} value={s.id}>{s.value} {s.unit}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-4">
              <div className="space-y-1.5">
                <Label htmlFor="winding-type" className="text-xs font-semibold text-slate-300">
                  Winding Type
                </Label>
                <Select value={windingType} onValueChange={(val) => setWindingType(val as 'in' | 'out')}>
                  <SelectTrigger id="winding-type" className="bg-slate-950 border-slate-800 text-slate-100 rounded-xl">
                    <SelectValue placeholder="Select winding" />
                  </SelectTrigger>
                  <SelectContent className="bg-slate-950 border-slate-800 text-slate-100">
                    <SelectItem value="out">Out (Standard)</SelectItem>
                    <SelectItem value="in">In</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="rolls-per-box" className="text-xs font-semibold text-slate-300">
                  Rolls per Box
                </Label>
                <Input
                  id="rolls-per-box"
                  type="number"
                  placeholder="e.g. 10, 20"
                  value={rollsPerBox}
                  onChange={(e) => setRollsPerBox(e.target.value)}
                  className="bg-slate-950 border-slate-800 text-slate-100 rounded-xl focus-visible:ring-indigo-600/50"
                  required
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="labels-per-roll" className="text-xs font-semibold text-slate-300">
                  Labels per Roll
                </Label>
                <Input
                  id="labels-per-roll"
                  type="number"
                  placeholder="e.g. 1000, 2000"
                  value={labelsPerRoll}
                  onChange={(e) => setLabelsPerRoll(e.target.value)}
                  className="bg-slate-950 border-slate-800 text-slate-100 rounded-xl focus-visible:ring-indigo-600/50"
                  required
                />
              </div>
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
