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

interface CustomerPreviewRecord {
  id: string;
  name: string;
  email: string;
  mobile_number: string;
  company_name: string | null;
  gst_number: string | null;
  status: 'request' | 'approved' | 'disabled';
  created_at: string;
}

interface ReportsCustomersClientProps {
  initialCustomers: CustomerPreviewRecord[];
}

export function ReportsCustomersClient({ initialCustomers }: ReportsCustomersClientProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  // Filter customers logic
  const filteredCustomers = initialCustomers.filter((customer) => {
    // Status Filter
    if (statusFilter !== 'all' && customer.status !== statusFilter) {
      return false;
    }

    // Search query filter
    const query = searchQuery.toLowerCase().trim();
    if (!query) return true;

    const name = customer.name.toLowerCase();
    const email = customer.email.toLowerCase();
    const company = customer.company_name?.toLowerCase() || '';
    const gst = customer.gst_number?.toLowerCase() || '';

    return name.includes(query) || email.includes(query) || company.includes(query) || gst.includes(query);
  });
  const {
    currentPage,
    pageSize,
    paginatedItems: paginatedCustomers,
    resetPage,
    setPage,
  } = usePagination(filteredCustomers);

  const handleExportCsv = () => {
    window.open('/api/reports/customers', '_blank');
  };

  const getStatusBadgeStyles = (status: CustomerPreviewRecord['status']) => {
    switch (status) {
      case 'request':
        return 'bg-amber-50 text-amber-800 border-amber-200';
      case 'approved':
        return 'bg-emerald-50 text-emerald-800 border-emerald-200';
      case 'disabled':
        return 'bg-rose-50 text-rose-800 border-rose-200';
      default:
        return 'bg-slate-50 text-slate-800 border-slate-200';
    }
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
              placeholder="Search company, contact name..."
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                resetPage();
              }}
              className="pl-9 bg-white border-slate-200 text-slate-900 placeholder:text-slate-400 rounded-xl transition-all h-11 shadow-[0_2px_8px_rgba(15,23,42,0.02)]"
            />
          </div>
 
          {/* Status */}
          <div className="w-full sm:w-auto">
            <Select value={statusFilter} onValueChange={(val) => {
              setStatusFilter(val || 'all');
              resetPage();
            }}>
              <SelectTrigger
                size="lg"
                className={cn(
                  "w-full sm:w-fit sm:min-w-44 rounded-xl transition-all px-4 shadow-[0_2px_8px_rgba(15,23,42,0.02)]",
                  statusFilter !== 'all'
                    ? "border-indigo-300 bg-indigo-50/50 font-bold text-indigo-700 focus-visible:ring-indigo-650/30"
                    : "bg-white border-slate-200 text-slate-900"
                )}
              >
                <SelectValue placeholder="All Status">
                  {statusFilter === 'all' && 'All States'}
                  {statusFilter === 'request' && 'Pending Approval'}
                  {statusFilter === 'approved' && 'Active Approved'}
                  {statusFilter === 'disabled' && 'Suspended'}
                </SelectValue>
              </SelectTrigger>
              <SelectContent className="bg-white border-slate-200 text-slate-900">
                <SelectItem value="all">All States</SelectItem>
                <SelectItem value="request">Pending Approval</SelectItem>
                <SelectItem value="approved">Active Approved</SelectItem>
                <SelectItem value="disabled">Suspended</SelectItem>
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
            Reports Table Preview ({filteredCustomers.length} rows)
          </span>
        </div>

        <div className="overflow-x-auto">
          <Table>
            <TableHeader className="bg-slate-50/70 border-b border-slate-200/80">
              <TableRow className="border-slate-200 hover:bg-slate-50/10">
                <TableHead className="text-slate-650 font-bold px-6 py-4">B2B Company Name</TableHead>
                <TableHead className="text-slate-650 font-bold px-6 py-4">GSTIN</TableHead>
                <TableHead className="text-slate-650 font-bold px-6 py-4">Primary Contact</TableHead>
                <TableHead className="text-slate-650 font-bold px-6 py-4">Contacts Info</TableHead>
                <TableHead className="text-slate-650 font-bold px-6 py-4">Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredCustomers.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5} className="text-center py-8 text-slate-500 text-sm">
                    No B2B customer accounts match search filters.
                  </TableCell>
                </TableRow>
              ) : (
                paginatedCustomers.map((customer) => (
                  <TableRow key={customer.id} className="border-slate-100 hover:bg-slate-50/30 transition-colors duration-150">
                    <TableCell className="px-6 py-4 font-semibold text-slate-900 text-sm">
                      {customer.company_name || '—'}
                    </TableCell>
                    <TableCell className="px-6 py-4 font-mono text-xs uppercase tracking-wider text-slate-600 bg-slate-50/20">
                      {customer.gst_number || '—'}
                    </TableCell>
                    <TableCell className="px-6 py-4 text-slate-700 text-sm font-medium">
                      {customer.name}
                    </TableCell>
                    <TableCell className="px-6 py-4 text-slate-500 text-xs">
                      <div>{customer.email}</div>
                      <div className="mt-0.5">{customer.mobile_number}</div>
                    </TableCell>
                    <TableCell className="px-6 py-4">
                      <span
                        className={cn(
                          'inline-flex items-center px-2.5 py-0.5 rounded-full text-[9px] uppercase font-bold border',
                          getStatusBadgeStyles(customer.status)
                        )}
                      >
                        {customer.status}
                      </span>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
        <Pagination
          totalItems={filteredCustomers.length}
          currentPage={currentPage}
          pageSize={pageSize}
          onPageChange={setPage}
        />
      </div>
    </div>
  );
}
