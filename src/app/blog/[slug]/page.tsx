import React from 'react';
import { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { createAdminClient } from '@/lib/supabase/server';
import { ArrowLeft, Calendar, Clock, Tag } from 'lucide-react';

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
  seo_title: string | null;
  seo_description: string | null;
  created_at: string;
  blog_categories: {
    name: string;
    slug: string;
  } | null;
}

interface PageProps {
  params: Promise<{ slug: string }>;
}

async function getPost(slug: string): Promise<BlogPost | null> {
  const supabase = createAdminClient();

  const { data, error } = await supabase
    .from('blog_posts')
    .select('*, blog_categories(name, slug)')
    .eq('slug', slug)
    .eq('is_published', true)
    .single();

  if (error || !data) return null;
  return data as BlogPost;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPost(slug);

  if (!post) {
    return { title: 'Post Not Found | Vastra' };
  }

  return {
    title: post.seo_title || `${post.title} | The Vastra Journal`,
    description: post.seo_description || post.excerpt || `Read "${post.title}" on The Vastra Journal.`,
    openGraph: {
      title: post.title,
      description: post.excerpt || undefined,
      images: post.cover_image_url ? [{ url: post.cover_image_url }] : undefined,
      type: 'article',
      publishedTime: post.published_at || undefined,
      authors: post.author ? [post.author] : undefined,
    },
  };
}

export default async function BlogPostPage({ params }: PageProps) {
  const { slug } = await params;
  const post = await getPost(slug);

  if (!post) {
    notFound();
  }

  const formattedDate = post.published_at
    ? new Date(post.published_at).toLocaleDateString('en-IN', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      })
    : '';

  return (
    <div className="min-h-screen bg-white">
      <article className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
        {/* Back Link */}
        <Link
          href="/blog"
          className="inline-flex items-center gap-2 text-sm text-neutral-500 hover:text-primary-950 transition-colors mb-10 group"
        >
          <ArrowLeft className="w-4 h-4 transition-transform group-hover:-translate-x-1" />
          Back to Journal
        </Link>

        {/* Meta Bar */}
        <div className="flex flex-wrap items-center gap-3 mb-6">
          {post.blog_categories && (
            <Link
              href={`/blog?category=${post.blog_categories.slug}`}
              className="inline-block bg-primary-50 text-primary-800 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.15em] hover:bg-primary-100 transition-colors"
            >
              {post.blog_categories.name}
            </Link>
          )}
          {formattedDate && (
            <span className="flex items-center gap-1.5 text-xs text-neutral-400">
              <Calendar className="w-3.5 h-3.5" />
              {formattedDate}
            </span>
          )}
          {post.reading_time_minutes && (
            <span className="flex items-center gap-1.5 text-xs text-neutral-400">
              <Clock className="w-3.5 h-3.5" />
              {post.reading_time_minutes} min read
            </span>
          )}
        </div>

        {/* Title */}
        <h1 className="font-serif text-3xl sm:text-4xl lg:text-5xl text-primary-950 leading-tight mb-6 tracking-tight">
          {post.title}
        </h1>

        {/* Author */}
        {post.author && (
          <div className="flex items-center gap-3 mb-10 pb-8 border-b border-neutral-100">
            <div className="w-10 h-10 rounded-full bg-primary-100 flex items-center justify-center">
              <span className="text-sm font-semibold text-primary-700">
                {post.author.charAt(0).toUpperCase()}
              </span>
            </div>
            <div>
              <p className="text-sm font-medium text-primary-950">{post.author}</p>
              <p className="text-xs text-neutral-400">Vastra Journal</p>
            </div>
          </div>
        )}

        {/* Cover Image */}
        {post.cover_image_url && (
          <div className="relative aspect-[16/9] w-full overflow-hidden bg-neutral-100 mb-10">
            <img
              src={post.cover_image_url}
              alt={post.title}
              className="h-full w-full object-cover"
            />
          </div>
        )}

        {/* Article Content */}
        {post.content && (
          <div
            className="prose prose-neutral prose-lg max-w-none
              prose-headings:font-serif prose-headings:text-primary-950 prose-headings:tracking-tight prose-headings:font-normal
              prose-h2:text-2xl prose-h2:mt-10 prose-h2:mb-4
              prose-h3:text-xl prose-h3:mt-8 prose-h3:mb-3
              prose-p:text-neutral-700 prose-p:leading-relaxed
              prose-a:text-secondary-600 prose-a:no-underline hover:prose-a:underline
              prose-strong:text-primary-950 prose-strong:font-semibold
              prose-img:rounded-none prose-img:my-8
              prose-blockquote:border-l-secondary-500 prose-blockquote:bg-neutral-50 prose-blockquote:py-1 prose-blockquote:px-6 prose-blockquote:not-italic
              prose-li:text-neutral-700
            "
            dangerouslySetInnerHTML={{ __html: post.content }}
          />
        )}

        {/* Tags */}
        {post.tags && post.tags.length > 0 && (
          <div className="mt-12 pt-8 border-t border-neutral-100">
            <div className="flex items-center gap-2 flex-wrap">
              <Tag className="w-4 h-4 text-neutral-400" />
              {post.tags.map((tag) => (
                <span
                  key={tag}
                  className="inline-block px-3 py-1 text-xs font-medium text-neutral-600 bg-neutral-100 hover:bg-neutral-200 transition-colors"
                >
                  {tag}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Back to Blog */}
        <div className="mt-16 pt-8 border-t border-neutral-100 text-center">
          <Link
            href="/blog"
            className="inline-flex items-center gap-2 px-6 py-3 bg-primary-950 text-white text-sm font-medium tracking-wider uppercase hover:bg-primary-900 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Journal
          </Link>
        </div>
      </article>
    </div>
  );
}
