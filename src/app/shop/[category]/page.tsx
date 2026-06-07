import { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getProducts, ProductFilterParams } from '@/lib/supabase/products';
import { getCategories, getCategoryBySlug } from '@/lib/supabase/categories';
import { ProductCard } from '@/components/ui/ProductCard';
import { FilterSidebar } from '@/components/shop/FilterSidebar';
import { SortDropdown } from '@/components/shop/SortDropdown';
import { Breadcrumbs } from '@/components/shop/Breadcrumbs';

export const revalidate = 3600;

export async function generateMetadata({ params }: { params: Promise<{ category: string }> }): Promise<Metadata> {
  const resolvedParams = await params;
  const category = await getCategoryBySlug(resolvedParams.category);
  
  if (!category) {
    return { title: 'Category Not Found' };
  }

  return {
    title: category.seo_title || `${category.name} Sarees & Ethnic Wear | Vastra`,
    description: category.seo_description || category.description || `Shop our latest collection of ${category.name}.`,
  };
}

export default async function CategoryPage({
  params,
  searchParams,
}: {
  params: Promise<{ category: string }>;
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const resolvedParams = await params;
  const resolvedSearchParams = await searchParams;

  const category = await getCategoryBySlug(resolvedParams.category);
  
  if (!category) {
    notFound();
  }

  const queryParams: ProductFilterParams = {
    category: resolvedParams.category,
    fabric: Array.isArray(resolvedSearchParams.fabric) ? resolvedSearchParams.fabric : resolvedSearchParams.fabric ? [resolvedSearchParams.fabric] : [],
    minPrice: resolvedSearchParams.minPrice ? Number(resolvedSearchParams.minPrice) : undefined,
    maxPrice: resolvedSearchParams.maxPrice ? Number(resolvedSearchParams.maxPrice) : undefined,
    sortBy: resolvedSearchParams.sortBy as any,
    page: resolvedSearchParams.page ? Number(resolvedSearchParams.page) : 1,
  };

  const [productsResponse, categories] = await Promise.all([
    getProducts(queryParams),
    getCategories()
  ]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <Breadcrumbs items={[
        { label: 'Shop', href: '/shop' },
        { label: category.name }
      ]} />
      
      <div className="flex justify-between items-end mb-8">
        <div>
          <h1 className="text-4xl font-playfair font-semibold text-Primary-950 mb-2">
            {category.name}
          </h1>
          <p className="text-Primary-600 max-w-2xl text-sm mb-2">{category.description}</p>
          <p className="text-Primary-500 text-sm">Showing {productsResponse.data.length} of {productsResponse.count} products</p>
        </div>
        <SortDropdown />
      </div>

      <div className="flex flex-col lg:flex-row gap-8">
        <FilterSidebar categories={categories} currentCategory={category.slug} />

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
              <p className="text-Primary-600">Try adjusting your filters.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
