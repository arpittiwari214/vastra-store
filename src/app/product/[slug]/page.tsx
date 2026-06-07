import { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getProductBySlug } from '@/lib/supabase/products';
import { ProductGallery } from '@/components/product/ProductGallery';
import { ProductInfo } from '@/components/product/ProductInfo';
import { RelatedProducts } from '@/components/product/RelatedProducts';
import { Breadcrumbs } from '@/components/shop/Breadcrumbs';

export const revalidate = 300; // 5 minute cache for PDP to balance inventory freshness

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const resolvedParams = await params;
  const product = await getProductBySlug(resolvedParams.slug);
  
  if (!product) {
    return { title: 'Product Not Found' };
  }

  const primaryImage = product.images.find(img => img.is_primary)?.url || product.images[0]?.url;

  return {
    title: product.seo_title || `${product.name} | Vastra`,
    description: product.seo_description || product.short_description || `Buy ${product.name} online at Vastra.`,
    openGraph: {
      title: product.seo_title || product.name,
      description: product.seo_description || product.short_description || '',
      images: primaryImage ? [{ url: primaryImage }] : [],
    }
  };
}

export default async function ProductPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const resolvedParams = await params;
  const product = await getProductBySlug(resolvedParams.slug);
  
  if (!product) {
    notFound();
  }

  // Generate JSON-LD Schema
  const primaryImage = product.images.find(img => img.is_primary)?.url || product.images[0]?.url;
  const inStock = product.variants?.some(v => (v.inventory?.quantity || 0) > 0);

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.name,
    image: primaryImage,
    description: product.description || product.short_description,
    sku: product.variants?.[0]?.sku,
    offers: {
      '@type': 'Offer',
      url: `https://vastra.com/product/${product.slug}`,
      priceCurrency: 'INR',
      price: product.price,
      availability: inStock ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock',
      itemCondition: 'https://schema.org/NewCondition'
    },
    aggregateRating: product.total_reviews > 0 ? {
      '@type': 'AggregateRating',
      ratingValue: product.avg_rating,
      reviewCount: product.total_reviews
    } : undefined
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Breadcrumbs items={[
          { label: 'Shop', href: '/shop' },
          { label: product.category?.name || 'Category', href: `/shop/${product.category?.slug}` },
          { label: product.name }
        ]} />

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 mb-16">
          <ProductGallery images={product.images} />
          
          <div className="lg:pl-8">
            <ProductInfo product={product} />
          </div>
        </div>

        {/* Detailed Description */}
        <div className="max-w-3xl mx-auto py-12 border-t border-Primary-200">
          <h2 className="text-2xl font-playfair font-semibold text-Primary-950 mb-6 text-center">
            Product Details
          </h2>
          <div 
            className="prose prose-Primary max-w-none text-Primary-700 leading-relaxed"
            dangerouslySetInnerHTML={{ __html: product.description || '<p>No description available.</p>' }}
          />
        </div>
      </div>

      <RelatedProducts 
        categoryId={product.category_id!} 
        currentProductId={product.id} 
      />
    </>
  );
}
