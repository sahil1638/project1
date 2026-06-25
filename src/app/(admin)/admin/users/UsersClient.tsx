'use client';

import { useState, useTransition } from 'react';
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
} from '@/components/icons';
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
import { Pagination, usePagination } from '@/components/ui/pagination';
import { UserModal } from '@/components/users/UserModal';
import type { UserRecord } from '@/components/users/UserForm';

interface UsersClientProps {
  initialUsers: UserRecord[];
  currentUserId: string;
}

export function UsersClient({ initialUsers, currentUserId }: UsersClientProps) {
  const router = useRouter();
  const toast = useToast();
  const [isPending, startTransition] = useTransition();

  const [searchTerm, setSearchTerm] = useState('');
  const [togglingId, setTogglingId] = useState<string | null>(null);

  // Modal state
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<UserRecord | null>(null);

  const filteredUsers = initialUsers.filter(
    (user) =>
      user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const {
    currentPage,
    pageSize,
    paginatedItems: paginatedUsers,
    resetPage,
    setPage,
  } = usePagination(filteredUsers);

  const handleToggleStatus = (userId: string, currentStatus: string, name: string) => {
    if (userId === currentUserId) {
      toast.error('You cannot disable your own administrator account.');
      return;
    }

    const nextIsEnabled = currentStatus === 'disabled';

    setTogglingId(userId);
    startTransition(async () => {
      const res = await toggleUserStatusAction(userId, nextIsEnabled);
      setTogglingId(null);

      if (res.success) {
        toast.success(
          `${name} account has been ${nextIsEnabled ? 'enabled' : 'disabled'} successfully.`,
          'Status Updated'
        );
        router.refresh();
      } else {
        toast.error(res.error || 'Failed to update user status.', 'Operation Failed');
      }
    });
  };

  return (
    <div className="space-y-6">
      {/* Header Panel */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-2">
        <Button
          onClick={() => setIsAddOpen(true)}
          className="self-start md:self-auto bg-indigo-650 hover:bg-indigo-700 text-white font-medium shadow-[0_4px_12px_rgba(79,70,229,0.1)] px-5 py-2.5 rounded-xl flex items-center gap-2 border border-indigo-100/10 transition-colors duration-200 cursor-pointer"
        >
          <UserPlus className="w-4 h-4" />
          <span>Add Internal User</span>
        </Button>
      </div>

      {/* Filter and Search Panel */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-200 pb-2">
        <div className="text-sm font-semibold text-slate-700 flex items-center gap-2">
          <Users className="w-5 h-5 text-indigo-550" />
          <span>
            Showing {filteredUsers.length} of {initialUsers.length} users
          </span>
        </div>
        <div className="relative w-full md:w-72">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <Input
            placeholder="Search by name or email..."
            value={searchTerm}
            onChange={(e) => {
              setSearchTerm(e.target.value);
              resetPage();
            }}
            className="pl-10 h-11 bg-white border-slate-200 text-slate-800 placeholder:text-slate-400 rounded-xl focus-visible:ring-indigo-650/30"
          />
        </div>
      </div>

      {/* Users Table */}
      <div className="soft-card overflow-hidden">
        <div className="overflow-x-auto">
          <Table>
            <TableHeader className="bg-slate-50/70 border-b border-slate-200/85">
              <TableRow className="border-slate-200 hover:bg-slate-50/10">
                <TableHead className="text-slate-650 font-bold px-6 py-4">User Details</TableHead>
                <TableHead className="text-slate-650 font-bold px-6 py-4">Email</TableHead>
                <TableHead className="text-slate-650 font-bold px-6 py-4">Role</TableHead>
                <TableHead className="text-slate-650 font-bold px-6 py-4">Status</TableHead>
                <TableHead className="text-slate-650 font-bold px-6 py-4">Registered Date</TableHead>
                <TableHead className="text-slate-650 font-bold px-6 py-4 text-right">
                  Actions
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredUsers.length === 0 ? (
                <TableRow className="border-slate-100 hover:bg-transparent">
                  <TableCell colSpan={6} className="text-center py-12 text-slate-400 text-sm">
                    No internal users found matching your search.
                  </TableCell>
                </TableRow>
              ) : (
                paginatedUsers.map((user) => {
                  const isSelf = user.id === currentUserId;
                  const isUserDisabled = user.status === 'disabled';

                  return (
                    <TableRow
                      key={user.id}
                      className="border-slate-100 hover:bg-slate-50/60 transition-colors duration-150"
                    >
                      <TableCell className="px-6 py-4">
                        <div className="font-semibold text-slate-800 flex items-center gap-2">
                          <span>{user.name}</span>
                          {isSelf && (
                            <span className="text-[10px] bg-indigo-50 border border-indigo-200 text-indigo-650 font-semibold px-2 py-0.5 rounded-full">
                              You
                            </span>
                          )}
                        </div>
                      </TableCell>
                      <TableCell className="px-6 py-4 text-xs text-slate-500 font-medium">
                        {user.email}
                      </TableCell>
                      <TableCell className="px-6 py-4">
                        <span
                          className={`text-xs font-bold px-2.5 py-1 rounded-full border ${user.user_type === 'admin'
                              ? 'bg-purple-50 border-purple-200 text-purple-700'
                              : 'bg-blue-50 border-blue-200 text-blue-700'
                            }`}
                        >
                          {user.user_type === 'admin' ? 'Admin' : 'Salesperson'}
                        </span>
                      </TableCell>
                      <TableCell className="px-6 py-4">
                        <span
                          className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-bold border ${isUserDisabled
                              ? 'bg-rose-50 border-rose-200 text-rose-700'
                              : 'bg-teal-50 border-teal-200 text-teal-700'
                            }`}
                        >
                          <span
                            className={`w-1.5 h-1.5 rounded-full ${isUserDisabled ? 'bg-rose-500' : 'bg-teal-500'
                              }`}
                          />
                          {isUserDisabled ? 'Disabled' : 'Active'}
                        </span>
                      </TableCell>
                      <TableCell className="px-6 py-4 text-xs text-slate-550 font-medium">
                        <div className="flex items-center gap-1.5">
                          <Calendar className="w-3.5 h-3.5 text-slate-400" />
                          <span>
                            {new Date(user.created_at).toLocaleDateString('en-IN', {
                              day: 'numeric',
                              month: 'short',
                              year: 'numeric',
                            })}
                          </span>
                        </div>
                      </TableCell>
                      <TableCell className="px-6 py-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => {
                              setEditingUser(user);
                              setIsEditOpen(true);
                            }}
                            className="h-8.5 w-8.5 rounded-lg text-slate-405 hover:text-slate-800 hover:bg-slate-100 transition-colors duration-150 cursor-pointer"
                            data-tooltip="Edit User"
                          >
                            <Edit className="w-4 h-4" />
                          </Button>

                          <Button
                            variant="ghost"
                            size="icon"
                            disabled={isSelf || (isPending && togglingId === user.id)}
                            onClick={() => {
                              if (isSelf) return;
                              handleToggleStatus(user.id, user.status, user.name);
                            }}
                            className={`h-8.5 w-8.5 rounded-lg transition-colors duration-150 cursor-pointer ${isSelf
                                ? 'text-slate-300 cursor-not-allowed hover:bg-transparent'
                                : isUserDisabled
                                  ? 'text-teal-600 hover:text-teal-800 hover:bg-teal-50'
                                  : 'text-rose-500 hover:text-rose-700 hover:bg-rose-50'
                              }`}
                            data-tooltip={
                              isSelf
                                ? 'Own Account'
                                : isUserDisabled
                                  ? 'Enable'
                                  : 'Disable'
                            }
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
        <Pagination
          totalItems={filteredUsers.length}
          currentPage={currentPage}
          pageSize={pageSize}
          onPageChange={setPage}
        />
      </div>

      {/* Add User Modal */}
      <UserModal
        mode="create"
        isOpen={isAddOpen}
        onOpenChange={(open) => {
          setIsAddOpen(open);
        }}
        onSuccess={() => {
          setIsAddOpen(false);
          router.refresh();
        }}
      />

      {/* Edit User Modal */}
      {editingUser && (
        <UserModal
          mode="edit"
          isOpen={isEditOpen}
          onOpenChange={(open) => {
            if (!open) setEditingUser(null);
            setIsEditOpen(open);
          }}
          onSuccess={() => {
            setIsEditOpen(false);
            setEditingUser(null);
            router.refresh();
          }}
          targetUser={editingUser}
        />
      )}
    </div>
  );
}
