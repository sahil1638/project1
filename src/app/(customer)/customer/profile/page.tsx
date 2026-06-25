import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';
import { CustomerSignOutButton } from './CustomerSignOutButton';
import { Building, Landmark, Mail, Phone, ShieldCheck } from '@/components/icons';

export const metadata = {
  title: 'My Profile | Label B2B',
  description: 'View your B2B account profile specifications.',
  alternates: {
    canonical: '/customer/profile',
  },
};

export default async function CustomerProfilePage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    redirect('/login');
  }

  const { data: profile, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .single();

  if (error || !profile) {
    redirect('/login');
  }

  return (
    <div className="flex-1 p-6 md:p-8 w-full space-y-6">
      <div className="soft-card overflow-hidden">
        <div className="p-6 md:p-8">
          <div className="flex flex-col sm:flex-row sm:items-center gap-4">
            <div className="w-16 h-16 rounded-2xl bg-indigo-50 border border-indigo-200/80 flex items-center justify-center font-bold text-indigo-650 text-2xl shrink-0">
              {profile.name ? profile.name[0].toUpperCase() : 'U'}
            </div>
            <div className="min-w-0">
              <h2 className="text-2xl font-bold text-slate-900 font-heading truncate">{profile.name}</h2>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-teal-50 text-teal-700 border border-teal-200 mt-2">
                <ShieldCheck className="w-3.5 h-3.5 text-teal-650" />
                Approved Customer
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 mt-8">
            <section className="rounded-2xl border border-slate-150 bg-slate-50/60 p-5">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-4">
                B2B Entity
              </h3>
              <div className="divide-y divide-slate-200/80">
                <div className="flex items-start gap-3 py-3 first:pt-0">
                  <Building className="w-5 h-5 text-indigo-650 mt-0.5 shrink-0" />
                  <div className="min-w-0">
                    <p className="text-xs text-slate-500 font-medium">Company Registered Name</p>
                    <p className="text-sm font-semibold text-slate-850 mt-0.5 break-words">{profile.company_name || '-'}</p>
                  </div>
                </div>
                <div className="flex items-start gap-3 py-3 last:pb-0">
                  <Landmark className="w-5 h-5 text-indigo-650 mt-0.5 shrink-0" />
                  <div className="min-w-0">
                    <p className="text-xs text-slate-500 font-medium">GSTIN</p>
                    <p className="text-sm font-mono font-semibold text-slate-850 mt-0.5 uppercase tracking-wide break-all">
                      {profile.gst_number || '-'}
                    </p>
                  </div>
                </div>
              </div>
            </section>

            <section className="rounded-2xl border border-slate-150 bg-slate-50/60 p-5">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-4">
                Primary Contact
              </h3>
              <div className="divide-y divide-slate-200/80">
                <div className="flex items-start gap-3 py-3 first:pt-0">
                  <Mail className="w-5 h-5 text-indigo-655 mt-0.5 shrink-0" />
                  <div className="min-w-0">
                    <p className="text-xs text-slate-500 font-medium">Email Address</p>
                    <p className="text-sm font-semibold text-slate-850 mt-0.5 break-all">{profile.email}</p>
                  </div>
                </div>
                <div className="flex items-start gap-3 py-3 last:pb-0">
                  <Phone className="w-5 h-5 text-indigo-655 mt-0.5 shrink-0" />
                  <div className="min-w-0">
                    <p className="text-xs text-slate-500 font-medium">Mobile Number</p>
                    <p className="text-sm font-semibold text-slate-850 mt-0.5">{profile.mobile_number}</p>
                  </div>
                </div>
              </div>
            </section>
          </div>

          <div className="mt-6 flex justify-end border-t border-slate-100 pt-5">
            <CustomerSignOutButton />
          </div>
        </div>
      </div>
    </div>
  );
}
