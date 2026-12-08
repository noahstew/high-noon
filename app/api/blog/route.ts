import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';
import { hasValidAdminSession } from '@/lib/admin-session';
import { createSupabaseAdminClient } from '@/lib/supabase-admin';

// GET all blog posts
export async function GET() {
  try {
    const { data: posts, error } = await supabase
      .from('blog_post')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Error fetching blog posts:', error);
      return NextResponse.json(
        { error: 'Failed to fetch blog posts' },
        { status: 500 }
      );
    }

    return NextResponse.json(posts);
  } catch (error) {
    console.error('Error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

// POST - Create new blog post
export async function POST(request: NextRequest) {
  if (!hasValidAdminSession(request)) {
    return NextResponse.json(
      { error: 'Admin authentication required' },
      { status: 401 }
    );
  }

  try {
    const supabase = createSupabaseAdminClient();
    const body = await request.json();
    const {
      title,
      content,
      images,
      pdf_attachment,
      pdf_attachment_name,
      published_at,
    } = body;

    if (!title || !content) {
      return NextResponse.json(
        { error: 'Title and content are required' },
        { status: 400 }
      );
    }

    const { data, error } = await supabase
      .from('blog_post')
      .insert([
        {
          title,
          content,
          images: images || [],
          pdf_attachment: pdf_attachment || null,
          pdf_attachment_name: pdf_attachment_name || null,
          published_at: published_at || null,
        },
      ])
      .select()
      .single();

    if (error) {
      console.error('Error creating blog post:', error);
      return NextResponse.json(
        {
          error:
            error.code === 'PGRST204' || error.code === '42703'
              ? 'The blog PDF attachment columns are missing. Run the blog_post PDF attachment SQL migration in Supabase, then try again.'
              : 'Failed to create blog post',
        },
        { status: 500 }
      );
    }

    return NextResponse.json(data, { status: 201 });
  } catch (error) {
    console.error('Error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
