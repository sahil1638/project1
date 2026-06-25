import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';
import { CartClient } from '@/app/(customer)/customer/cart/CartClient';

export const metadata = {
  title: 'Shopping Cart | Label B2B',
  description: 'Manage cart items and checkout label orders.',
  alternates: {
    canonical: '/customer/cart',
  },
};

export default async function CustomerCartPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    redirect('/login');
  }

  // Fetch all cart items with detailed joined product specifications
  const { data: cartItems, error } = await supabase
    .from('cart_items')
    .select(`
      *,
      products (
        *,
        paper_types (name),
        paper_colors (name),
        label_sizes (width, height, unit),
        core_sizes (value, unit),
        ups_masters (value)
      )
    `)
    .eq('customer_id', user.id);

  if (error) {
    console.error('Error fetching cart items:', error.message);
  }

  return (
    <div className="flex-1 p-6 md:p-8 space-y-6 w-full">
      <CartClient initialCartItems={cartItems || []} />
    </div>
  );
}
