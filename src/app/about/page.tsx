import type { Metadata } from 'next';
import Link from 'next/link';
import { Gem, Hand, Leaf, Landmark } from 'lucide-react';

export const metadata: Metadata = {
  title: 'About Vastra | Our Story & Heritage',
  description:
    'Discover the story behind Vastra — born from a passion for preserving India\'s rich textile heritage and bringing authentic handcrafted sarees to modern women.',
};

const values = [
  {
    icon: Gem,
    title: 'Authenticity',
    description:
      'Every saree we offer is sourced directly from master weavers, ensuring genuineness of craft, material, and provenance. No mass-produced imitations — only the real art of India\'s looms.',
  },
  {
    icon: Hand,
    title: 'Craftsmanship',
    description:
      'Our sarees embody centuries-old techniques passed down through generations. From intricate zari work to delicate hand-embroidery, each piece is a testament to human artistry.',
  },
  {
    icon: Leaf,
    title: 'Sustainability',
    description:
      'We champion natural dyes, organic fibres, and ethical production. By supporting traditional handloom methods, we reduce waste and preserve eco-friendly practices rooted in heritage.',
  },
  {
    icon: Landmark,
    title: 'Heritage',
    description:
      'India\'s textile legacy spans millennia. We are committed to keeping these living traditions alive by connecting the artisans who create them with the women who cherish them.',
  },
];

