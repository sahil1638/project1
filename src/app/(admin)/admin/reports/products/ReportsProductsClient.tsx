'use client';

import { useState } from 'react';
import {
  Download,
  Search,
  FileSpreadsheet,
} from '@/components/icons';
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
import { Pagination, usePagination } from '@/components/ui/pagination';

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
  const {
    currentPage,
    pageSize,
    paginatedItems: paginatedProducts,
    resetPage,
    setPage,
  } = usePagination(filteredProducts);

  const handleExportCsv = () => {
    window.open('/api/reports/products', '_blank');
  };

  return (
    <div className="space-y-6">
      {/* Filtering grid bar */}
      <div className="flex flex-wrap gap-4 items-center justify-between">
        <div className="flex flex-wrap gap-4 items-center flex-1 max-w-2xl">
          {/* Search */}
          <div className="relative w-full sm:w-60">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <Input
              placeholder="Search by size, paper, color..."
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                resetPage();
              }}
              className="pl-9 bg-white border-slate-200 text-slate-900 placeholder:text-slate-400 rounded-xl transition-all h-11 shadow-[0_2px_8px_rgba(15,23,42,0.02)]"
            />
          </div>

          {/* Active State */}
          <div className="w-full sm:w-auto">
            <Select value={activeFilter} onValueChange={(val) => {
              setActiveFilter(val || 'all');
              resetPage();
            }}>
              <SelectTrigger
                size="lg"
                className={cn(
                  "w-full sm:w-fit sm:min-w-44 rounded-xl transition-all px-4 shadow-[0_2px_8px_rgba(15,23,42,0.02)]",
                  activeFilter !== 'all'
                    ? "border-indigo-300 bg-indigo-50/50 font-bold text-indigo-700 focus-visible:ring-indigo-650/30"
                    : "bg-white border-slate-200 text-slate-900"
                )}
              >
                <SelectValue placeholder="All Status">
                  {activeFilter === 'all' && 'All Catalog'}
                  {activeFilter === 'active' && 'Active Specs'}
                  {activeFilter === 'inactive' && 'Deactivated Specs'}
                </SelectValue>
              </SelectTrigger>
              <SelectContent className="bg-white border-slate-200 text-slate-900">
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
          className="bg-slate-900 hover:bg-slate-800 text-white rounded-full py-2.5 px-6 font-semibold shadow-sm flex items-center justify-center gap-2 border border-slate-800 w-full sm:w-auto transition-colors duration-200 cursor-pointer"
        >
          <Download className="w-4 h-4" />
          <span>Export CSV Report</span>
        </Button>
      </div>

      {/* Preview Table */}
      <div className="soft-card overflow-hidden">
        <div className="p-4 border-b border-slate-100 bg-slate-50/30 flex items-center gap-2">
          <FileSpreadsheet className="w-4 h-4 text-indigo-600" />
          <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
            Reports Table Preview ({filteredProducts.length} rows)
          </span>
        </div>

        <div className="overflow-x-auto">
          <Table>
            <TableHeader className="bg-slate-50/70 border-b border-slate-200/80">
              <TableRow className="border-slate-200 hover:bg-slate-50/10">
                <TableHead className="text-slate-650 font-bold px-6 py-4">Configuration Spec</TableHead>
                <TableHead className="text-slate-650 font-bold px-6 py-4">Core/Winding</TableHead>
                <TableHead className="text-slate-650 font-bold px-6 py-4">Layout</TableHead>
                <TableHead className="text-slate-650 font-bold px-6 py-4">Packaging</TableHead>
                <TableHead className="text-slate-650 font-bold px-6 py-4">Status</TableHead>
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
                paginatedProducts.map((product) => {
                  const sizeName = product.label_sizes
                    ? `${product.label_sizes.width} x ${product.label_sizes.height} ${product.label_sizes.unit}`
                    : '';

                  return (
                    <TableRow key={product.id} className="border-slate-100 hover:bg-slate-50/30 transition-colors duration-150">
                      <TableCell className="px-6 py-4 font-semibold text-slate-900 text-sm">
                        <div>
                          {product.paper_types?.name} {sizeName ? ` - ${sizeName}` : ''}
                          <span className="text-slate-400 text-xs font-normal ml-1.5">
                            ({product.paper_colors?.name})
                          </span>
                        </div>
                        <div className="text-[10px] text-slate-400 mt-0.5 font-bold uppercase font-mono">
                          ID: #{product.id.substring(0, 8).toUpperCase()}
                        </div>
                      </TableCell>
                      <TableCell className="px-6 py-4 text-slate-500 text-xs">
                        <div>{product.core_sizes ? `${product.core_sizes.value} ${product.core_sizes.unit} Core` : ''}</div>
                        <div className="mt-0.5 uppercase">Winding {product.winding_type}</div>
                      </TableCell>
                      <TableCell className="px-6 py-4 text-slate-600 text-xs font-semibold">
                        {product.ups_masters ? `${product.ups_masters.value} UPS` : ''}
                      </TableCell>
                      <TableCell className="px-6 py-4 text-slate-500 text-xs">
                        <div>{product.rolls_per_box} rolls/box</div>
                        <div className="mt-0.5">({product.labels_per_roll.toLocaleString()} labels/roll)</div>
                      </TableCell>
                      <TableCell className="px-6 py-4">
                        <span
                          className={cn(
                            'inline-flex items-center px-2 py-0.5 rounded-full text-[9px] uppercase font-bold border',
                            product.is_active
                              ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                              : 'bg-rose-50 text-rose-800 border-rose-200'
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
        <Pagination
          totalItems={filteredProducts.length}
          currentPage={currentPage}
          pageSize={pageSize}
          onPageChange={setPage}
        />
      </div>
    </div>
  );
}
