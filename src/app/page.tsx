import { Hero } from '@/components/home/Hero';
import { TrustStrip } from '@/components/home/TrustStrip';
import { FeaturedCollections } from '@/components/home/FeaturedCollections';
import { BestSellers } from '@/components/home/BestSellers';
import { NewArrivals } from '@/components/home/NewArrivals';
import { CategoryShowcase } from '@/components/home/CategoryShowcase';
import { BrandStory } from '@/components/home/BrandStory';
import { InstagramGallery } from '@/components/home/InstagramGallery';
import { Testimonials } from '@/components/home/Testimonials';
import { Newsletter } from '@/components/home/Newsletter';

export default function Home() {
  return (
    <>
      <Hero />
      <TrustStrip />
      <FeaturedCollections />
      <BestSellers />
      <NewArrivals />
      <CategoryShowcase />
      <BrandStory />
      <InstagramGallery />
      <Testimonials />
      <Newsletter />
    </>
  );
}
