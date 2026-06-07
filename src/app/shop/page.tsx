import { getProducts, getCategories, ProductFilterParams } from '@/lib/supabase/products';
import { getCategories as fetchAllCategories } from '@/lib/supabase/categories';
import { ProductCard } from '@/components/ui/ProductCard';
import { FilterSidebar } from '@/components/shop/FilterSidebar';
import { SortDropdown } from '@/components/shop/SortDropdown';
import { Breadcrumbs } from '@/components/shop/Breadcrumbs';

export const revalidate = 3600; // 1 hour cache

export const metadata = {
  title: 'Shop Premium Ethnic Wear | Vastra',
  description: 'Discover our exclusive collection of luxury sarees, handwoven textiles, and premium ethnic wear. From classic Banarasi to delicate chiffon.',
};

export default async function ShopPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>
}) {
  const params = await searchParams;
  
  // Extract search params
  const queryParams: ProductFilterParams = {
    query: typeof params.q === 'string' ? params.q : undefined,
    fabric: Array.isArray(params.fabric) ? params.fabric : params.fabric ? [params.fabric] : [],
    minPrice: params.minPrice ? Number(params.minPrice) : undefined,
    maxPrice: params.maxPrice ? Number(params.maxPrice) : undefined,
    sortBy: params.sortBy as any,
    page: params.page ? Number(params.page) : 1,
  };

  const [productsResponse, categories] = await Promise.all([
    getProducts(queryParams),
    fetchAllCategories()
  ]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <Breadcrumbs items={[{ label: 'Shop' }]} />
      
      <div className="flex justify-between items-end mb-8">
        <div>
          <h1 className="text-4xl font-playfair font-semibold text-Primary-950 mb-2">
            {queryParams.query ? `Search Results for "${queryParams.query}"` : 'All Collection'}
          </h1>
          <p className="text-Primary-600">Showing {productsResponse.data.length} of {productsResponse.count} products</p>
        </div>
        <SortDropdown />
      </div>

      <div className="flex flex-col lg:flex-row gap-8">
        {/* Sidebar */}
        <FilterSidebar categories={categories} />

        {/* Product Grid */}
        <div className="flex-1">
          {productsResponse.data.length > 0 ? (
            <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4 md:gap-6">
              {productsResponse.data.map((product) => (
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
          ) : (
            <div className="text-center py-20 bg-Primary-50 rounded-lg">
              <h2 className="text-2xl font-playfair font-semibold text-Primary-950 mb-2">No products found</h2>
              <p className="text-Primary-600">Try adjusting your filters or search criteria.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
