import { getProducts } from '@/lib/supabase/products';
import { ProductCard } from '@/components/ui/ProductCard';

interface RelatedProductsProps {
  categoryId: string;
  currentProductId: string;
}

export async function RelatedProducts({ categoryId, currentProductId }: RelatedProductsProps) {
  const { data } = await getProducts({ limit: 5 });
  
  const related = data.filter(p => p.id !== currentProductId).slice(0, 4);

  if (related.length === 0) return null;

  return (
    <section className="py-16 border-t border-primary-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <h2 className="font-serif text-3xl font-semibold text-primary-950 text-center mb-10">
          You May Also Like
        </h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
          {related.map((product) => (
            <ProductCard
              key={product.id}
              id={product.id}
              name={product.name}
              price={product.price}
              compareAtPrice={product.compare_at_price || undefined}
              imageUrl={product.images.find(img => img.is_primary)?.url || product.images[0]?.url || '/images/model.png'}
              badge={product.is_new_arrival ? 'New' : product.is_best_seller ? 'Bestseller' : undefined}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
