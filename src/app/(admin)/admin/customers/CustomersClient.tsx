'use client';

import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import {
  Users,
  Search,
  Building,
  UserPlus,
  CheckCircle,
  XCircle,
  AlertCircle,
  Loader2,
  Phone,
  Mail,
  Landmark,
  ShieldAlert,
  ShieldCheck,
  Plus,
  Clock,
} from 'lucide-react';
import { cn } from '@/lib/utils';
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

  // Outcome messaging states
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [actioningId, setActioningId] = useState<string | null>(null);

  const showTemporarySuccess = (msg: string) => {
    setSuccessMsg(msg);
    setTimeout(() => setSuccessMsg(null), 4000);
  };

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

    startTransition(async () => {
      const payload = {
        name: formName.trim(),
        email: formEmail.trim(),
        mobile_number: formMobile.trim(),
        company_name: formCompany.trim(),
        gst_number: upperGst,
      };

      const res = await createCustomerManuallyAction(payload);
      if (res.success) {
        showTemporarySuccess(`Successfully onboarded and approved ${formName}!`);
        setIsDialogOpen(false);
        // Reset form
        setFormName('');
        setFormEmail('');
        setFormMobile('');
        setFormCompany('');
        setFormGst('');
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
        showTemporarySuccess(`Customer profile for ${name} has been approved.`);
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
        showTemporarySuccess(`Customer ${name} login status has been updated.`);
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
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-slate-900/40 border border-slate-800 p-6 rounded-2xl backdrop-blur-md">
        <div>
          <h1 className="text-2xl font-bold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-indigo-200 via-white to-teal-200">
            Customer Directory
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Verify pending registrations, onboard B2B entities, and control customer account authorization rules.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Button
            onClick={() => setIsDialogOpen(true)}
            className="bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl py-2.5 font-medium shadow-md shadow-indigo-600/10 flex items-center gap-2 border border-indigo-500/20"
          >
            <UserPlus className="w-4 h-4" />
            <span>Onboard Customer</span>
          </Button>
        </div>
      </div>

      {/* Outcome banners */}
      {successMsg && (
        <div className="flex items-center gap-2 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 p-4 rounded-xl text-sm animate-in fade-in slide-in-from-top-2 duration-300">
          <CheckCircle className="w-5 h-5 flex-shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      {errorMsg && (
        <div className="flex items-center gap-2 bg-rose-500/10 border border-rose-500/20 text-rose-400 p-4 rounded-xl text-sm animate-in fade-in slide-in-from-top-2 duration-300">
          <AlertCircle className="w-5 h-5 flex-shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Search & Tabs control grid */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-800 pb-2">
        {/* Navigation Tabs */}
        <div className="flex space-x-6 overflow-x-auto">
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
                onClick={() => setActiveTab(tab)}
                className={cn(
                  'pb-4 text-sm font-semibold tracking-wide border-b-2 px-1 transition-all duration-200 whitespace-nowrap',
                  activeTab === tab
                    ? 'border-indigo-500 text-indigo-400'
                    : 'border-transparent text-slate-400 hover:text-slate-200'
                )}
              >
                {tabLabels[tab]} ({count})
              </button>
            );
          })}
        </div>

        {/* Search */}
        <div className="relative w-full md:w-72">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
          <Input
            type="text"
            placeholder="Search by company, name, GST..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10 bg-slate-950/60 border-slate-800 text-slate-100 placeholder:text-slate-500 rounded-xl focus-visible:ring-indigo-600/50"
          />
        </div>
      </div>

      {/* Customers Table */}
      {filteredCustomers.length === 0 ? (
        <div className="bg-slate-900/40 border border-slate-800 p-12 text-center text-slate-500 rounded-2xl">
          No customer profiles found matching selected filters.
        </div>
      ) : (
        <div className="bg-slate-900/40 border border-slate-800 rounded-2xl backdrop-blur-md overflow-hidden">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader className="bg-slate-950/40 border-b border-slate-800">
                <TableRow className="border-slate-800 hover:bg-slate-950/10">
                  <TableHead className="text-slate-400 font-semibold px-6 py-4">B2B Customer Name</TableHead>
                  <TableHead className="text-slate-400 font-semibold px-6 py-4">Company Details</TableHead>
                  <TableHead className="text-slate-400 font-semibold px-6 py-4">GSTIN</TableHead>
                  <TableHead className="text-slate-400 font-semibold px-6 py-4">Contacts</TableHead>
                  <TableHead className="text-slate-400 font-semibold px-6 py-4">Registered On</TableHead>
                  <TableHead className="text-slate-400 font-semibold px-6 py-4">Status</TableHead>
                  <TableHead className="text-slate-400 font-semibold px-6 py-4 text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredCustomers.map((customer) => {
                  const regDate = new Date(customer.created_at).toLocaleDateString('en-IN', {
                    day: 'numeric',
                    month: 'short',
                    year: 'numeric',
                  });

                  return (
                    <TableRow key={customer.id} className="border-slate-800 hover:bg-slate-900/20 transition-colors duration-150">
                      {/* Name & Avatar */}
                      <TableCell className="px-6 py-4 font-semibold text-slate-200">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center font-bold text-xs text-slate-300">
                            {customer.name[0].toUpperCase()}
                          </div>
                          <span>{customer.name}</span>
                        </div>
                      </TableCell>

                      {/* Company Name */}
                      <TableCell className="px-6 py-4 text-slate-300">
                        <div className="flex items-center gap-1.5 text-xs">
                          <Building className="w-3.5 h-3.5 text-slate-500" />
                          <span>{customer.company_name || '—'}</span>
                        </div>
                      </TableCell>

                      {/* GST number */}
                      <TableCell className="px-6 py-4 font-mono text-xs uppercase tracking-wider text-slate-300">
                        {customer.gst_number ? (
                          <div className="flex items-center gap-1.5">
                            <Landmark className="w-3.5 h-3.5 text-slate-500" />
                            <span>{customer.gst_number}</span>
                          </div>
                        ) : (
                          '—'
                        )}
                      </TableCell>

                      {/* Contact values */}
                      <TableCell className="px-6 py-4 text-slate-400 text-xs">
                        <div className="space-y-1">
                          <div className="flex items-center gap-1.5">
                            <Mail className="w-3 h-3 text-slate-500" />
                            <span>{customer.email}</span>
                          </div>
                          <div className="flex items-center gap-1.5">
                            <Phone className="w-3 h-3 text-slate-500" />
                            <span>{customer.mobile_number}</span>
                          </div>
                        </div>
                      </TableCell>

                      {/* Reg date */}
                      <TableCell className="px-6 py-4 text-slate-400 text-xs">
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
                          {customer.status === 'request' && <Clock className="w-3 h-3" />}
                          {customer.status === 'approved' && <ShieldCheck className="w-3 h-3" />}
                          {customer.status === 'disabled' && <ShieldAlert className="w-3 h-3" />}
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
                              className="bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold rounded-lg shadow-sm"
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
                              size="sm"
                              className="text-rose-400 hover:text-white hover:bg-rose-500/15 text-xs font-semibold rounded-lg"
                            >
                              {actioningId === customer.id ? (
                                <Loader2 className="w-3 h-3 animate-spin" />
                              ) : (
                                'Suspend Account'
                              )}
                            </Button>
                          )}

                          {customer.status === 'disabled' && (
                            <Button
                              onClick={() => handleStatusToggle(customer.id, customer.status, customer.name)}
                              disabled={actioningId !== null}
                              variant="ghost"
                              size="sm"
                              className="text-emerald-400 hover:text-white hover:bg-emerald-500/15 text-xs font-semibold rounded-lg"
                            >
                              {actioningId === customer.id ? (
                                <Loader2 className="w-3 h-3 animate-spin" />
                              ) : (
                                'Reactivate'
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
        </div>
      )}

      {/* Onboard Customer Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="bg-slate-900 border border-slate-800 text-slate-100 max-w-md rounded-2xl p-6 shadow-2xl">
          <DialogHeader>
            <DialogTitle className="text-lg font-bold text-white flex items-center gap-2">
              <UserPlus className="w-5 h-5 text-indigo-400" />
              <span>Onboard New B2B Customer</span>
            </DialogTitle>
            <DialogDescription className="text-xs text-slate-400">
              Provide legal entity credentials and contact information to create a verified, instantly active customer account.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleOnboardSubmit} className="space-y-4 pt-4">
            <div className="space-y-1.5">
              <Label htmlFor="cust-name" className="text-xs font-semibold text-slate-300">
                Primary Contact Name
              </Label>
              <Input
                id="cust-name"
                type="text"
                placeholder="e.g. Ramesh Kumar"
                value={formName}
                onChange={(e) => setFormName(e.target.value)}
                required
                className="bg-slate-950 border-slate-800 text-slate-100 placeholder:text-slate-650 rounded-xl"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="cust-email" className="text-xs font-semibold text-slate-300">
                Email Address
              </Label>
              <Input
                id="cust-email"
                type="email"
                placeholder="e.g. ramesh@company.com"
                value={formEmail}
                onChange={(e) => setFormEmail(e.target.value)}
                required
                className="bg-slate-950 border-slate-800 text-slate-100 placeholder:text-slate-650 rounded-xl"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="cust-mobile" className="text-xs font-semibold text-slate-300">
                Mobile / Contact Number
              </Label>
              <Input
                id="cust-mobile"
                type="tel"
                placeholder="e.g. 9876543210"
                value={formMobile}
                onChange={(e) => setFormMobile(e.target.value)}
                required
                className="bg-slate-950 border-slate-800 text-slate-100 placeholder:text-slate-650 rounded-xl"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="cust-company" className="text-xs font-semibold text-slate-300">
                Registered Company Name
              </Label>
              <Input
                id="cust-company"
                type="text"
                placeholder="e.g. Kumar Packers Pvt Ltd"
                value={formCompany}
                onChange={(e) => setFormCompany(e.target.value)}
                required
                className="bg-slate-950 border-slate-800 text-slate-100 placeholder:text-slate-650 rounded-xl"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="cust-gst" className="text-xs font-semibold text-slate-300">
                India GSTIN (15-character code)
              </Label>
              <Input
                id="cust-gst"
                type="text"
                maxLength={15}
                placeholder="e.g. 22AAAAA1111A1Z1"
                value={formGst}
                onChange={(e) => setFormGst(e.target.value)}
                required
                className="bg-slate-950 border-slate-800 text-slate-100 placeholder:text-slate-650 rounded-xl font-mono uppercase tracking-wider"
              />
            </div>

            <DialogFooter className="pt-4 border-t border-slate-800 gap-2">
              <Button
                type="button"
                variant="ghost"
                onClick={() => setIsDialogOpen(false)}
                className="text-slate-400 hover:text-white hover:bg-slate-800 text-sm font-semibold rounded-xl"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={isPending}
                className="bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-semibold rounded-xl"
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
