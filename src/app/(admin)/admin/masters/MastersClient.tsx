'use client';

import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import {
  Plus,
  Edit2,
  Search,
  AlertCircle,
  Power,
  Palette,
  Loader2,
  Trash2,
  RulerHorizontal,
  Grid2x2,
  WindingGauge,
  CylinderRoll,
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
  Tabs,
  TabsList,
  TabsTrigger,
} from '@/components/ui/tabs';
import { ConfirmationDialog } from '@/components/ui/confirmation-dialog';

import {
  createMasterAction,
  updateMasterAction,
  toggleMasterActiveAction,
  deleteMasterAction,
} from '@/features/masters/actions';

interface MasterRecord {
  id: string;
  name?: string;
  value?: number;
  width?: number;
  height?: number;
  unit?: string;
  is_active: boolean;
  created_at: string;
}

interface MastersClientProps {
  initialPaperTypes: MasterRecord[];
  initialPaperColors: MasterRecord[];
  initialCoreSizes: MasterRecord[];
  initialLabelSizes: MasterRecord[];
  initialUpsMasters: MasterRecord[];
}

type TabType = 'paper_types' | 'paper_colors' | 'core_sizes' | 'label_sizes' | 'ups_masters';

export function MastersClient({
  initialPaperTypes,
  initialPaperColors,
  initialCoreSizes,
  initialLabelSizes,
  initialUpsMasters,
}: MastersClientProps) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<TabType>('paper_types');
  const [searchQuery, setSearchQuery] = useState('');
  const [isPending, startTransition] = useTransition();

  // Dialog state
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [dialogMode, setDialogMode] = useState<'create' | 'edit'>('create');
  const [selectedId, setSelectedId] = useState<string | null>(null);

  // Form states
  const [nameInput, setNameInput] = useState('');
  const [valueInput, setValueInput] = useState('');
  const [widthInput, setWidthInput] = useState('');
  const [heightInput, setHeightInput] = useState('');
  const [unitInput, setUnitInput] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const toast = useToast();

  // Custom confirmation dialog state
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [itemToDelete, setItemToDelete] = useState<MasterRecord | null>(null);

  // Determine current active list
  const getActiveList = () => {
    switch (activeTab) {
      case 'paper_types':
        return initialPaperTypes;
      case 'paper_colors':
        return initialPaperColors;
      case 'core_sizes':
        return initialCoreSizes;
      case 'label_sizes':
        return initialLabelSizes;
      case 'ups_masters':
        return initialUpsMasters;
      default:
        return [];
    }
  };

  const list = getActiveList();

  // Filtered list
  const filteredList = list.filter((item) => {
    const search = searchQuery.toLowerCase();
    if (activeTab === 'paper_types' || activeTab === 'paper_colors') {
      return item.name?.toLowerCase().includes(search);
    }
    if (activeTab === 'core_sizes') {
      return `${item.value} ${item.unit || ''}`.toLowerCase().includes(search);
    }
    if (activeTab === 'label_sizes') {
      return `${item.width}x${item.height} ${item.unit || ''}`.toLowerCase().includes(search);
    }
    if (activeTab === 'ups_masters') {
      return item.value?.toString().includes(search);
    }
    return true;
  });

  const getTabTitle = (tab: TabType) => {
    switch (tab) {
      case 'paper_types': return 'Paper Type';
      case 'paper_colors': return 'Paper Color';
      case 'core_sizes': return 'Core Size';
      case 'label_sizes': return 'Label Size';
      case 'ups_masters': return 'UPS Master';
    }
  };

  const openCreateDialog = () => {
    setDialogMode('create');
    setSelectedId(null);
    setNameInput('');
    setValueInput('');
    setWidthInput('');
    setHeightInput('');
    setUnitInput(activeTab === 'core_sizes' ? 'inch' : activeTab === 'label_sizes' ? 'mm' : '');
    setErrorMsg(null);
    setIsDialogOpen(true);
  };

  const openEditDialog = (item: MasterRecord) => {
    setDialogMode('edit');
    setSelectedId(item.id);
    setNameInput(item.name || '');
    setValueInput(item.value?.toString() || '');
    setWidthInput(item.width?.toString() || '');
    setHeightInput(item.height?.toString() || '');
    setUnitInput(item.unit || '');
    setErrorMsg(null);
    setIsDialogOpen(true);
  };

  const handleToggleActive = (item: MasterRecord) => {
    startTransition(async () => {
      const res = await toggleMasterActiveAction(activeTab, item.id, !item.is_active);
      if (res.success) {
        toast.success(`Successfully ${item.is_active ? 'disabled' : 'enabled'} parameter.`, 'Parameter Updated');
        router.refresh();
      } else {
        setErrorMsg(res.error || 'Failed to update parameter status.');
      }
    });
  };

  const handleDeleteClick = (item: MasterRecord) => {
    setItemToDelete(item);
    setIsDeleteDialogOpen(true);
  };

  const handleConfirmDelete = () => {
    if (!itemToDelete) return;
    const item = itemToDelete;
    setIsDeleteDialogOpen(false);

    const spec = activeTab === 'paper_types' || activeTab === 'paper_colors'
      ? (item.name || '')
      : activeTab === 'core_sizes'
      ? `${item.value} ${item.unit}`
      : activeTab === 'label_sizes'
      ? `${item.width}x${item.height} ${item.unit}`
      : `${item.value} UPS`;

    setErrorMsg(null);
    startTransition(async () => {
      const res = await deleteMasterAction(activeTab, item.id);
      if (res.success) {
        toast.success(`Successfully deleted parameter "${spec}".`, 'Parameter Deleted');
        router.refresh();
      } else {
        setErrorMsg(res.error || 'Failed to delete parameter.');
      }
    });
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    let payload: any = {};
    if (activeTab === 'paper_types' || activeTab === 'paper_colors') {
      if (!nameInput.trim()) {
        setErrorMsg('Name is required');
        return;
      }
      payload = { name: nameInput.trim() };
    } else if (activeTab === 'core_sizes') {
      if (!valueInput) {
        setErrorMsg('Value is required');
        return;
      }
      payload = { value: parseFloat(valueInput), unit: unitInput.trim() || 'inch' };
    } else if (activeTab === 'label_sizes') {
      if (!widthInput || !heightInput) {
        setErrorMsg('Width and Height are required');
        return;
      }
      payload = {
        width: parseFloat(widthInput),
        height: parseFloat(heightInput),
        unit: unitInput.trim() || 'mm',
      };
    } else if (activeTab === 'ups_masters') {
      if (!valueInput) {
        setErrorMsg('UPS value is required');
        return;
      }
      payload = { value: parseInt(valueInput, 10) };
    }

    startTransition(async () => {
      let res;
      if (dialogMode === 'create') {
        res = await createMasterAction(activeTab, payload);
      } else {
        res = await updateMasterAction(activeTab, selectedId!, payload);
      }

      if (res.success) {
        setIsDialogOpen(false);
        toast.success(`Parameter successfully ${dialogMode === 'create' ? 'created' : 'updated'}.`, 'Parameter Saved');
        router.refresh();
      } else {
        setErrorMsg(res.error || 'An error occurred while saving.');
      }
    });
  };

  return (
    <div className="space-y-6">
      {/* Header section */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-2">
        <Button
          onClick={openCreateDialog}
          className="bg-indigo-650 hover:bg-indigo-700 text-white font-medium shadow-[0_4px_12px_rgba(79,70,229,0.1)] px-5 py-2.5 rounded-xl flex items-center gap-2 border border-indigo-100/10 transition-colors duration-200 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Add {getTabTitle(activeTab)}</span>
        </Button>
      </div>

      {/* Main card */}
      <div className="soft-card overflow-hidden">
        {/* Navigation Tabs */}
        <div className="border-b border-slate-100 px-6 py-4 flex flex-col md:flex-row items-center justify-between gap-4">
          <Tabs
            value={activeTab}
            onValueChange={(val) => {
              setActiveTab(val as TabType);
              setSearchQuery('');
              setErrorMsg(null);
            }}
            className="w-full md:w-auto"
          >
            <TabsList className="bg-slate-100 border border-slate-200/60 p-1 rounded-xl">
              <TabsTrigger
                value="paper_types"
                className="rounded-lg text-xs font-semibold px-4 py-2 flex items-center gap-2 data-[state=active]:bg-white data-[state=active]:text-slate-800 data-[state=active]:shadow-sm text-slate-500 transition-all duration-200"
              >
                <CylinderRoll className="w-3.5 h-3.5" />
                <span>Paper Types</span>
              </TabsTrigger>
              <TabsTrigger
                value="paper_colors"
                className="rounded-lg text-xs font-semibold px-4 py-2 flex items-center gap-2 data-[state=active]:bg-white data-[state=active]:text-slate-800 data-[state=active]:shadow-sm text-slate-500 transition-all duration-200"
              >
                <Palette className="w-3.5 h-3.5" />
                <span>Paper Colors</span>
              </TabsTrigger>
              <TabsTrigger
                value="core_sizes"
                className="rounded-lg text-xs font-semibold px-4 py-2 flex items-center gap-2 data-[state=active]:bg-white data-[state=active]:text-slate-800 data-[state=active]:shadow-sm text-slate-500 transition-all duration-200"
              >
                <WindingGauge className="w-3.5 h-3.5" />
                <span>Core Sizes</span>
              </TabsTrigger>
              <TabsTrigger
                value="label_sizes"
                className="rounded-lg text-xs font-semibold px-4 py-2 flex items-center gap-2 data-[state=active]:bg-white data-[state=active]:text-slate-800 data-[state=active]:shadow-sm text-slate-500 transition-all duration-200"
              >
                <RulerHorizontal className="w-3.5 h-3.5" />
                <span>Label Sizes</span>
              </TabsTrigger>
              <TabsTrigger
                value="ups_masters"
                className="rounded-lg text-xs font-semibold px-4 py-2 flex items-center gap-2 data-[state=active]:bg-white data-[state=active]:text-slate-800 data-[state=active]:shadow-sm text-slate-500 transition-all duration-200"
              >
                <Grid2x2 className="w-3.5 h-3.5" />
                <span>UPS Masters</span>
              </TabsTrigger>
            </TabsList>
          </Tabs>

          {/* Search bar */}
          <div className="relative w-full md:w-72">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <Input
              type="text"
              placeholder={`Search ${getTabTitle(activeTab).toLowerCase()}s...`}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 h-11 bg-white border-slate-200 text-slate-855 placeholder:text-slate-400 rounded-xl focus-visible:ring-indigo-650/30"
            />
          </div>
        </div>

        {/* Parameter List Table */}
        <div className="overflow-x-auto">
          <Table>
            <TableHeader className="bg-slate-50/70 border-b border-slate-200/85">
              <TableRow className="border-slate-200 hover:bg-slate-50/10">
                <TableHead className="text-slate-650 font-bold px-6 py-4">
                  {activeTab === 'core_sizes' || activeTab === 'label_sizes' || activeTab === 'ups_masters'
                    ? 'Specification'
                    : 'Parameter Name'}
                </TableHead>
                <TableHead className="text-slate-650 font-bold px-6 py-4">Status</TableHead>
                <TableHead className="text-slate-650 font-bold px-6 py-4">Created Date</TableHead>
                <TableHead className="text-slate-650 font-bold px-6 py-4 text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredList.length === 0 ? (
                <TableRow className="border-slate-100 hover:bg-transparent">
                  <TableCell colSpan={4} className="text-center py-12 text-slate-400 text-sm">
                    No parameter masters found matching your search.
                  </TableCell>
                </TableRow>
              ) : (
                filteredList.map((item) => (
                  <TableRow key={item.id} className="border-slate-100 hover:bg-slate-50/60 group transition-colors duration-150">
                    <TableCell className="px-6 py-4 font-semibold text-slate-800 font-heading">
                      {activeTab === 'paper_types' || activeTab === 'paper_colors' ? (
                        item.name
                      ) : activeTab === 'core_sizes' ? (
                        `${item.value} ${item.unit}`
                      ) : activeTab === 'label_sizes' ? (
                        `${item.width} x ${item.height} ${item.unit}`
                      ) : (
                        `${item.value} UPS`
                      )}
                    </TableCell>
                    <TableCell className="px-6 py-4">
                      <span
                        className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-bold ${
                          item.is_active
                            ? 'bg-teal-50 text-teal-700 border border-teal-100'
                            : 'bg-rose-50 text-rose-700 border border-rose-100'
                        }`}
                      >
                        <span className={`w-1.5 h-1.5 rounded-full ${item.is_active ? 'bg-teal-500' : 'bg-rose-500'}`} />
                        {item.is_active ? 'Active' : 'Inactive'}
                      </span>
                    </TableCell>
                    <TableCell className="px-6 py-4 text-slate-500 text-xs font-medium">
                      {new Date(item.created_at).toLocaleDateString('en-IN', {
                        year: 'numeric',
                        month: 'short',
                        day: 'numeric',
                      })}
                    </TableCell>
                    <TableCell className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => openEditDialog(item)}
                          className="h-8 w-8 rounded-lg text-slate-405 hover:text-slate-800 hover:bg-slate-100 transition-colors duration-150 cursor-pointer"
                          data-tooltip="Edit"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => handleToggleActive(item)}
                          className={`h-8 w-8 rounded-lg transition-colors duration-150 cursor-pointer ${
                            item.is_active
                              ? 'text-rose-600 hover:text-rose-750 hover:bg-rose-50'
                              : 'text-teal-600 hover:text-teal-750 hover:bg-teal-50'
                          }`}
                          data-tooltip={item.is_active ? 'Deactivate' : 'Activate'}
                        >
                          <Power className="w-3.5 h-3.5" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => handleDeleteClick(item)}
                          className="h-8 w-8 rounded-lg text-rose-600 hover:text-rose-750 hover:bg-rose-50 cursor-pointer"
                          data-tooltip="Delete"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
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

      {/* CRUD Dialog Modal */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="bg-white border border-slate-200 text-slate-800 max-w-md rounded-2xl p-6 shadow-2xl">
          <DialogHeader>
            <DialogTitle className="text-lg font-bold text-slate-850 font-heading">
              {dialogMode === 'create' ? 'Add New' : 'Edit'} {getTabTitle(activeTab)}
            </DialogTitle>
          </DialogHeader>

          <form onSubmit={handleFormSubmit} className="space-y-4 py-4">
            {errorMsg && (
              <div className="flex items-center gap-2 bg-rose-50 border border-rose-100 text-rose-600 p-3 rounded-xl text-xs">
                <AlertCircle className="w-4 h-4 flex-shrink-0 text-rose-500" />
                <span>{errorMsg}</span>
              </div>
            )}

            {/* Render form fields based on active tab */}
            {(activeTab === 'paper_types' || activeTab === 'paper_colors') && (
              <div className="space-y-2">
                <Label htmlFor="param-name" className="text-xs font-semibold text-slate-600 uppercase tracking-wider">
                  Name
                </Label>
                <Input
                  id="param-name"
                  type="text"
                  placeholder="e.g. Chromo, White, Direct Thermal"
                  value={nameInput}
                  onChange={(e) => setNameInput(e.target.value)}
                  className="bg-slate-50/50 border-slate-200 text-slate-800 placeholder-slate-400 rounded-xl focus-visible:ring-indigo-650/30 h-11"
                  required
                />
              </div>
            )}

            {activeTab === 'core_sizes' && (
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="core-value" className="text-xs font-semibold text-slate-600 uppercase tracking-wider">
                    Value
                  </Label>
                  <Input
                    id="core-value"
                    type="number"
                    step="any"
                    placeholder="e.g. 1, 3"
                    value={valueInput}
                    onChange={(e) => setValueInput(e.target.value)}
                    className="bg-slate-50/50 border-slate-200 text-slate-800 placeholder-slate-400 rounded-xl focus-visible:ring-indigo-650/30 h-11"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="core-unit" className="text-xs font-semibold text-slate-600 uppercase tracking-wider">
                    Unit
                  </Label>
                  <Input
                    id="core-unit"
                    type="text"
                    placeholder="e.g. inch"
                    value={unitInput}
                    onChange={(e) => setUnitInput(e.target.value)}
                    className="bg-slate-50/50 border-slate-200 text-slate-800 placeholder-slate-400 rounded-xl focus-visible:ring-indigo-650/30 h-11"
                    required
                  />
                </div>
              </div>
            )}

            {activeTab === 'label_sizes' && (
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="label-width" className="text-xs font-semibold text-slate-600 uppercase tracking-wider">
                      Width
                    </Label>
                    <Input
                      id="label-width"
                      type="number"
                      step="any"
                      placeholder="Width (e.g. 100)"
                      value={widthInput}
                      onChange={(e) => setWidthInput(e.target.value)}
                      className="bg-slate-50/50 border-slate-200 text-slate-800 placeholder-slate-400 rounded-xl focus-visible:ring-indigo-650/30 h-11"
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="label-height" className="text-xs font-semibold text-slate-600 uppercase tracking-wider">
                      Height
                    </Label>
                    <Input
                      id="label-height"
                      type="number"
                      step="any"
                      placeholder="Height (e.g. 150)"
                      value={heightInput}
                      onChange={(e) => setHeightInput(e.target.value)}
                      className="bg-slate-50/50 border-slate-200 text-slate-800 placeholder-slate-400 rounded-xl focus-visible:ring-indigo-650/30 h-11"
                      required
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="label-unit" className="text-xs font-semibold text-slate-600 uppercase tracking-wider">
                    Unit
                  </Label>
                  <Input
                    id="label-unit"
                    type="text"
                    placeholder="e.g. mm"
                    value={unitInput}
                    onChange={(e) => setUnitInput(e.target.value)}
                    className="bg-slate-50/50 border-slate-200 text-slate-800 placeholder-slate-400 rounded-xl focus-visible:ring-indigo-650/30 h-11"
                    required
                  />
                </div>
              </div>
            )}

            {activeTab === 'ups_masters' && (
              <div className="space-y-2">
                <Label htmlFor="ups-value" className="text-xs font-semibold text-slate-600 uppercase tracking-wider">
                  UPS Value
                </Label>
                <Input
                  id="ups-value"
                  type="number"
                  placeholder="e.g. 1, 2, 4"
                  value={valueInput}
                  onChange={(e) => setValueInput(e.target.value)}
                  className="bg-slate-50/50 border-slate-200 text-slate-800 placeholder-slate-400 rounded-xl focus-visible:ring-indigo-650/30 h-11"
                  required
                />
              </div>
            )}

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
                  <span>Save</span>
                )}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <ConfirmationDialog
        open={isDeleteDialogOpen}
        onOpenChange={setIsDeleteDialogOpen}
        title="Delete Parameter"
        description={`Are you sure you want to permanently delete "${
          itemToDelete
            ? activeTab === 'paper_types' || activeTab === 'paper_colors'
              ? (itemToDelete.name || '')
              : activeTab === 'core_sizes'
              ? `${itemToDelete.value} ${itemToDelete.unit}`
              : activeTab === 'label_sizes'
              ? `${itemToDelete.width}x${itemToDelete.height} ${itemToDelete.unit}`
              : `${itemToDelete.value} UPS`
            : ''
        }"?`}
        confirmText="Delete"
        cancelText="Keep"
        onConfirm={handleConfirmDelete}
        variant="danger"
        isPending={isPending}
      />
    </div>
  );
}