export default function AboutPage() {
  return (
    <>
      {/* Hero Section */}
      <section className="relative bg-primary-950 text-white py-24 md:py-36 overflow-hidden">
        {/* Decorative gold line */}
        <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-secondary-500 to-transparent" />
        <div className="max-w-4xl mx-auto px-4 sm:px-6 text-center">
          <p className="text-secondary-400 tracking-[0.35em] uppercase text-sm mb-6 font-sans">
            Est. 2024 · Varanasi, India
          </p>
          <h1 className="text-5xl md:text-7xl font-serif text-white mb-6 tracking-tight">
            Our Story
          </h1>
          <div className="w-16 h-px bg-secondary-500 mx-auto mb-8" />
          <p className="text-neutral-300 text-lg md:text-xl leading-relaxed max-w-2xl mx-auto font-sans">
            Where centuries of Indian textile heritage meet the sensibilities of
            the modern woman.
          </p>
        </div>
        <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-secondary-500 to-transparent" />
      </section>

      {/* Brand Story Section */}
      <section className="py-16 md:py-24 bg-neutral-50">
        <div className="max-w-4xl mx-auto px-4 sm:px-6">
          <div className="grid md:grid-cols-2 gap-12 md:gap-16 items-center">
            <div>
              <h2 className="text-3xl md:text-4xl font-serif text-primary-950 mb-6">
                Born from a Passion for Preserving Beauty
              </h2>
              <div className="w-12 h-px bg-secondary-500 mb-8" />
              <div className="space-y-5 text-neutral-600 leading-relaxed font-sans">
                <p>
                  Vastra was born from a passion for preserving India&apos;s rich
                  textile heritage. Founded with the vision of bringing authentic
                  handcrafted sarees to modern women, we bridge the gap between
                  ancient artistry and contemporary elegance.
                </p>
                <p>
                  In a world of fast fashion and fleeting trends, we chose a
                  different path — one that honours the patient hands of the
                  weaver, the wisdom of natural dyes, and the stories woven into
                  every thread. Each saree in our collection is not merely a
                  garment; it is a piece of living history.
                </p>
                <p>
                  From the silk-laden lanes of Varanasi to the vibrant looms of
                  Kanchipuram, we travel across India to curate pieces that
                  represent the pinnacle of handloom excellence. Our relationships
                  with artisan families span years, built on mutual respect,
                  fair trade, and a shared love for the craft.
                </p>
              </div>
            </div>
            <div className="relative">
              <div className="aspect-[4/5] bg-gradient-to-br from-primary-100 via-secondary-100 to-primary-50 rounded-sm overflow-hidden">
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="text-center p-8">
                    <div className="w-20 h-20 mx-auto mb-6 rounded-full border-2 border-secondary-400 flex items-center justify-center">
                      <span className="font-serif text-3xl text-primary-950">V</span>
                    </div>
                    <p className="font-serif text-xl text-primary-950 italic">
                      &ldquo;Every thread tells a story,
                      <br />
                      every weave carries a legacy.&rdquo;
                    </p>
                  </div>
                </div>
              </div>
              {/* Decorative border */}
              <div className="absolute -bottom-3 -right-3 w-full h-full border border-secondary-400 rounded-sm -z-10" />
            </div>
          </div>
        </div>
      </section>

      {/* Values Section */}
      <section className="py-16 md:py-24 bg-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="text-center mb-16">
            <p className="text-secondary-500 tracking-[0.3em] uppercase text-xs mb-4 font-sans font-medium">
              What We Stand For
            </p>
            <h2 className="text-3xl md:text-4xl font-serif text-primary-950 mb-4">
              Our Values
            </h2>
            <div className="w-16 h-px bg-secondary-500 mx-auto" />
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {values.map((value) => {
              const Icon = value.icon;
              return (
                <div
                  key={value.title}
                  className="group text-center p-8 bg-neutral-50 border border-neutral-200 rounded-sm hover:border-secondary-400 hover:shadow-[var(--shadow-elegant)] transition-all duration-500"
                >
                  <div className="w-14 h-14 mx-auto mb-6 rounded-full bg-primary-950 flex items-center justify-center group-hover:bg-secondary-500 transition-colors duration-500">
                    <Icon className="w-6 h-6 text-secondary-400 group-hover:text-white transition-colors duration-500" />
                  </div>
                  <h3 className="text-xl font-serif text-primary-950 mb-3">
                    {value.title}
                  </h3>
                  <p className="text-neutral-500 text-sm leading-relaxed font-sans">
                    {value.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Artisan Section */}
      <section className="py-16 md:py-24 bg-primary-950 text-white relative overflow-hidden">
        <div className="absolute inset-0 opacity-5">
          <div
            className="absolute inset-0"
            style={{
              backgroundImage:
                'radial-gradient(circle at 25% 25%, rgba(198,144,50,0.3) 0%, transparent 50%), radial-gradient(circle at 75% 75%, rgba(198,144,50,0.2) 0%, transparent 50%)',
            }}
          />
        </div>
        <div className="max-w-4xl mx-auto px-4 sm:px-6 text-center relative z-10">
          <p className="text-secondary-400 tracking-[0.3em] uppercase text-xs mb-4 font-sans font-medium">
            The Hands Behind the Art
          </p>
          <h2 className="text-3xl md:text-4xl font-serif text-white mb-6">
            Supporting 200+ Artisan Families
          </h2>
          <div className="w-16 h-px bg-secondary-500 mx-auto mb-10" />

          <div className="grid md:grid-cols-3 gap-8 mb-12">
            <div className="p-6">
              <p className="text-4xl md:text-5xl font-serif text-secondary-400 mb-2">
                200+
              </p>
              <p className="text-neutral-400 text-sm font-sans tracking-wide uppercase">
                Artisan Families
              </p>
            </div>
            <div className="p-6">
              <p className="text-4xl md:text-5xl font-serif text-secondary-400 mb-2">
                12
              </p>
              <p className="text-neutral-400 text-sm font-sans tracking-wide uppercase">
                States Across India
              </p>
            </div>
            <div className="p-6">
              <p className="text-4xl md:text-5xl font-serif text-secondary-400 mb-2">
                30+
              </p>
              <p className="text-neutral-400 text-sm font-sans tracking-wide uppercase">
                Weaving Traditions
              </p>
            </div>
          </div>

          <p className="text-neutral-300 leading-relaxed max-w-2xl mx-auto font-sans text-lg">
            At the heart of Vastra are the artisans — the weavers, dyers, and
            embroiderers whose families have practised these crafts for
            generations. We work directly with over 200 artisan families across
            India, ensuring fair wages, sustainable livelihoods, and the
            continuation of their extraordinary traditions. When you choose
            Vastra, you are not just buying a saree — you are investing in a
            community, a culture, and a legacy.
          </p>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 md:py-24 bg-neutral-50">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 text-center">
          <h2 className="text-3xl md:text-4xl font-serif text-primary-950 mb-4">
            Experience the Art of Indian Weaving
          </h2>
          <p className="text-neutral-500 mb-10 max-w-xl mx-auto font-sans">
            Discover our curated collections of handwoven sarees, each one a
            masterpiece of heritage and elegance.
          </p>
          <Link
            href="/shop"
            className="inline-block bg-primary-950 text-white px-10 py-4 text-sm tracking-[0.2em] uppercase font-sans font-medium hover:bg-secondary-600 transition-colors duration-300 rounded-sm"
          >
            Explore Our Collections
          </Link>
        </div>
      </section>
    </>
  );
}
