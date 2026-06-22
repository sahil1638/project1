'use client';

import { useState } from 'react';
import {
  Download,
  Search,
  FileSpreadsheet,
  Package,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

interface ProductPreviewRecord {
  id: string;
  winding_type: 'in' | 'out';
  rolls_per_box: number;
  labels_per_roll: number;
  is_active: boolean;
  paper_types: { name: string } | null;
  paper_colors: { name: string } | null;
  label_sizes: { width: number; height: number; unit: string } | null;
  core_sizes: { value: number; unit: string } | null;
  ups_masters: { value: number } | null;
}

interface ReportsProductsClientProps {
  initialProducts: ProductPreviewRecord[];
}

export function ReportsProductsClient({ initialProducts }: ReportsProductsClientProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState('all');

  // Filter products logic
  const filteredProducts = initialProducts.filter((product) => {
    // Active filter
    if (activeFilter === 'active' && !product.is_active) return false;
    if (activeFilter === 'inactive' && product.is_active) return false;

    // Search query filter
    const query = searchQuery.toLowerCase().trim();
    if (!query) return true;

    const paper = product.paper_types?.name.toLowerCase() || '';
    const color = product.paper_colors?.name.toLowerCase() || '';
    const size = product.label_sizes
      ? `${product.label_sizes.width}x${product.label_sizes.height} ${product.label_sizes.unit}`.toLowerCase()
      : '';

    return paper.includes(query) || color.includes(query) || size.includes(query);
  });

  const handleExportCsv = () => {
    window.open('/api/reports/products', '_blank');
  };

  return (
    <div className="space-y-6">
      {/* Filtering grid bar */}
      <div className="bg-slate-900/40 border border-slate-800 p-5 rounded-2xl backdrop-blur-md flex flex-wrap gap-4 items-center justify-between">
        <div className="flex flex-wrap gap-4 items-center flex-1 max-w-2xl">
          {/* Search */}
          <div className="relative w-full sm:w-60">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
            <Input
              placeholder="Search by size, paper, color..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9 bg-slate-950/60 border-slate-800 text-slate-100 placeholder:text-slate-500 rounded-xl"
            />
          </div>

          {/* Active State */}
          <div className="w-full sm:w-44">
            <Select value={activeFilter} onValueChange={(val) => setActiveFilter(val || 'all')}>
              <SelectTrigger className="bg-slate-950/60 border-slate-800 text-slate-100 rounded-xl">
                <SelectValue placeholder="All Status" />
              </SelectTrigger>
              <SelectContent className="bg-slate-950 border-slate-800 text-slate-100">
                <SelectItem value="all">All Catalog</SelectItem>
                <SelectItem value="active">Active Specs</SelectItem>
                <SelectItem value="inactive">Deactivated Specs</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Download CSV */}
        <Button
          onClick={handleExportCsv}
          className="bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl py-2.5 px-5 font-semibold shadow-md shadow-indigo-600/10 flex items-center gap-2 border border-indigo-500/20 w-full sm:w-auto"
        >
          <Download className="w-4 h-4" />
          <span>Export CSV Report</span>
        </Button>
      </div>

      {/* Preview Table */}
      <div className="bg-slate-900/40 border border-slate-800 rounded-2xl backdrop-blur-md overflow-hidden">
        <div className="p-4 border-b border-slate-800 flex items-center gap-2">
          <FileSpreadsheet className="w-4 h-4 text-indigo-400" />
          <span className="text-xs font-bold text-slate-355 uppercase tracking-wider">
            Reports Table Preview ({filteredProducts.length} rows)
          </span>
        </div>

        <div className="overflow-x-auto">
          <Table>
            <TableHeader className="bg-slate-950/40 border-b border-slate-800">
              <TableRow className="border-slate-800 hover:bg-slate-950/10">
                <TableHead className="text-slate-400 font-semibold px-6 py-4">Configuration Spec</TableHead>
                <TableHead className="text-slate-400 font-semibold px-6 py-4">Core/Winding</TableHead>
                <TableHead className="text-slate-400 font-semibold px-6 py-4">Layout</TableHead>
                <TableHead className="text-slate-400 font-semibold px-6 py-4">Packaging</TableHead>
                <TableHead className="text-slate-400 font-semibold px-6 py-4">Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredProducts.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5} className="text-center py-8 text-slate-500 text-sm">
                    No product configurations match search query.
                  </TableCell>
                </TableRow>
              ) : (
                filteredProducts.map((product) => {
                  const sizeName = product.label_sizes
                    ? `${product.label_sizes.width} x ${product.label_sizes.height} ${product.label_sizes.unit}`
                    : '';

                  return (
                    <TableRow key={product.id} className="border-slate-800 hover:bg-slate-900/10 transition-colors duration-150">
                      <TableCell className="px-6 py-4 font-semibold text-slate-300">
                        <div>
                          {product.paper_types?.name}
                          <span className="text-slate-400 text-xs font-normal ml-1.5">
                            ({product.paper_colors?.name})
                          </span>
                        </div>
                        <div className="text-[10px] text-slate-500 mt-0.5 font-bold uppercase font-mono">
                          ID: #{product.id.substring(0, 8).toUpperCase()}
                        </div>
                      </TableCell>
                      <TableCell className="px-6 py-4 text-slate-400 text-xs">
                        <div>{product.core_sizes ? `${product.core_sizes.value} ${product.core_sizes.unit} Core` : ''}</div>
                        <div className="mt-0.5 uppercase">Winding {product.winding_type}</div>
                      </TableCell>
                      <TableCell className="px-6 py-4 text-slate-400 text-xs font-semibold">
                        {product.ups_masters ? `${product.ups_masters.value} UPS` : ''}
                      </TableCell>
                      <TableCell className="px-6 py-4 text-slate-400 text-xs">
                        <div>{product.rolls_per_box} rolls/box</div>
                        <div className="mt-0.5">({product.labels_per_roll.toLocaleString()} labels/roll)</div>
                      </TableCell>
                      <TableCell className="px-6 py-4">
                        <span
                          className={cn(
                            'inline-flex items-center px-2 py-0.5 rounded-full text-[9px] uppercase font-bold border',
                            product.is_active
                              ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                              : 'bg-rose-500/10 text-rose-400 border-rose-500/20'
                          )}
                        >
                          {product.is_active ? 'Active' : 'Deactivated'}
                        </span>
                      </TableCell>
                    </TableRow>
                  );
                })
              )}
            </TableBody>
          </Table>
        </div>
      </div>
    </div>
  );
}
