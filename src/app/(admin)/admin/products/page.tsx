import { createClient } from '@/lib/supabase/server';
import { ProductsClient } from '@/app/(admin)/admin/products/ProductsClient';

export const metadata = {
  title: 'Product Catalog | Label B2B',
  description: 'Manage the B2B product catalog and configurations.',
};

export default async function ProductsPage() {
  const supabase = await createClient();

  // Fetch products with their related specifications
  const productsQuery = supabase
    .from('products')
    .select(`
      *,
      paper_types (name),
      paper_colors (name),
      label_sizes (width, height, unit),
      core_sizes (value, unit),
      ups_masters (value)
    `)
    .order('created_at', { ascending: false });

  // Fetch active master parameters for the dropdowns
  const [
    productsRes,
    paperTypesRes,
    paperColorsRes,
    coreSizesRes,
    labelSizesRes,
    upsMastersRes,
  ] = await Promise.all([
    productsQuery,
    supabase.from('paper_types').select('*').eq('is_active', true).order('name', { ascending: true }),
    supabase.from('paper_colors').select('*').eq('is_active', true).order('name', { ascending: true }),
    supabase.from('core_sizes').select('*').eq('is_active', true).order('value', { ascending: true }),
    supabase.from('label_sizes').select('*').eq('is_active', true).order('width', { ascending: true }),
    supabase.from('ups_masters').select('*').eq('is_active', true).order('value', { ascending: true }),
  ]);

  return (
    <div className="flex-1 p-6 md:p-8 space-y-6 max-w-7xl mx-auto w-full">
      <ProductsClient
        initialProducts={productsRes.data || []}
        paperTypes={paperTypesRes.data || []}
        paperColors={paperColorsRes.data || []}
        coreSizes={coreSizesRes.data || []}
        labelSizes={labelSizesRes.data || []}
        upsMasters={upsMastersRes.data || []}
      />
    </div>
  );
}
