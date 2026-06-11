import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { Heart, Trash2 } from 'lucide-react';
import Link from 'next/link';
import Image from 'next/image';

export default async function WishlistPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) redirect('/login');

  const { data: wishlist } = await supabase
    .from('wishlists')
    .select(`
      id,
      products (
        id, name, slug, price,
        images (url)
      )
    `)
    .eq('user_id', user.id);

  async function removeFromWishlist(formData: FormData) {
    'use server';
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) redirect('/login');

    const wishlistId = formData.get('wishlistId') as string;

    await supabase
      .from('wishlists')
      .delete()
      .eq('id', wishlistId)
      .eq('user_id', user.id);

    revalidatePath('/account/wishlist');
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-playfair font-semibold text-Primary-950">My Wishlist</h1>

      {(!wishlist || wishlist.length === 0) ? (
        <div className="bg-white p-12 rounded-lg shadow-sm border border-Primary-200 text-center">
          <Heart className="w-12 h-12 text-Primary-300 mx-auto mb-4" />
          <h2 className="text-lg font-medium text-Primary-950 mb-2">Your wishlist is empty</h2>
          <p className="text-Primary-600 mb-6">Save your favorite luxury items here to find them easily later.</p>
          <Link href="/shop" className="inline-block bg-Secondary-600 text-white px-6 py-2 rounded hover:bg-Secondary-700 transition-colors">
            Explore Collections
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {wishlist.map((item) => {
            // @ts-ignore
            const product = item.products;
            if (!product) return null;
            const imageUrl = product.images?.[0]?.url || 'https://via.placeholder.com/300';
            
            return (
              <div key={item.id} className="bg-white rounded-lg shadow-sm border border-Primary-200 overflow-hidden group">
                <Link href={`/product/${product.slug}`} className="block relative aspect-[3/4] bg-Primary-50">
                  <Image src={imageUrl} alt={product.name} fill className="object-cover group-hover:scale-105 transition-transform duration-500" />
                </Link>
                <div className="p-4">
                  <h3 className="font-playfair font-medium text-Primary-950 truncate mb-1">{product.name}</h3>
                  <p className="text-Secondary-700 font-semibold mb-4">₹{product.price}</p>
                  
                  <form action={removeFromWishlist}>
                    <input type="hidden" name="wishlistId" value={item.id} />
                    <button
                      type="submit"
                      className="w-full py-2 border border-Primary-300 rounded text-sm font-medium text-Primary-700 hover:bg-red-50 hover:text-red-600 hover:border-red-200 transition-colors flex items-center justify-center gap-2"
                    >
                      <Trash2 className="w-4 h-4" />
                      Remove from Wishlist
                    </button>
                  </form>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
