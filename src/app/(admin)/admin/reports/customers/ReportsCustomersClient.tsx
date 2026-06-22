'use client';

import { useState } from 'react';
import {
  Download,
  Search,
  FileSpreadsheet,
  Users,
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

  const handleExportCsv = () => {
    window.open('/api/reports/customers', '_blank');
  };

  const getStatusBadgeStyles = (status: CustomerPreviewRecord['status']) => {
    switch (status) {
      case 'request':
        return 'bg-amber-500/10 text-amber-400 border-amber-500/20';
      case 'approved':
        return 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20';
      case 'disabled':
        return 'bg-rose-500/10 text-rose-400 border-rose-500/20';
      default:
        return 'bg-slate-800 text-slate-400 border-slate-700';
    }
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
              placeholder="Search company, contact name..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9 bg-slate-950/60 border-slate-800 text-slate-100 placeholder:text-slate-500 rounded-xl"
            />
          </div>

          {/* Status */}
          <div className="w-full sm:w-44">
            <Select value={statusFilter} onValueChange={(val) => setStatusFilter(val || 'all')}>
              <SelectTrigger className="bg-slate-950/60 border-slate-800 text-slate-100 rounded-xl">
                <SelectValue placeholder="All Status" />
              </SelectTrigger>
              <SelectContent className="bg-slate-950 border-slate-800 text-slate-100">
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
            Reports Table Preview ({filteredCustomers.length} rows)
          </span>
        </div>

        <div className="overflow-x-auto">
          <Table>
            <TableHeader className="bg-slate-950/40 border-b border-slate-800">
              <TableRow className="border-slate-800 hover:bg-slate-950/10">
                <TableHead className="text-slate-400 font-semibold px-6 py-4">B2B Company Name</TableHead>
                <TableHead className="text-slate-400 font-semibold px-6 py-4">GSTIN</TableHead>
                <TableHead className="text-slate-400 font-semibold px-6 py-4">Primary Contact</TableHead>
                <TableHead className="text-slate-400 font-semibold px-6 py-4">Contacts Info</TableHead>
                <TableHead className="text-slate-400 font-semibold px-6 py-4">Status</TableHead>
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
                filteredCustomers.map((customer) => (
                  <TableRow key={customer.id} className="border-slate-800 hover:bg-slate-900/10 transition-colors duration-150">
                    <TableCell className="px-6 py-4 font-semibold text-slate-350">
                      {customer.company_name || '—'}
                    </TableCell>
                    <TableCell className="px-6 py-4 font-mono text-xs uppercase tracking-wider text-slate-400">
                      {customer.gst_number || '—'}
                    </TableCell>
                    <TableCell className="px-6 py-4 text-slate-300 font-semibold">
                      {customer.name}
                    </TableCell>
                    <TableCell className="px-6 py-4 text-slate-400 text-xs">
                      <div>{customer.email}</div>
                      <div className="mt-0.5">{customer.mobile_number}</div>
                    </TableCell>
                    <TableCell className="px-6 py-4">
                      <span
                        className={cn(
                          'inline-flex items-center px-2 py-0.5 rounded-full text-[9px] uppercase font-bold border',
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
      </div>
    </div>
  );
}
