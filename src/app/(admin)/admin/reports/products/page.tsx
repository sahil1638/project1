import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';
import { ReportsProductsClient } from '@/app/(admin)/admin/reports/products/ReportsProductsClient';

export const metadata = {
  title: 'Products Report | Label B2B Admin',
  description: 'Download CSV reports and analyze product configuration dimensions.',
};

export default async function AdminReportsProductsPage() {
  const supabase = await createClient();

  // Verify internal auth session
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) {
    redirect('/login');
  }

  const { data: profile } = await supabase
    .from('profiles')
    .select('user_type, status')
    .eq('id', user.id)
    .single();

  if (!profile || profile.status !== 'approved' || (profile.user_type !== 'admin' && profile.user_type !== 'salesperson')) {
    redirect('/login');
  }

  // Fetch product catalog specs for preview
  const { data: products, error } = await supabase
    .from('products')
    .select(`
      id,
      winding_type,
      rolls_per_box,
      labels_per_roll,
      is_active,
      paper_types (name),
      paper_colors (name),
      label_sizes (width, height, unit),
      core_sizes (value, unit),
      ups_masters (value)
    `)
    .order('created_at', { ascending: false });

  if (error) {
    console.error('Error fetching reports products preview:', error.message);
  }

  return <ReportsProductsClient initialProducts={(products as any) || []} />;
}
