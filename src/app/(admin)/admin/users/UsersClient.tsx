'use client';

import { useState, useTransition } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Users,
  Search,
  UserPlus,
  Edit,
  UserCheck,
  UserX,
  Loader2,
  Calendar,
} from 'lucide-react';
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
import { useToast } from '@/components/ui/toast-provider';
import { toggleUserStatusAction } from '@/features/users/actions';

interface UserRecord {
  id: string;
  name: string;
  email: string;
  mobile_number: string;
  user_type: 'admin' | 'salesperson' | 'customer';
  status: 'request' | 'approved' | 'disabled';
  created_at: string;
}

interface UsersClientProps {
  initialUsers: UserRecord[];
  currentUserId: string;
}

export function UsersClient({ initialUsers, currentUserId }: UsersClientProps) {
  const router = useRouter();
  const { success, error } = useToast();
  const [isPending, startTransition] = useTransition();
  
  const [searchTerm, setSearchTerm] = useState('');
  const [togglingId, setTogglingId] = useState<string | null>(null);

  const filteredUsers = initialUsers.filter(
    (user) =>
      user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleToggleStatus = (userId: string, currentStatus: string, name: string) => {
    if (userId === currentUserId) {
      error('You cannot disable your own administrator account.');
      return;
    }

    const nextIsEnabled = currentStatus === 'disabled';
    
    setTogglingId(userId);
    startTransition(async () => {
      const res = await toggleUserStatusAction(userId, nextIsEnabled);
      setTogglingId(null);
      
      if (res.success) {
        success(
          `${name} account has been ${nextIsEnabled ? 'enabled' : 'disabled'} successfully.`,
          'Status Updated'
        );
        router.refresh();
      } else {
        error(res.error || 'Failed to update user status.', 'Operation Failed');
      }
    });
  };

  return (
    <div className="space-y-6">
      {/* Header Panel */}
      <div className="bg-slate-900/40 border border-slate-800 p-6 rounded-2xl backdrop-blur-md flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-2xl font-bold tracking-tight text-white flex items-center gap-2.5">
            <Users className="w-6 h-6 text-indigo-400" />
            <span>Internal Users Management</span>
          </h1>
          <p className="text-sm text-slate-400">
            Manage system administrators and salesperson accounts who process orders and catalogs.
          </p>
        </div>
        <Link href="/admin/users/new" className="self-start sm:self-auto">
          <Button className="bg-indigo-600 hover:bg-indigo-500 text-white font-medium rounded-xl flex items-center gap-2 shadow-lg shadow-indigo-600/10 transition-all duration-150">
            <UserPlus className="w-4 h-4" />
            <span>Add Internal User</span>
          </Button>
        </Link>
      </div>

      {/* Filter and Search Panel */}
      <div className="flex items-center gap-4 bg-slate-900/20 border border-slate-800/60 p-4 rounded-xl backdrop-blur-sm">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-slate-500" />
          <Input
            placeholder="Search by name or email address..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10 bg-slate-950 border-slate-800 text-slate-100 placeholder:text-slate-500 focus-visible:ring-indigo-600/50 rounded-xl"
          />
        </div>
        <div className="text-xs text-slate-500 font-medium">
          Showing {filteredUsers.length} of {initialUsers.length} users
        </div>
      </div>

      {/* Users Table */}
      <div className="bg-slate-900/40 border border-slate-800 rounded-2xl backdrop-blur-md overflow-hidden">
        <div className="overflow-x-auto">
          <Table>
            <TableHeader className="bg-slate-950/40 border-b border-slate-800">
              <TableRow className="border-slate-800 hover:bg-slate-950/10">
                <TableHead className="text-slate-400 font-semibold px-6 py-4">User Details</TableHead>
                <TableHead className="text-slate-400 font-semibold px-6 py-4">Role</TableHead>
                <TableHead className="text-slate-400 font-semibold px-6 py-4">Status</TableHead>
                <TableHead className="text-slate-400 font-semibold px-6 py-4">Registered Date</TableHead>
                <TableHead className="text-slate-400 font-semibold px-6 py-4 text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredUsers.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5} className="text-center py-12 text-slate-500">
                    No internal users found matching your search.
                  </TableCell>
                </TableRow>
              ) : (
                filteredUsers.map((user) => {
                  const isSelf = user.id === currentUserId;
                  const isUserDisabled = user.status === 'disabled';

                  return (
                    <TableRow
                      key={user.id}
                      className="border-slate-800 hover:bg-slate-900/20 group transition-colors duration-150"
                    >
                      <TableCell className="px-6 py-4">
                        <div className="font-semibold text-slate-200 flex items-center gap-2">
                          <span>{user.name}</span>
                          {isSelf && (
                            <span className="text-[10px] bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 font-semibold px-2 py-0.5 rounded-full">
                              You
                            </span>
                          )}
                        </div>
                        <div className="text-xs text-slate-400 mt-0.5">{user.email}</div>
                        <div className="text-[10px] text-slate-500 mt-1">Mobile: {user.mobile_number}</div>
                      </TableCell>
                      <TableCell className="px-6 py-4">
                        <span
                          className={`text-xs font-semibold px-2.5 py-1 rounded-full border ${
                            user.user_type === 'admin'
                              ? 'bg-purple-500/10 border-purple-500/20 text-purple-400'
                              : 'bg-blue-500/10 border-blue-500/20 text-blue-400'
                          }`}
                        >
                          {user.user_type === 'admin' ? 'Admin' : 'Salesperson'}
                        </span>
                      </TableCell>
                      <TableCell className="px-6 py-4">
                        <span
                          className={`text-xs font-semibold px-2.5 py-1 rounded-full border ${
                            isUserDisabled
                              ? 'bg-rose-500/10 border-rose-500/20 text-rose-400'
                              : 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400'
                          }`}
                        >
                          {isUserDisabled ? 'Disabled' : 'Active'}
                        </span>
                      </TableCell>
                      <TableCell className="px-6 py-4 text-xs text-slate-400 font-medium">
                        <div className="flex items-center gap-1.5">
                          <Calendar className="w-3.5 h-3.5 text-slate-500" />
                          <span>{new Date(user.created_at).toLocaleDateString()}</span>
                        </div>
                      </TableCell>
                      <TableCell className="px-6 py-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <Link href={`/admin/users/${user.id}/edit`}>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-8.5 w-8.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800/40"
                              title="Edit User"
                            >
                              <Edit className="w-4 h-4" />
                            </Button>
                          </Link>
                          
                          <Button
                            variant="ghost"
                            size="icon"
                            disabled={isPending && togglingId === user.id}
                            onClick={() => handleToggleStatus(user.id, user.status, user.name)}
                            className={`h-8.5 w-8.5 rounded-lg ${
                              isUserDisabled
                                ? 'text-emerald-400 hover:text-white hover:bg-emerald-500/20'
                                : 'text-rose-400 hover:text-white hover:bg-rose-500/20'
                            }`}
                            title={isUserDisabled ? 'Enable Account' : 'Disable Account'}
                          >
                            {isPending && togglingId === user.id ? (
                              <Loader2 className="w-4 h-4 animate-spin text-slate-400" />
                            ) : isUserDisabled ? (
                              <UserCheck className="w-4 h-4" />
                            ) : (
                              <UserX className="w-4 h-4" />
                            )}
                          </Button>
                        </div>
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
