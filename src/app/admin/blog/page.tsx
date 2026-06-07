import { getAdminServerClient, logAdminAction } from '@/lib/auth/rbac';
import Link from 'next/link';
import { Plus, Edit, Trash2, Globe, FileText } from 'lucide-react';
import { revalidatePath } from 'next/cache';

export default async function AdminBlogPage() {
  const { supabase, user } = await getAdminServerClient();

  const { data: posts, error } = await supabase
    .from('blog_posts')
    .select('id, title, status, published_at, blog_categories(name)')
    .order('created_at', { ascending: false });

  if (error) {
    return <div className="p-8 text-red-600">Failed to load posts: {error.message}</div>;
  }

  async function deletePost(formData: FormData) {
    'use server';
    const { supabase, user: adminUser } = await getAdminServerClient();
    const id = formData.get('id') as string;
    
    await supabase.from('blog_posts').delete().eq('id', id);
    await logAdminAction(adminUser.id, 'DELETE_BLOG_POST', `blog_posts:${id}`);
    revalidatePath('/admin/blog');
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-gray-900">Blog Management</h1>
        <Link href="/admin/blog/new" className="bg-blue-600 text-white px-4 py-2 rounded-md font-medium text-sm flex items-center gap-2 hover:bg-blue-700">
          <Plus className="w-4 h-4" /> New Post
        </Link>
      </div>

      <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-gray-50 text-gray-500 uppercase font-semibold border-b border-gray-200">
              <tr>
                <th className="px-6 py-4">Title</th>
                <th className="px-6 py-4">Category</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4">Published Date</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {posts?.map((post) => (
                <tr key={post.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-6 py-4 font-medium text-gray-900">{post.title}</td>
                  {/* @ts-ignore */}
                  <td className="px-6 py-4 text-gray-500">{post.blog_categories?.name || 'Uncategorized'}</td>
                  <td className="px-6 py-4">
                    <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold ${
                      post.status === 'published' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'
                    }`}>
                      {post.status === 'published' ? <Globe className="w-3 h-3" /> : <FileText className="w-3 h-3" />}
                      {post.status.toUpperCase()}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-gray-500">
                    {post.published_at ? new Date(post.published_at).toLocaleDateString() : '-'}
                  </td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex items-center justify-end gap-3">
                      <Link href={`/admin/blog/${post.id}`} className="text-gray-500 hover:text-blue-600 transition-colors">
                        <Edit className="w-4 h-4" />
                      </Link>
                      <form action={deletePost}>
                        <input type="hidden" name="id" value={post.id} />
                        <button type="submit" className="text-gray-500 hover:text-red-600 transition-colors" onClick={(e) => {
                          if (!confirm('Are you sure you want to delete this post forever?')) e.preventDefault();
                        }}>
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </form>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {posts?.length === 0 && (
          <div className="p-12 text-center text-gray-500">
            No blog posts found.
          </div>
        )}
      </div>
    </div>
  );
}
