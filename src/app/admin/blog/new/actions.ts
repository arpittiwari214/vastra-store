'use server';

import { getAdminServerClient, logAdminAction } from '@/lib/auth/rbac';

export async function createPostAction(formData: FormData) {
  try {
    const { supabase, user } = await getAdminServerClient();

    const title = formData.get('title') as string;
    const content = formData.get('content') as string;
    const status = formData.get('status') as string;
    const metaTitle = formData.get('metaTitle') as string;
    const metaDescription = formData.get('metaDescription') as string;
    
    const slug = title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '');

    const { data: post, error } = await supabase
      .from('blog_posts')
      .insert({
        title,
        slug,
        content,
        status,
        meta_title: metaTitle || title,
        meta_description: metaDescription,
        author_id: user.id,
        published_at: status === 'published' ? new Date().toISOString() : null
      })
      .select('id')
      .single();

    if (error) return { error: error.message };

    await logAdminAction(user.id, 'CREATE_BLOG_POST', `blog_posts:${post.id}`, { title, status });

    return { success: true, postId: post.id };

  } catch (error: any) {
    return { error: error.message };
  }
}
