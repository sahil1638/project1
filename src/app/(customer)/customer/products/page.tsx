import { createClient } from '@/lib/supabase/server';
import { CustomerProductsClient } from '@/app/(customer)/customer/products/CustomerProductsClient';

export const metadata = {
  title: 'Label Catalog | Label B2B',
  description: 'Browse available label dimensions and specifications.',
  alternates: {
    canonical: '/customer/products',
  },
};

export default async function CustomerProductsPage() {
  const supabase = await createClient();

  // Fetch active products without any stock/inventory references
  const { data: products, error } = await supabase
    .from('products')
    .select(`
      *,
      paper_types (name),
      paper_colors (name),
      label_sizes (width, height, unit),
      core_sizes (value, unit),
      ups_masters (value)
    `)
    .eq('is_active', true)
    .order('created_at', { ascending: false });

  if (error) {
    console.error('Error fetching label catalog:', error.message);
  }

  return (
    <div className="flex-1 p-6 md:p-8 w-full space-y-6">
      <CustomerProductsClient initialProducts={products || []} />
    </div>
  );
}
