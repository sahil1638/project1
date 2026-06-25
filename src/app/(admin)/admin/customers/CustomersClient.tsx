'use client';

import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import {
  Search,
  Building,
  UserPlus,
  AlertCircle,
  Loader2,
  Phone,
  Mail,
  Landmark,
  ShieldAlert,
  ShieldCheck,
  Clock,
  User,
  KeyRound,
  Power,
} from '@/components/icons';
import { cn } from '@/lib/utils';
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

import {
  approveCustomerAction,
  disableCustomerAction,
  createCustomerManuallyAction,
} from '@/features/customers/actions';

interface CustomerProfile {
  id: string;
  name: string;
  email: string;
  mobile_number: string;
  company_name: string | null;
  gst_number: string | null;
  status: 'request' | 'approved' | 'disabled';
  created_at: string;
}

interface CustomersClientProps {
  initialCustomers: CustomerProfile[];
}

export function CustomersClient({ initialCustomers }: CustomersClientProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  // Search & Filter state
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState<'all' | 'request' | 'approved' | 'disabled'>('all');

  // Dialog State for manual onboarding
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [formName, setFormName] = useState('');
  const [formEmail, setFormEmail] = useState('');
  const [formMobile, setFormMobile] = useState('');
  const [formCompany, setFormCompany] = useState('');
  const [formGst, setFormGst] = useState('');
  const [formPassword, setFormPassword] = useState('');

  // Outcome messaging states
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [actioningId, setActioningId] = useState<string | null>(null);
  const toast = useToast();

  // Filter customers logic
  const filteredCustomers = initialCustomers.filter((customer) => {
    // Status Tab filter
    if (activeTab !== 'all' && customer.status !== activeTab) {
      return false;
    }

    // Search query filter
    const query = searchQuery.toLowerCase();
    if (!query) return true;

    const name = customer.name.toLowerCase();
    const email = customer.email.toLowerCase();
    const company = customer.company_name?.toLowerCase() || '';
    const gst = customer.gst_number?.toLowerCase() || '';
    const mobile = customer.mobile_number;

    return (
      name.includes(query) ||
      email.includes(query) ||
      company.includes(query) ||
      gst.includes(query) ||
      mobile.includes(query)
    );
  });
  const {
    currentPage,
    pageSize,
    paginatedItems: paginatedCustomers,
    resetPage,
    setPage,
  } = usePagination(filteredCustomers);

  // Handle manual customer creation
  const handleOnboardSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    // Client-side GSTIN format validation
    const gstRegex = /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/;
    const upperGst = formGst.toUpperCase().trim();

    if (!gstRegex.test(upperGst)) {
      setErrorMsg('Invalid Indian GSTIN structure. Must match standard 15-character format (e.g. 22AAAAA1111A1Z1).');
      return;
    }

    if (formPassword.length < 8) {
      setErrorMsg('Password must be at least 8 characters.');
      return;
    }

    startTransition(async () => {
      const payload = {
        name: formName.trim(),
        email: formEmail.trim(),
        mobile_number: formMobile.trim(),
        company_name: formCompany.trim(),
        gst_number: upperGst,
        password: formPassword,
      };

      const res = await createCustomerManuallyAction(payload);
      if (res.success) {
        toast.success(`Successfully onboarded and approved ${formName}!`, 'Customer Onboarded');
        setIsDialogOpen(false);
        // Reset form
        setFormName('');
        setFormEmail('');
        setFormMobile('');
        setFormCompany('');
        setFormGst('');
        setFormPassword('');
        router.refresh();
      } else {
        setErrorMsg(res.error || 'Failed to onboard customer.');
      }
    });
  };

  // Handle approval change
  const handleApprove = (customerId: string, name: string) => {
    setActioningId(customerId);
    startTransition(async () => {
      const res = await approveCustomerAction(customerId);
      setActioningId(null);
      if (res.success) {
        toast.success(`Customer profile for ${name} has been approved.`, 'Profile Approved');
        router.refresh();
      } else {
        setErrorMsg(res.error || 'Approval action failed.');
      }
    });
  };

  // Handle status toggle (Enable/Disable login)
  const handleStatusToggle = (customerId: string, currentStatus: string, name: string) => {
    setActioningId(customerId);
    const setEnabled = currentStatus === 'disabled'; // if disabled, we enable it.
    startTransition(async () => {
      const res = await disableCustomerAction(customerId, setEnabled);
      setActioningId(null);
      if (res.success) {
        toast.success(`Customer ${name} login status has been updated.`, 'Status Updated');
        router.refresh();
      } else {
        setErrorMsg(res.error || 'Status change action failed.');
      }
    });
  };

  const getStatusBadgeStyles = (status: CustomerProfile['status']) => {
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
      {/* Top Header Card */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-2">
        <div className="flex items-center gap-3">
          <Button
            onClick={() => setIsDialogOpen(true)}
            className="bg-indigo-650 hover:bg-indigo-700 text-white rounded-xl py-2.5 font-medium shadow-[0_4px_12px_rgba(79,70,229,0.1)] flex items-center gap-2 border border-indigo-100/10 cursor-pointer"
          >
            <UserPlus className="w-4 h-4" />
            <span>Onboard Customer</span>
          </Button>
        </div>
      </div>

      {errorMsg && (
        <div className="flex items-center gap-2 bg-rose-50 border border-rose-100 text-rose-700 p-4 rounded-xl text-sm animate-in fade-in slide-in-from-top-2 duration-300">
          <AlertCircle className="w-5 h-5 flex-shrink-0 text-rose-500" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Search & Tabs control grid */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-200 pb-3 md:pb-0">
        {/* Navigation Tabs */}
        <div className="flex space-x-6 overflow-x-auto" role="tablist" aria-label="Customer status filters">
          {(['all', 'request', 'approved', 'disabled'] as const).map((tab) => {
            const count = initialCustomers.filter(c => tab === 'all' || c.status === tab).length;
            const tabLabels: Record<string, string> = {
              all: 'All',
              request: 'Pending Verification',
              approved: 'Active Entities',
              disabled: 'Suspended Accounts',
            };

            return (
              <button
                key={tab}
                type="button"
                role="tab"
                aria-selected={activeTab === tab}
                onClick={() => {
                  setActiveTab(tab);
                  resetPage();
                }}
                className={cn(
                  'pt-3 pb-3 text-sm font-semibold tracking-wide border-b-2 px-1 transition-colors duration-200 whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/40 rounded-t-md',
                  activeTab === tab
                    ? 'border-indigo-600 text-indigo-650 font-bold'
                    : 'border-transparent text-slate-500 hover:text-slate-700'
                )}
              >
                {tabLabels[tab]} ({count})
              </button>
            );
          })}
        </div>

        {/* Search */}
        <div className="relative w-full md:w-72">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <Input
            type="text"
            placeholder="Search by company, name, GST..."
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              resetPage();
            }}
            className="pl-10 h-11 bg-white border-slate-200 text-slate-800 placeholder:text-slate-400 rounded-xl focus-visible:ring-indigo-650/30"
          />
        </div>
      </div>

      {/* Customers Table */}
      {filteredCustomers.length === 0 ? (
        <div className="soft-card p-12 text-center text-slate-550 rounded-2xl">
          No customer profiles found matching selected filters.
        </div>
      ) : (
        <div className="soft-card overflow-hidden">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader className="bg-slate-50/70 border-b border-slate-200/85">
                <TableRow className="border-slate-200 hover:bg-slate-50/10">
                  <TableHead className="text-slate-650 font-bold px-6 py-4">B2B Customer Name</TableHead>
                  <TableHead className="text-slate-650 font-bold px-6 py-4">Company Details</TableHead>
                  <TableHead className="text-slate-650 font-bold px-6 py-4">GSTIN</TableHead>
                  <TableHead className="text-slate-650 font-bold px-6 py-4">Contacts</TableHead>
                  <TableHead className="text-slate-650 font-bold px-6 py-4">Registered On</TableHead>
                  <TableHead className="text-slate-650 font-bold px-6 py-4">Status</TableHead>
                  <TableHead className="text-slate-650 font-bold px-6 py-4 text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {paginatedCustomers.map((customer) => {
                  const regDate = new Date(customer.created_at).toLocaleDateString('en-IN', {
                    day: 'numeric',
                    month: 'short',
                    year: 'numeric',
                  });

                  return (
                    <TableRow key={customer.id} className="border-slate-100 hover:bg-slate-50/60 transition-colors duration-150">
                      {/* Name & Avatar */}
                      <TableCell className="px-6 py-4 font-semibold text-slate-800">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full bg-slate-100 border border-slate-250 flex items-center justify-center font-bold text-xs text-slate-600">
                            {customer.name[0].toUpperCase()}
                          </div>
                          <span>{customer.name}</span>
                        </div>
                      </TableCell>

                      {/* Company Name */}
                      <TableCell className="px-6 py-4 text-slate-700">
                        <div className="flex items-center gap-1.5 text-xs font-medium">
                          <Building className="w-3.5 h-3.5 text-slate-400" />
                          <span>{customer.company_name || '—'}</span>
                        </div>
                      </TableCell>

                      {/* GST number */}
                      <TableCell className="px-6 py-4 font-mono text-xs uppercase tracking-wider text-slate-700 font-semibold">
                        {customer.gst_number ? (
                          <div className="flex items-center gap-1.5">
                            <Landmark className="w-3.5 h-3.5 text-slate-400" />
                            <span>{customer.gst_number}</span>
                          </div>
                        ) : (
                          '—'
                        )}
                      </TableCell>

                      {/* Contact values */}
                      <TableCell className="px-6 py-4 text-slate-500 text-xs">
                        <div className="space-y-1 font-medium">
                          <div className="flex items-center gap-1.5">
                            <Mail className="w-3 h-3 text-slate-400" />
                            <span>{customer.email}</span>
                          </div>
                          <div className="flex items-center gap-1.5">
                            <Phone className="w-3 h-3 text-slate-400" />
                            <span>{customer.mobile_number}</span>
                          </div>
                        </div>
                      </TableCell>

                      {/* Reg date */}
                      <TableCell className="px-6 py-4 text-slate-500 text-xs font-medium">
                        {regDate}
                      </TableCell>

                      {/* Status */}
                      <TableCell className="px-6 py-4">
                        <span
                          className={cn(
                            'inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] uppercase font-bold tracking-wider border',
                            getStatusBadgeStyles(customer.status)
                          )}
                        >
                          {customer.status === 'request' && <Clock className="w-3 h-3 text-amber-600" />}
                          {customer.status === 'approved' && <ShieldCheck className="w-3 h-3 text-emerald-600" />}
                          {customer.status === 'disabled' && <ShieldAlert className="w-3 h-3 text-rose-600" />}
                          {customer.status}
                        </span>
                      </TableCell>

                      {/* Actions */}
                      <TableCell className="px-6 py-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          {customer.status === 'request' && (
                            <Button
                              onClick={() => handleApprove(customer.id, customer.name)}
                              disabled={actioningId !== null}
                              size="sm"
                              className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold rounded-lg shadow-sm cursor-pointer"
                            >
                              {actioningId === customer.id ? (
                                <Loader2 className="w-3 h-3 animate-spin" />
                              ) : (
                                'Approve'
                              )}
                            </Button>
                          )}

                          {customer.status === 'approved' && (
                            <Button
                              onClick={() => handleStatusToggle(customer.id, customer.status, customer.name)}
                              disabled={actioningId !== null}
                              variant="ghost"
                              size="icon"
                              aria-label={`Suspend ${customer.name}`}
                              data-tooltip="Suspend"
                              className="h-8 w-8 text-rose-605 hover:text-rose-800 hover:bg-rose-50 rounded-lg cursor-pointer"
                            >
                              {actioningId === customer.id ? (
                                <Loader2 className="w-3 h-3 animate-spin" />
                              ) : (
                                <Power className="w-4 h-4" />
                              )}
                            </Button>
                          )}

                          {customer.status === 'disabled' && (
                            <Button
                              onClick={() => handleStatusToggle(customer.id, customer.status, customer.name)}
                              disabled={actioningId !== null}
                              variant="ghost"
                              size="icon"
                              aria-label={`Reactivate ${customer.name}`}
                              data-tooltip="Reactivate"
                              className="h-8 w-8 text-emerald-605 hover:text-emerald-800 hover:bg-emerald-50 rounded-lg cursor-pointer"
                            >
                              {actioningId === customer.id ? (
                                <Loader2 className="w-3 h-3 animate-spin" />
                              ) : (
                                <Power className="w-4 h-4" />
                              )}
                            </Button>
                          )}
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })}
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
      )}

      {/* Onboard Customer Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="bg-white border border-slate-200 text-slate-800 max-w-full sm:max-w-xl rounded-2xl p-6 shadow-2xl">
          <DialogHeader>
            <DialogTitle className="text-lg font-bold text-slate-850 flex items-center gap-2 font-heading">
              <UserPlus className="w-5 h-5 text-indigo-600" />
              <span>Onboard New B2B Customer</span>
            </DialogTitle>
          </DialogHeader>

          <form onSubmit={handleOnboardSubmit} className="space-y-4 pt-4">
            {/* Row 1: Contact Name & Mobile Number */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label htmlFor="cust-name" className="text-xs font-semibold text-slate-650 uppercase tracking-wider">
                  Contact Name
                </Label>
                <div className="relative">
                  <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <Input
                    id="cust-name"
                    type="text"
                    placeholder="e.g. Ramesh Kumar"
                    value={formName}
                    onChange={(e) => setFormName(e.target.value)}
                    required
                    className="pl-10 bg-slate-50/50 border-slate-200 text-slate-800 placeholder:text-slate-400 rounded-xl h-11"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="cust-mobile" className="text-xs font-semibold text-slate-650 uppercase tracking-wider">
                  Mobile Number
                </Label>
                <div className="relative">
                  <Phone className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <Input
                    id="cust-mobile"
                    type="tel"
                    placeholder="e.g. 9876543210"
                    value={formMobile}
                    onChange={(e) => setFormMobile(e.target.value)}
                    required
                    className="pl-10 bg-slate-50/50 border-slate-200 text-slate-800 placeholder:text-slate-400 rounded-xl h-11"
                  />
                </div>
              </div>
            </div>

            {/* Row 2: Company Name & GST Number */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label htmlFor="cust-company" className="text-xs font-semibold text-slate-650 uppercase tracking-wider">
                  Company Name
                </Label>
                <div className="relative">
                  <Building className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <Input
                    id="cust-company"
                    type="text"
                    placeholder="e.g. Kumar Packers Pvt Ltd"
                    value={formCompany}
                    onChange={(e) => setFormCompany(e.target.value)}
                    required
                    className="pl-10 bg-slate-50/50 border-slate-200 text-slate-800 placeholder:text-slate-400 rounded-xl h-11"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="cust-gst" className="text-xs font-semibold text-slate-650 uppercase tracking-wider">
                  GST Number
                </Label>
                <div className="relative">
                  <Landmark className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <Input
                    id="cust-gst"
                    type="text"
                    maxLength={15}
                    placeholder="e.g. 22AAAAA1111A1Z1"
                    value={formGst}
                    onChange={(e) => setFormGst(e.target.value)}
                    required
                    className="pl-10 bg-slate-50/50 border-slate-200 text-slate-800 placeholder:text-slate-400 rounded-xl h-11 font-mono uppercase tracking-wider"
                  />
                </div>
              </div>
            </div>

            {/* Row 3: Email Address */}
            <div className="space-y-1.5">
              <Label htmlFor="cust-email" className="text-xs font-semibold text-slate-650 uppercase tracking-wider">
                Email Address
              </Label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <Input
                  id="cust-email"
                  type="email"
                  placeholder="e.g. ramesh@company.com"
                  value={formEmail}
                  onChange={(e) => setFormEmail(e.target.value)}
                  required
                  className="pl-10 bg-slate-50/50 border-slate-200 text-slate-800 placeholder:text-slate-400 rounded-xl h-11"
                />
              </div>
            </div>

            {/* Row 4: Create Password */}
            <div className="space-y-1.5">
              <Label htmlFor="cust-password" className="text-xs font-semibold text-slate-650 uppercase tracking-wider">
                Create Password
              </Label>
              <div className="relative">
                <KeyRound className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <Input
                  id="cust-password"
                  type="password"
                  placeholder="••••••••"
                  value={formPassword}
                  onChange={(e) => setFormPassword(e.target.value)}
                  required
                  className="pl-10 bg-slate-50/50 border-slate-200 text-slate-800 placeholder:text-slate-400 rounded-xl h-11"
                />
              </div>
              <span className="text-[10px] text-slate-500 block leading-normal mt-1">
                Must be at least 8 characters. Provide this password to the customer for their initial sign in.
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
                    <Loader2 className="w-4 h-4 animate-spin mr-1.5" />
                    <span>Creating Account...</span>
                  </>
                ) : (
                  <span>Create Account</span>
                )}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
