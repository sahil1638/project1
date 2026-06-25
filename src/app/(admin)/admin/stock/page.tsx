import { createClient } from '@/lib/supabase/server';
import { StockClient } from '@/app/(admin)/admin/stock/StockClient';

export const metadata = {
  title: 'Stock Management | Label B2B',
  description: 'Manage B2B label roll inventory levels.',
  alternates: {
    canonical: '/admin/stock',
  },
};

export default async function StockPage() {
  const supabase = await createClient();

  // Fetch active products with their specifications and stock entries
  const { data: productsStock, error } = await supabase
    .from('products')
    .select(`
      *,
      stock (
        roll_count,
        updated_at,
        profiles (name)
      ),
      paper_types (name),
      paper_colors (name),
      label_sizes (width, height, unit),
      core_sizes (value, unit),
      ups_masters (value)
    `)
    .eq('is_active', true)
    .order('created_at', { ascending: false });

  if (error) {
    console.error('Error fetching stock data:', error.message);
  }

  return (
    <div className="flex-1 p-6 md:p-8 space-y-6 w-full">
      <StockClient initialProductsStock={productsStock || []} />
    </div>
  );
}
