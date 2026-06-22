import { createClient } from '@/lib/supabase/server';
import { MastersClient } from '@/app/(admin)/admin/masters/MastersClient';

export const metadata = {
  title: 'Masters Parameters | Label B2B',
  description: 'Manage B2B label manufacturing parameters.',
};

export default async function MastersPage() {
  const supabase = await createClient();

  // Fetch all master data in parallel
  const [
    paperTypesRes,
    paperColorsRes,
    coreSizesRes,
    labelSizesRes,
    upsMastersRes,
  ] = await Promise.all([
    supabase.from('paper_types').select('*').order('name', { ascending: true }),
    supabase.from('paper_colors').select('*').order('name', { ascending: true }),
    supabase.from('core_sizes').select('*').order('value', { ascending: true }),
    supabase.from('label_sizes').select('*').order('width', { ascending: true }),
    supabase.from('ups_masters').select('*').order('value', { ascending: true }),
  ]);

  return (
    <div className="flex-1 p-6 md:p-8 space-y-6 max-w-7xl mx-auto w-full">
      <MastersClient
        initialPaperTypes={paperTypesRes.data || []}
        initialPaperColors={paperColorsRes.data || []}
        initialCoreSizes={coreSizesRes.data || []}
        initialLabelSizes={labelSizesRes.data || []}
        initialUpsMasters={upsMastersRes.data || []}
      />
    </div>
  );
}
