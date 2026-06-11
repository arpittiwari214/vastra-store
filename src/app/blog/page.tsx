import React from 'react';
import { Metadata } from 'next';
import Link from 'next/link';
import Image from 'next/image';
import { createAdminClient } from '@/lib/supabase/server';
import { Calendar, Clock, User, BookOpen } from 'lucide-react';

export const metadata: Metadata = {
  title: 'Blog | The Vastra Journal',
  description: 'Style guides, fabric deep-dives, artisan spotlights, and stories from the world of luxury Indian ethnic wear.',
};

interface BlogPost {
  id: string;
  title: string;
  slug: string;
  excerpt: string | null;
  content: string | null;
  cover_image_url: string | null;
  author: string | null;
  published_at: string | null;
  reading_time_minutes: number | null;
  is_published: boolean;
  tags: string[] | null;
  created_at: string;
  blog_categories: {
    name: string;
    slug: string;
  } | null;
}

export default async function BlogPage() {
  const supabase = createAdminClient();

  const { data: posts, error } = await supabase
    .from('blog_posts')
    .select('*, blog_categories(name, slug)')
    .eq('is_published', true)
    .order('published_at', { ascending: false });

  if (error) {
    console.error('Error fetching blog posts:', error);
  }

  const blogPosts: BlogPost[] = posts || [];

  return (
    <div className="min-h-screen bg-neutral-50">
      {/* Hero Section */}
      <section className="relative bg-primary-950 text-white overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute inset-0" style={{
            backgroundImage: `radial-gradient(circle at 25% 25%, rgba(198,144,50,0.3) 0%, transparent 50%),
                             radial-gradient(circle at 75% 75%, rgba(198,144,50,0.2) 0%, transparent 50%)`,
          }} />
        </div>
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 sm:py-28 text-center">
          <p className="text-[11px] font-semibold uppercase tracking-[0.3em] text-secondary-400 mb-4">
            Stories &middot; Style &middot; Heritage
          </p>
          <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl text-white tracking-tight mb-4">
            The Vastra Journal
          </h1>
          <p className="text-neutral-300 max-w-lg mx-auto text-base sm:text-lg">
            Explore the artistry behind our collections — fabric deep-dives, styling guides, and artisan spotlights.
          </p>
        </div>
      </section>

      {/* Blog Posts Grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
        {blogPosts.length === 0 ? (
          /* Empty State */
          <div className="text-center py-20">
            <div className="w-16 h-16 mx-auto mb-6 rounded-full bg-neutral-100 flex items-center justify-center">
              <BookOpen className="w-7 h-7 text-neutral-400" />
            </div>
            <h2 className="font-serif text-2xl sm:text-3xl text-primary-950 mb-4">
              Stories Coming Soon
            </h2>
            <p className="text-neutral-500 max-w-md mx-auto leading-relaxed">
              Check back for style guides, fabric deep-dives, and artisan spotlights.
            </p>
            <Link
              href="/"
              className="inline-block mt-8 px-6 py-3 bg-primary-950 text-white text-sm font-medium tracking-wider uppercase hover:bg-primary-900 transition-colors"
            >
              Back to Home
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8 lg:gap-10">
            {blogPosts.map((post) => (
              <BlogCard key={post.id} post={post} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

function BlogCard({ post }: { post: BlogPost }) {
  const formattedDate = post.published_at
    ? new Date(post.published_at).toLocaleDateString('en-IN', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      })
    : '';

  return (
    <article className="group flex flex-col">
      {/* Cover Image */}
      <Link href={`/blog/${post.slug}`} className="relative aspect-[3/2] w-full overflow-hidden bg-neutral-100 mb-5">
        {post.cover_image_url ? (
          <img
            src={post.cover_image_url}
            alt={post.title}
            className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
          />
        ) : (
          <div className="h-full w-full flex items-center justify-center bg-primary-50">
            <BookOpen className="w-10 h-10 text-primary-200" />
          </div>
        )}

        {/* Category Badge */}
        {post.blog_categories && (
          <div className="absolute top-3 left-3 z-10">
            <span className="inline-block bg-white/90 backdrop-blur-sm px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.15em] text-primary-950">
              {post.blog_categories.name}
            </span>
          </div>
        )}
      </Link>

      {/* Content */}
      <div className="flex flex-col flex-1">
        {/* Meta */}
        <div className="flex items-center gap-3 text-xs text-neutral-400 mb-3">
          {formattedDate && (
            <span className="flex items-center gap-1">
              <Calendar className="w-3 h-3" />
              {formattedDate}
            </span>
          )}
          {post.reading_time_minutes && (
            <span className="flex items-center gap-1">
              <Clock className="w-3 h-3" />
              {post.reading_time_minutes} min read
            </span>
          )}
        </div>

        {/* Title */}
        <Link href={`/blog/${post.slug}`}>
          <h2 className="font-serif text-xl lg:text-2xl text-primary-950 hover:text-primary-800 transition-colors leading-snug mb-2">
            {post.title}
          </h2>
        </Link>

        {/* Excerpt */}
        {post.excerpt && (
          <p className="text-sm text-neutral-600 leading-relaxed line-clamp-3 mb-4 flex-1">
            {post.excerpt}
          </p>
        )}

        {/* Author */}
        {post.author && (
          <div className="flex items-center gap-2 pt-4 border-t border-neutral-100">
            <div className="w-7 h-7 rounded-full bg-primary-100 flex items-center justify-center">
              <User className="w-3.5 h-3.5 text-primary-700" />
            </div>
            <span className="text-xs font-medium text-neutral-600">{post.author}</span>
          </div>
        )}
      </div>
    </article>
  );
}
