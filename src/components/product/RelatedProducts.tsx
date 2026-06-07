import { getProducts } from '@/lib/supabase/products';
import { ProductCard } from '@/components/ui/ProductCard';

interface RelatedProductsProps {
  categoryId: string;
  currentProductId: string;
}

export async function RelatedProducts({ categoryId, currentProductId }: RelatedProductsProps) {
  // Fetch up to 5 products in the same category, we'll filter out the current one
  // In a real app we might fetch by a generic 'related' logic or tags
  const { data } = await getProducts({ limit: 5 });
  
  const related = data.filter(p => p.id !== currentProductId).slice(0, 4);

  if (related.length === 0) return null;

  return (
    <section className="py-16 border-t border-Primary-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <h2 className="text-3xl font-playfair font-semibold text-Primary-950 text-center mb-10">
          You May Also Like
        </h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
          {related.map((product) => (
            <ProductCard
              key={product.id}
              title={product.name}
              price={product.price}
              compareAtPrice={product.compare_at_price || undefined}
              imageUrl={product.images.find(img => img.is_primary)?.url || product.images[0]?.url || 'https://images.unsplash.com/photo-1610189014603-4f51e06be336?w=800&q=80'}
              isNewArrival={product.is_new_arrival}
              slug={`/product/${product.slug}`}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
