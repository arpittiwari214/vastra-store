import React from 'react';
import { Star, BadgeCheck } from 'lucide-react';

const REVIEWS = [
  {
    id: 1,
    name: "Priya Sharma",
    verified: true,
    rating: 5,
    text: "The Kanjeevaram silk is absolutely breathtaking. Wore it for my sister's wedding and received endless compliments. The quality of the zari is exceptional.",
    productName: "Crimson Kanjeevaram Silk",
    image: "https://images.unsplash.com/photo-1583391733958-d25e61c19400?auto=format&fit=crop&w=150&q=80"
  },
  {
    id: 2,
    name: "Ananya Patel",
    verified: true,
    rating: 5,
    text: "I was skeptical about buying an expensive Banarasi online, but Vastra exceeded my expectations. The packaging was premium, and the saree is a true heirloom.",
    productName: "Midnight Bloom Banarasi",
    image: "https://images.unsplash.com/photo-1610030469983-98e550d615ef?auto=format&fit=crop&w=150&q=80"
  },
  {
    id: 3,
    name: "Meera Reddy",
    verified: true,
    rating: 4,
    text: "Beautiful chiffon saree, perfectly lightweight for summer wear. Shipping to the US was surprisingly fast (arrived in 5 days). Will be purchasing again.",
    productName: "Emerald Georgette Drape",
    image: "https://images.unsplash.com/photo-1615886615783-a006c62483d9?auto=format&fit=crop&w=150&q=80"
  }
];

export function Testimonials() {
  return (
    <section className="py-24 bg-neutral-100 border-y border-neutral-200">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-12 text-center">
          <h2 className="font-serif text-3xl md:text-4xl text-primary-950 mb-4">Loved by Thousands</h2>
          <p className="text-neutral-600">Real stories from our Vastra family worldwide.</p>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {REVIEWS.map((review) => (
            <div key={review.id} className="bg-white p-6 shadow-subtle border border-neutral-100 flex flex-col">
              {/* Product Thumbnail */}
              <div className="flex items-center gap-4 mb-6 pb-6 border-b border-neutral-100">
                <img src={review.image} alt={review.productName} className="w-12 h-12 rounded-full object-cover" />
                <div>
                  <p className="text-xs text-neutral-500 uppercase tracking-wider">Reviewed Item</p>
                  <p className="text-sm font-medium text-primary-950">{review.productName}</p>
                </div>
              </div>
              
              {/* Review Content */}
              <div className="flex gap-1 mb-4">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className={`h-4 w-4 ${i < review.rating ? 'fill-secondary-500 text-secondary-500' : 'text-neutral-300'}`} />
                ))}
              </div>
              <p className="text-neutral-700 text-sm leading-relaxed mb-6 flex-grow">
                "{review.text}"
              </p>
              
              {/* Customer Info */}
              <div className="flex items-center justify-between mt-auto">
                <span className="font-serif text-primary-950 text-lg">{review.name}</span>
                {review.verified && (
                  <span className="flex items-center text-xs font-medium text-success-500 bg-success-500/10 px-2 py-1 rounded-sm">
                    <BadgeCheck className="h-3 w-3 mr-1" />
                    Verified
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
