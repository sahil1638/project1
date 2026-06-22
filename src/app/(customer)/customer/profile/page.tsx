import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';
import { User, Building, Landmark, Mail, Phone, ShieldCheck } from 'lucide-react';

export const metadata = {
  title: 'My Profile | Label B2B',
  description: 'View your B2B account profile specifications.',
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
    <div className="flex-1 p-6 md:p-8 space-y-6 max-w-4xl mx-auto w-full">
      {/* Header card */}
      <div className="bg-slate-900/40 border border-slate-800 p-6 rounded-2xl backdrop-blur-md">
        <h1 className="text-2xl font-bold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-indigo-200 via-white to-teal-200">
          Account Profile
        </h1>
        <p className="text-sm text-slate-400 mt-1">
          Your registered B2B account details. This information is strictly read-only for security and auditing purposes.
        </p>
      </div>

      {/* Profile info list */}
      <div className="bg-slate-900/40 border border-slate-800 rounded-2xl backdrop-blur-md p-6 md:p-8 space-y-6">
        <div className="flex items-center gap-4 border-b border-slate-800/60 pb-6">
          <div className="w-16 h-16 rounded-full bg-indigo-500/10 border border-indigo-500/30 flex items-center justify-center font-bold text-indigo-400 text-2xl">
            {profile.name ? profile.name[0].toUpperCase() : 'U'}
          </div>
          <div>
            <h2 className="text-xl font-bold text-white">{profile.name}</h2>
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-teal-500/10 text-teal-400 border border-teal-500/20 mt-1">
              <ShieldCheck className="w-3.5 h-3.5" />
              Approved Customer
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
          {/* Company Details */}
          <div className="space-y-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 border-b border-slate-800/40 pb-2">
              B2B Entity Information
            </h3>

            <div className="flex items-start gap-3">
              <Building className="w-5 h-5 text-indigo-400/80 mt-0.5" />
              <div>
                <p className="text-xs text-slate-500 font-medium">Company Registered Name</p>
                <p className="text-sm font-semibold text-slate-200 mt-0.5">{profile.company_name || '—'}</p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Landmark className="w-5 h-5 text-indigo-400/80 mt-0.5" />
              <div>
                <p className="text-xs text-slate-500 font-medium">GSTIN (India GST Number)</p>
                <p className="text-sm font-mono font-semibold text-slate-200 mt-0.5 uppercase tracking-wide">
                  {profile.gst_number || '—'}
                </p>
              </div>
            </div>
          </div>

          {/* Contact Details */}
          <div className="space-y-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 border-b border-slate-800/40 pb-2">
              Primary Contact Details
            </h3>

            <div className="flex items-start gap-3">
              <Mail className="w-5 h-5 text-indigo-400/80 mt-0.5" />
              <div>
                <p className="text-xs text-slate-500 font-medium">Email Address</p>
                <p className="text-sm font-semibold text-slate-200 mt-0.5">{profile.email}</p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Phone className="w-5 h-5 text-indigo-400/80 mt-0.5" />
              <div>
                <p className="text-xs text-slate-500 font-medium">Mobile Number</p>
                <p className="text-sm font-semibold text-slate-200 mt-0.5">{profile.mobile_number}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Security notice banner */}
        <div className="bg-slate-950/60 border border-slate-800 p-4 rounded-xl text-xs text-slate-400 leading-relaxed mt-4">
          <p>
            ⚠️ **Security Compliance Notice:** Profile credentials and identification documents (including GSTIN and legal entity name) cannot be updated directly from this panel. If you need to revise any registered information, please contact the administrator team at support@company.com with the appropriate verification documents.
          </p>
        </div>
      </div>
    </div>
  );
}
