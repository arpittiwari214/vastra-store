'use server';

import { getAdminServerClient, logAdminAction } from '@/lib/auth/rbac';

export async function createProductAction(formData: FormData) {
  try {
    const { supabase, user } = await getAdminServerClient();

    const name = formData.get('name') as string;
    const sku = formData.get('sku') as string;
    const category_id = formData.get('categoryId') as string;
    const status = formData.get('status') as string;
    const description = formData.get('description') as string;
    const price = parseFloat(formData.get('price') as string);
    const compareAtPriceRaw = formData.get('compareAtPrice');
    const compare_at_price = compareAtPriceRaw ? parseFloat(compareAtPriceRaw as string) : null;
    const gst_rate = parseFloat(formData.get('gstRate') as string);
    
    // Auto-generate slug from name
    const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '');

    // 1. Insert Product
    const { data: product, error: productError } = await supabase
      .from('products')
      .insert({
        category_id,
        name,
        slug,
        description,
        price,
        compare_at_price,
        sku,
        gst_rate,
        status,
        seo_title: name,
        seo_description: description?.substring(0, 160) || ''
      })
      .select('id')
      .single();

    if (productError) return { error: productError.message };

    // 2. Insert Images
    const imageUrlsRaw = formData.get('imageUrls') as string;
    if (imageUrlsRaw) {
      const urls: string[] = JSON.parse(imageUrlsRaw);
      
      const imageInserts = urls.map((url, index) => ({
        product_id: product.id,
        url,
        alt_text: `${name} - Image ${index + 1}`,
        display_order: index
      }));

      if (imageInserts.length > 0) {
        const { error: imageError } = await supabase.from('product_images').insert(imageInserts);
        if (imageError) console.error("Image Insert Error:", imageError);
      }
    }

    // 3. Log Action
    await logAdminAction(user.id, 'CREATE_PRODUCT', `products:${product.id}`, { name, sku });

    return { success: true, productId: product.id };

  } catch (error: any) {
    return { error: error.message };
  }
}
