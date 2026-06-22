'use client';

import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import {
  Search,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Package,
  Layers,
  HelpCircle,
  ShoppingCart,
} from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { addToCartAction } from '@/features/cart/actions';

interface ProductRecord {
  id: string;
  paper_type_id: string;
  paper_color_id: string;
  label_size_id: string;
  ups_id: string;
  core_size_id: string;
  winding_type: 'in' | 'out';
  rolls_per_box: number;
  labels_per_roll: number;
  is_active: boolean;
  created_at: string;
  paper_types?: { name: string } | null;
  paper_colors?: { name: string } | null;
  label_sizes?: { width: number; height: number; unit: string } | null;
  core_sizes?: { value: number; unit: string } | null;
  ups_masters?: { value: number } | null;
}

interface CustomerProductsClientProps {
  initialProducts: ProductRecord[];
}

export function CustomerProductsClient({ initialProducts }: CustomerProductsClientProps) {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState('');
  const [isPending, startTransition] = useTransition();

  // Quantity input states mapped by product ID
  const [quantities, setQuantities] = useState<Record<string, string>>({});
  // Loading states mapped by product ID (specifically for "adding" animations)
  const [addingId, setAddingId] = useState<string | null>(null);

  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // Filter products by search query
  const filteredProducts = initialProducts.filter((product) => {
    const search = searchQuery.toLowerCase();
    const paperName = product.paper_types?.name.toLowerCase() || '';
    const colorName = product.paper_colors?.name.toLowerCase() || '';
    const sizeName = product.label_sizes
      ? `${product.label_sizes.width}x${product.label_sizes.height} ${product.label_sizes.unit}`.toLowerCase()
      : '';
    const coreName = product.core_sizes
      ? `${product.core_sizes.value} ${product.core_sizes.unit}`.toLowerCase()
      : '';

    return (
      paperName.includes(search) ||
      colorName.includes(search) ||
      sizeName.includes(search) ||
      coreName.includes(search)
    );
  });

  const getQuantity = (productId: string) => {
    return quantities[productId] || '1';
  };

  const handleQuantityChange = (productId: string, value: string) => {
    setQuantities((prev) => ({
      ...prev,
      [productId]: value,
    }));
  };

  const handleAddToCart = (product: ProductRecord) => {
    setErrorMsg(null);
    const qtyStr = getQuantity(product.id);
    const boxes = parseInt(qtyStr, 10);

    if (isNaN(boxes) || boxes < 1) {
      setErrorMsg('Please specify a positive box count.');
      return;
    }

    setAddingId(product.id);

    startTransition(async () => {
      const res = await addToCartAction(product.id, boxes);
      setAddingId(null);
      if (res.success) {
        showTemporarySuccess(`Added ${boxes} box(es) of ${product.paper_types?.name} to your cart!`);
        router.refresh();
      } else {
        setErrorMsg(res.error || 'Failed to add item to cart.');
      }
    });
  };

  const showTemporarySuccess = (message: string) => {
    setSuccessMsg(message);
    setTimeout(() => setSuccessMsg(null), 3000);
  };

  return (
    <div className="space-y-6">
      {/* Header section */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-slate-900/40 border border-slate-800 p-6 rounded-2xl backdrop-blur-md">
        <div>
          <h1 className="text-2xl font-bold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-indigo-200 via-white to-teal-200">
            Label Catalog
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Browse standard B2B label configurations and place order requests directly to your shopping cart.
          </p>
        </div>

        {/* Search Input */}
        <div className="relative w-full md:w-72">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
          <Input
            type="text"
            placeholder="Search by size, material..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10 bg-slate-950/60 border-slate-800 text-slate-100 placeholder:text-slate-500 rounded-xl focus-visible:ring-indigo-600/50"
          />
        </div>
      </div>

      {/* Action outcomes alerts */}
      {successMsg && (
        <div className="flex items-center gap-2 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 p-4 rounded-xl text-sm animate-in fade-in slide-in-from-top-2 duration-300">
          <CheckCircle2 className="w-5 h-5 flex-shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      {errorMsg && (
        <div className="flex items-center gap-2 bg-rose-500/10 border border-rose-500/20 text-rose-400 p-4 rounded-xl text-sm animate-in fade-in slide-in-from-top-2 duration-300">
          <AlertCircle className="w-5 h-5 flex-shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Catalog Grid */}
      {filteredProducts.length === 0 ? (
        <div className="bg-slate-900/40 border border-slate-800 p-12 text-center text-slate-500 rounded-2xl">
          No configurations available matching your search parameters.
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredProducts.map((product) => (
            <div
              key={product.id}
              className="bg-slate-900/40 border border-slate-800 rounded-2xl p-6 backdrop-blur-md flex flex-col justify-between hover:border-slate-700/80 transition-all duration-300 hover:scale-[1.01]"
            >
              {/* Product Specifications Card Header */}
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
                    {product.paper_types?.name}
                  </span>
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-slate-800 text-slate-300 border border-slate-700">
                    {product.paper_colors?.name}
                  </span>
                </div>

                <div>
                  <h3 className="text-xl font-bold text-white tracking-tight">
                    {product.label_sizes
                      ? `${product.label_sizes.width} x ${product.label_sizes.height} ${product.label_sizes.unit}`
                      : '—'}
                  </h3>
                  <p className="text-xs text-slate-400 mt-1">
                    Standard Configuration spec sheet
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-y-3 gap-x-2 border-t border-b border-slate-800/60 py-4 text-xs">
                  <div>
                    <span className="text-slate-500 block">UPS Layout</span>
                    <span className="font-semibold text-slate-300 mt-0.5 block">
                      {product.ups_masters ? `${product.ups_masters.value} UPS` : '—'}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-500 block">Core Size</span>
                    <span className="font-semibold text-slate-300 mt-0.5 block">
                      {product.core_sizes ? `${product.core_sizes.value} ${product.core_sizes.unit}` : '—'}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-500 block">Winding Direction</span>
                    <span className="font-semibold text-slate-300 mt-0.5 block uppercase">
                      Winding {product.winding_type}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-500 block">Labels per Roll</span>
                    <span className="font-semibold text-slate-300 mt-0.5 block">
                      {product.labels_per_roll.toLocaleString()}
                    </span>
                  </div>
                </div>

                <div className="flex items-center justify-between text-xs text-slate-400 pt-1">
                  <div className="flex items-center gap-1.5">
                    <Package className="w-4 h-4 text-teal-400" />
                    <span>Packing: **{product.rolls_per_box} rolls/box**</span>
                  </div>
                </div>
              </div>

              {/* Add to Cart Actions Footer */}
              <div className="mt-6 pt-4 border-t border-slate-800/60 space-y-4">
                <div className="flex items-center gap-3">
                  <div className="flex-1 space-y-1">
                    <Label htmlFor={`qty-${product.id}`} className="text-[10px] uppercase font-bold text-slate-500 tracking-wider">
                      Boxes Required
                    </Label>
                    <Input
                      id={`qty-${product.id}`}
                      type="number"
                      min="1"
                      value={getQuantity(product.id)}
                      onChange={(e) => handleQuantityChange(product.id, e.target.value)}
                      className="bg-slate-950 border-slate-800 text-slate-100 rounded-xl focus-visible:ring-indigo-600/50 font-bold"
                    />
                  </div>
                  <div className="pt-5">
                    <span className="text-xs text-slate-500 font-semibold block">
                      Total Rolls: **{(parseInt(getQuantity(product.id), 10) || 1) * product.rolls_per_box}**
                    </span>
                  </div>
                </div>

                <Button
                  onClick={() => handleAddToCart(product)}
                  disabled={addingId !== null}
                  className="w-full bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl py-2.5 font-medium shadow-md shadow-indigo-600/10 flex items-center justify-center gap-2 border border-indigo-500/20"
                >
                  {addingId === product.id ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Adding to Cart...</span>
                    </>
                  ) : (
                    <>
                      <ShoppingCart className="w-4 h-4" />
                      <span>Add to Cart</span>
                    </>
                  )}
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
