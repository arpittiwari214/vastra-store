'use client';

import { useState } from 'react';
import { ProductWithRelations, ProductVariant } from '@/types/schema';
import { Button } from '@/components/ui/Button';
import { Heart, ShieldCheck, Ruler } from 'lucide-react';
import { Badge } from '@/components/ui/Badge';
import { useCartStore } from '@/store/cart';

interface ProductInfoProps {
  product: ProductWithRelations;
}

export function ProductInfo({ product }: ProductInfoProps) {
  const [selectedVariant, setSelectedVariant] = useState<ProductVariant | null>(
    product.variants?.[0] || null
  );
  const [quantity, setQuantity] = useState(1);
  const { addItem, openDrawer } = useCartStore();

  const formatPrice = (amount: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const currentPrice = Number(product.price) + Number(selectedVariant?.price_adjustment || 0);
  const currentComparePrice = product.compare_at_price 
    ? Number(product.compare_at_price) + Number(selectedVariant?.price_adjustment || 0)
    : null;

  const availableStock = selectedVariant?.inventory?.quantity || 0;
  const isOutOfStock = availableStock === 0;

  const handleAddToCart = () => {
    if (isOutOfStock || !selectedVariant) return;

    addItem({
      productId: product.id,
      variantId: selectedVariant.id,
      name: product.name,
      slug: product.slug,
      color: selectedVariant.color || undefined,
      sku: selectedVariant.sku,
      price: currentPrice,
      compareAtPrice: currentComparePrice || undefined,
      quantity,
      imageUrl: product.images.find(img => img.is_primary)?.url || product.images[0]?.url || '',
      gstRate: product.gst_rate
    });
  };

  return (
    <div className="flex flex-col space-y-6">
      {/* Badges & Title */}
      <div>
        <div className="flex gap-2 mb-3">
          {product.is_new_arrival && <Badge variant="dark">New Arrival</Badge>}
          {product.is_best_seller && <Badge variant="gold">Best Seller</Badge>}
        </div>
        <h1 className="text-3xl md:text-4xl font-playfair font-semibold text-Primary-950 mb-2">
          {product.name}
        </h1>
        <p className="text-Primary-600 text-sm">SKU: {selectedVariant?.sku || 'N/A'}</p>
      </div>

      {/* Pricing */}
      <div className="flex items-end space-x-3">
        <span className="text-2xl font-semibold text-Primary-950">
          {formatPrice(currentPrice)}
        </span>
        {currentComparePrice && (
          <span className="text-lg text-Primary-400 line-through mb-0.5">
            {formatPrice(currentComparePrice)}
          </span>
        )}
        <span className="text-xs text-Primary-500 mb-1 ml-2">Inclusive of all taxes</span>
      </div>

      {/* Short Description */}
      {product.short_description && (
        <p className="text-Primary-700 leading-relaxed">
          {product.short_description}
        </p>
      )}

      {/* Variants (Colors) */}
      {product.variants && product.variants.length > 0 && product.variants[0].color && (
        <div>
          <div className="flex justify-between items-center mb-3">
            <h3 className="font-medium text-Primary-950">
              Color: <span className="text-Primary-600 font-normal">{selectedVariant?.color}</span>
            </h3>
          </div>
          <div className="flex flex-wrap gap-3">
            {product.variants.map((variant) => (
              <button
                key={variant.id}
                onClick={() => {
                  setSelectedVariant(variant);
                  setQuantity(1);
                }}
                className={`w-10 h-10 rounded-full border-2 transition-all ${
                  selectedVariant?.id === variant.id ? 'border-Secondary-500 scale-110' : 'border-Primary-200 hover:border-Primary-400'
                }`}
                style={{ backgroundColor: variant.color_code || '#ccc' }}
                title={variant.color || 'Variant'}
                aria-label={`Select ${variant.color}`}
              />
            ))}
          </div>
        </div>
      )}

      {/* Actions */}
      <div className="space-y-4 pt-4 border-t border-Primary-200">
        <div className="flex gap-4">
          <div className="flex items-center border border-Primary-200 rounded">
            <button 
              className="px-4 py-3 text-Primary-600 hover:bg-Primary-50 transition-colors disabled:opacity-50"
              onClick={() => setQuantity(Math.max(1, quantity - 1))}
              disabled={isOutOfStock}
            >-</button>
            <span className="w-10 text-center font-medium text-Primary-950">{quantity}</span>
            <button 
              className="px-4 py-3 text-Primary-600 hover:bg-Primary-50 transition-colors disabled:opacity-50"
              onClick={() => setQuantity(Math.min(availableStock, quantity + 1))}
              disabled={isOutOfStock}
            >+</button>
          </div>
          <Button 
            variant="primary" 
            className="flex-1 text-lg uppercase tracking-wide"
            disabled={isOutOfStock}
            onClick={handleAddToCart}
          >
            {isOutOfStock ? 'Out of Stock' : 'Add to Cart'}
          </Button>
          <Button variant="ghost" className="px-4 border border-Primary-200">
            <Heart className="w-5 h-5" />
          </Button>
        </div>
        <Button variant="secondary" className="w-full text-lg uppercase tracking-wide border-2" disabled={isOutOfStock}>
          Buy it Now
        </Button>
      </div>

      {/* Trust & Meta */}
      <div className="grid grid-cols-2 gap-4 py-6 text-sm text-Primary-700 border-b border-Primary-200">
        <div className="flex items-center space-x-2">
          <ShieldCheck className="w-5 h-5 text-Secondary-600" />
          <span>Authentic Handcrafted</span>
        </div>
        <div className="flex items-center space-x-2">
          <Ruler className="w-5 h-5 text-Secondary-600" />
          <span>Standard Dimensions</span>
        </div>
      </div>

      {/* Details Accordion (Static for now, can be extracted to component) */}
      <div className="space-y-4 text-sm">
        {product.fabric && (
          <div className="grid grid-cols-3 py-2 border-b border-Primary-100">
            <span className="font-medium text-Primary-950">Fabric</span>
            <span className="col-span-2 text-Primary-700">{product.fabric}</span>
          </div>
        )}
        {product.work_type && (
          <div className="grid grid-cols-3 py-2 border-b border-Primary-100">
            <span className="font-medium text-Primary-950">Work</span>
            <span className="col-span-2 text-Primary-700">{product.work_type}</span>
          </div>
        )}
        {product.origin_region && (
          <div className="grid grid-cols-3 py-2 border-b border-Primary-100">
            <span className="font-medium text-Primary-950">Origin</span>
            <span className="col-span-2 text-Primary-700">{product.origin_region}</span>
          </div>
        )}
        <div className="grid grid-cols-3 py-2 border-b border-Primary-100">
          <span className="font-medium text-Primary-950">Blouse</span>
          <span className="col-span-2 text-Primary-700">{product.blouse_included ? 'Unstitched Blouse Included' : 'No Blouse'}</span>
        </div>
      </div>
    </div>
  );
}
