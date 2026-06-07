import React from 'react';
import Link from 'next/link';

const FABRICS = [
  { name: 'Banarasi', image: 'https://images.unsplash.com/photo-1610030469983-98e550d615ef?auto=format&fit=crop&w=300&q=80' },
  { name: 'Kanjeevaram', image: 'https://images.unsplash.com/photo-1595777457583-95e059d581b8?auto=format&fit=crop&w=300&q=80' },
  { name: 'Chiffon', image: 'https://images.unsplash.com/photo-1615886615783-a006c62483d9?auto=format&fit=crop&w=300&q=80' },
  { name: 'Cotton', image: 'https://images.unsplash.com/photo-1601058269784-9125f46bb138?auto=format&fit=crop&w=300&q=80' },
  { name: 'Organza', image: 'https://images.unsplash.com/photo-1583391733958-d25e61c19400?auto=format&fit=crop&w=300&q=80' },
  { name: 'Tissue', image: 'https://images.unsplash.com/photo-1610030469550-136440db7f34?auto=format&fit=crop&w=300&q=80' },
];

export function CategoryShowcase() {
  return (
    <section className="py-24 bg-neutral-50 overflow-hidden">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-12 text-center">
          <h2 className="font-serif text-3xl md:text-4xl text-primary-950 mb-4">Shop by Fabric</h2>
          <p className="text-neutral-600 max-w-2xl mx-auto">
            Explore our diverse range of authentic weaves, from the opulent zari of Banaras to the lightweight elegance of Chiffon.
          </p>
        </div>
        
        {/* Horizontal scroll on mobile, grid on desktop */}
        <div className="flex overflow-x-auto pb-8 -mx-4 px-4 sm:mx-0 sm:px-0 sm:grid sm:grid-cols-3 lg:grid-cols-6 gap-6 sm:pb-0 hide-scrollbar">
          {FABRICS.map((fabric) => (
            <Link 
              key={fabric.name} 
              href={`/shop/${fabric.name.toLowerCase()}`}
              className="group flex flex-col items-center flex-shrink-0 w-32 sm:w-auto"
            >
              <div className="h-32 w-32 rounded-full overflow-hidden mb-4 shadow-subtle border-2 border-white ring-1 ring-neutral-200 transition-all duration-300 group-hover:ring-secondary-400 group-hover:shadow-elegant">
                <img 
                  src={fabric.image} 
                  alt={fabric.name} 
                  className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110"
                />
              </div>
              <span className="font-serif text-lg text-primary-950 group-hover:text-secondary-600 transition-colors">
                {fabric.name}
              </span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
