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
  Palette,
  Maximize2,
  Minimize2,
  Hash,
  Loader2,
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
  Tabs,
  TabsList,
  TabsTrigger,
} from '@/components/ui/tabs';

import {
  createMasterAction,
  updateMasterAction,
  toggleMasterActiveAction,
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
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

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
        showTemporarySuccess(`Successfully ${item.is_active ? 'disabled' : 'enabled'} parameter.`);
        router.refresh();
      } else {
        setErrorMsg(res.error || 'Failed to update parameter status.');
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
        showTemporarySuccess(`Parameter successfully ${dialogMode === 'create' ? 'created' : 'updated'}.`);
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
            Masters Parameters
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Configure baseline master metrics for label sizes, materials, cores, colors, and UPS settings.
          </p>
        </div>
        <Button
          onClick={openCreateDialog}
          className="bg-indigo-600 hover:bg-indigo-500 text-white font-medium shadow-md shadow-indigo-600/20 px-5 py-2.5 rounded-xl flex items-center gap-2 border border-indigo-500/30 transition-all duration-200 hover:scale-[1.02]"
        >
          <Plus className="w-4 h-4" />
          <span>Add {getTabTitle(activeTab)}</span>
        </Button>
      </div>

      {/* Success Notification Bar */}
      {successMsg && (
        <div className="flex items-center gap-2 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 p-4 rounded-xl text-sm animate-in fade-in slide-in-from-top-2 duration-300">
          <CheckCircle2 className="w-5 h-5 flex-shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      {/* Main card */}
      <div className="bg-slate-900/40 border border-slate-800 rounded-2xl backdrop-blur-md overflow-hidden">
        {/* Navigation Tabs */}
        <div className="border-b border-slate-800 px-6 py-4 flex flex-col md:flex-row items-center justify-between gap-4">
          <Tabs
            value={activeTab}
            onValueChange={(val) => {
              setActiveTab(val as TabType);
              setSearchQuery('');
              setErrorMsg(null);
            }}
            className="w-full md:w-auto"
          >
            <TabsList className="bg-slate-950/80 border border-slate-800 p-1 rounded-xl">
              <TabsTrigger
                value="paper_types"
                className="rounded-lg text-xs font-semibold px-4 py-2 flex items-center gap-2 data-[state=active]:bg-indigo-600 data-[state=active]:text-white transition-all duration-200"
              >
                <Layers className="w-3.5 h-3.5" />
                <span>Paper Types</span>
              </TabsTrigger>
              <TabsTrigger
                value="paper_colors"
                className="rounded-lg text-xs font-semibold px-4 py-2 flex items-center gap-2 data-[state=active]:bg-indigo-600 data-[state=active]:text-white transition-all duration-200"
              >
                <Palette className="w-3.5 h-3.5" />
                <span>Paper Colors</span>
              </TabsTrigger>
              <TabsTrigger
                value="core_sizes"
                className="rounded-lg text-xs font-semibold px-4 py-2 flex items-center gap-2 data-[state=active]:bg-indigo-600 data-[state=active]:text-white transition-all duration-200"
              >
                <Minimize2 className="w-3.5 h-3.5" />
                <span>Core Sizes</span>
              </TabsTrigger>
              <TabsTrigger
                value="label_sizes"
                className="rounded-lg text-xs font-semibold px-4 py-2 flex items-center gap-2 data-[state=active]:bg-indigo-600 data-[state=active]:text-white transition-all duration-200"
              >
                <Maximize2 className="w-3.5 h-3.5" />
                <span>Label Sizes</span>
              </TabsTrigger>
              <TabsTrigger
                value="ups_masters"
                className="rounded-lg text-xs font-semibold px-4 py-2 flex items-center gap-2 data-[state=active]:bg-indigo-600 data-[state=active]:text-white transition-all duration-200"
              >
                <Hash className="w-3.5 h-3.5" />
                <span>UPS Masters</span>
              </TabsTrigger>
            </TabsList>
          </Tabs>

          {/* Search bar */}
          <div className="relative w-full md:w-72">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
            <Input
              type="text"
              placeholder={`Search ${getTabTitle(activeTab).toLowerCase()}s...`}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 bg-slate-950/60 border-slate-800 text-slate-100 placeholder:text-slate-500 rounded-xl focus-visible:ring-indigo-600/50"
            />
          </div>
        </div>

        {/* Parameter List Table */}
        <div className="overflow-x-auto">
          <Table>
            <TableHeader className="bg-slate-950/40 border-b border-slate-800">
              <TableRow className="border-slate-800 hover:bg-slate-950/10">
                <TableHead className="text-slate-400 font-semibold px-6 py-4">
                  {activeTab === 'core_sizes' || activeTab === 'label_sizes' || activeTab === 'ups_masters'
                    ? 'Specification'
                    : 'Parameter Name'}
                </TableHead>
                <TableHead className="text-slate-400 font-semibold px-6 py-4">Status</TableHead>
                <TableHead className="text-slate-400 font-semibold px-6 py-4">Created Date</TableHead>
                <TableHead className="text-slate-400 font-semibold px-6 py-4 text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredList.length === 0 ? (
                <TableRow className="border-slate-800 hover:bg-transparent">
                  <TableCell colSpan={4} className="text-center py-12 text-slate-500 text-sm">
                    No parameter masters found matching your search.
                  </TableCell>
                </TableRow>
              ) : (
                filteredList.map((item) => (
                  <TableRow key={item.id} className="border-slate-800 hover:bg-slate-900/20 group transition-colors duration-150">
                    <TableCell className="px-6 py-4 font-medium text-slate-200">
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
                        className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                          item.is_active
                            ? 'bg-teal-500/10 text-teal-400 border border-teal-500/20'
                            : 'bg-rose-500/10 text-rose-400 border border-rose-500/20'
                        }`}
                      >
                        <span className={`w-1.5 h-1.5 rounded-full ${item.is_active ? 'bg-teal-400' : 'bg-rose-400'}`} />
                        {item.is_active ? 'Active' : 'Inactive'}
                      </span>
                    </TableCell>
                    <TableCell className="px-6 py-4 text-slate-400 text-xs">
                      {new Date(item.created_at).toLocaleDateString(undefined, {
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
                          className="h-8 w-8 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors duration-150"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => handleToggleActive(item)}
                          className={`h-8 w-8 rounded-lg transition-colors duration-150 ${
                            item.is_active
                              ? 'text-rose-400 hover:text-white hover:bg-rose-500/20'
                              : 'text-teal-400 hover:text-white hover:bg-teal-500/20'
                          }`}
                          title={item.is_active ? 'Deactivate parameter' : 'Activate parameter'}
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

      {/* CRUD Dialog Modal */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="bg-slate-900 border border-slate-800 text-slate-100 max-w-md rounded-2xl p-6 shadow-2xl">
          <DialogHeader>
            <DialogTitle className="text-lg font-bold text-white">
              {dialogMode === 'create' ? 'Add New' : 'Edit'} {getTabTitle(activeTab)}
            </DialogTitle>
            <DialogDescription className="text-xs text-slate-400">
              Input specifications below. Parameter values must be unique.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleFormSubmit} className="space-y-4 py-4">
            {errorMsg && (
              <div className="flex items-center gap-2 bg-rose-500/10 border border-rose-500/20 text-rose-400 p-3 rounded-xl text-xs">
                <AlertCircle className="w-4 h-4 flex-shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

            {/* Render form fields based on active tab */}
            {(activeTab === 'paper_types' || activeTab === 'paper_colors') && (
              <div className="space-y-2">
                <Label htmlFor="param-name" className="text-xs font-semibold text-slate-300">
                  Name
                </Label>
                <Input
                  id="param-name"
                  type="text"
                  placeholder="e.g. Chromo, White, Direct Thermal"
                  value={nameInput}
                  onChange={(e) => setNameInput(e.target.value)}
                  className="bg-slate-950 border-slate-800 text-slate-100 rounded-xl focus-visible:ring-indigo-600/50"
                  required
                />
              </div>
            )}

            {activeTab === 'core_sizes' && (
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="core-value" className="text-xs font-semibold text-slate-300">
                    Value
                  </Label>
                  <Input
                    id="core-value"
                    type="number"
                    step="any"
                    placeholder="e.g. 1, 3"
                    value={valueInput}
                    onChange={(e) => setValueInput(e.target.value)}
                    className="bg-slate-950 border-slate-800 text-slate-100 rounded-xl focus-visible:ring-indigo-600/50"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="core-unit" className="text-xs font-semibold text-slate-300">
                    Unit
                  </Label>
                  <Input
                    id="core-unit"
                    type="text"
                    placeholder="e.g. inch"
                    value={unitInput}
                    onChange={(e) => setUnitInput(e.target.value)}
                    className="bg-slate-950 border-slate-800 text-slate-100 rounded-xl focus-visible:ring-indigo-600/50"
                    required
                  />
                </div>
              </div>
            )}

            {activeTab === 'label_sizes' && (
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="label-width" className="text-xs font-semibold text-slate-300">
                      Width
                    </Label>
                    <Input
                      id="label-width"
                      type="number"
                      step="any"
                      placeholder="Width (e.g. 100)"
                      value={widthInput}
                      onChange={(e) => setWidthInput(e.target.value)}
                      className="bg-slate-950 border-slate-800 text-slate-100 rounded-xl focus-visible:ring-indigo-600/50"
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="label-height" className="text-xs font-semibold text-slate-300">
                      Height
                    </Label>
                    <Input
                      id="label-height"
                      type="number"
                      step="any"
                      placeholder="Height (e.g. 150)"
                      value={heightInput}
                      onChange={(e) => setHeightInput(e.target.value)}
                      className="bg-slate-950 border-slate-800 text-slate-100 rounded-xl focus-visible:ring-indigo-600/50"
                      required
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="label-unit" className="text-xs font-semibold text-slate-300">
                    Unit
                  </Label>
                  <Input
                    id="label-unit"
                    type="text"
                    placeholder="e.g. mm"
                    value={unitInput}
                    onChange={(e) => setUnitInput(e.target.value)}
                    className="bg-slate-950 border-slate-800 text-slate-100 rounded-xl focus-visible:ring-indigo-600/50"
                    required
                  />
                </div>
              </div>
            )}

            {activeTab === 'ups_masters' && (
              <div className="space-y-2">
                <Label htmlFor="ups-value" className="text-xs font-semibold text-slate-300">
                  UPS Value
                </Label>
                <Input
                  id="ups-value"
                  type="number"
                  placeholder="e.g. 1, 2, 4"
                  value={valueInput}
                  onChange={(e) => setValueInput(e.target.value)}
                  className="bg-slate-950 border-slate-800 text-slate-100 rounded-xl focus-visible:ring-indigo-600/50"
                  required
                />
              </div>
            )}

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
                  <span>Save Parameter</span>
                )}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
