import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import type { FieldVisitPhoto, FieldVisitPhotoInsert } from '@/types/field-visits';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

// GET /api/field-visits/[id]/photos - 获取访视记录的照片
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const visitId = params.id;
    
    const { data, error } = await supabase
      .from('field_visit_photos')
      .select('*')
      .eq('visit_id', visitId)
      .order('uploaded_at', { ascending: true });

    if (error) {
      console.error('Error fetching photos:', error);
      return NextResponse.json(
        { success: false, error: error.message },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      data: data || [],
    });
  } catch (error) {
    console.error('Unexpected error:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}

// POST /api/field-visits/[id]/photos - 上传访视记录照片
export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const visitId = params.id;
    const formData = await request.formData();
    const file = formData.get('photo') as File;
    const photoName = formData.get('photo_name') as string;
    const photoDescription = formData.get('photo_description') as string;
    const photoType = formData.get('photo_type') as string;

    if (!file) {
      return NextResponse.json(
        { success: false, error: 'No photo file provided' },
        { status: 400 }
      );
    }

    // 检查文件类型
    const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
    if (!allowedTypes.includes(file.type)) {
      return NextResponse.json(
        { success: false, error: 'Only JPEG, PNG, and WebP images are allowed' },
        { status: 400 }
      );
    }

    // 检查文件大小（5MB限制）
    const maxSize = 5 * 1024 * 1024; // 5MB
    if (file.size > maxSize) {
      return NextResponse.json(
        { success: false, error: 'File size must be less than 5MB' },
        { status: 400 }
      );
    }

    // 生成唯一文件名
    const fileExt = file.name.split('.').pop();
    const fileName = `${visitId}/${Date.now()}-${Math.random().toString(36).substring(7)}.${fileExt}`;

    // 上传到Supabase Storage
    const { data: uploadData, error: uploadError } = await supabase.storage
      .from('field-visits-photos')
      .upload(fileName, file);

    if (uploadError) {
      console.error('Error uploading photo:', uploadError);
      return NextResponse.json(
        { success: false, error: 'Failed to upload photo' },
        { status: 500 }
      );
    }

    // 获取公开URL
    const { data: urlData } = supabase.storage
      .from('field-visits-photos')
      .getPublicUrl(fileName);

    // 保存照片记录到数据库
    const photoData: FieldVisitPhotoInsert = {
      visit_id: visitId,
      photo_url: urlData.publicUrl,
      photo_name: photoName || file.name,
      photo_description: photoDescription,
      photo_type: photoType || 'overall',
    };

    const { data, error } = await supabase
      .from('field_visit_photos')
      .insert([photoData])
      .select()
      .single();

    if (error) {
      console.error('Error saving photo record:', error);
      return NextResponse.json(
        { success: false, error: 'Failed to save photo record' },
        { status: 500 }
      );
    }

    // 更新访视记录的photos字段
    const { data: existingPhotos } = await supabase
      .from('field_visit_photos')
      .select('photo_url')
      .eq('visit_id', visitId);

    const photoUrls = existingPhotos?.map(p => p.photo_url) || [];

    await supabase
      .from('field_visits')
      .update({ photos: photoUrls })
      .eq('id', visitId);

    return NextResponse.json({
      success: true,
      data,
      message: 'Photo uploaded successfully',
    });
  } catch (error) {
    console.error('Unexpected error:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}

// DELETE /api/field-visits/[id]/photos - 删除访视记录的所有照片
export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const visitId = params.id;
    const { searchParams } = new URL(request.url);
    const photoId = searchParams.get('photo_id');

    if (photoId) {
      // 删除单个照片
      const { data: photo, error: photoError } = await supabase
        .from('field_visit_photos')
        .select('photo_url')
        .eq('id', photoId)
        .single();

      if (photoError || !photo) {
        return NextResponse.json(
          { success: false, error: 'Photo not found' },
          { status: 404 }
        );
      }

      // 从存储中删除文件
      const fileName = photo.photo_url.split('/').pop();
      if (fileName) {
        await supabase.storage
          .from('field-visits-photos')
          .remove([`${visitId}/${fileName}`]);
      }

      // 从数据库删除记录
      const { error } = await supabase
        .from('field_visit_photos')
        .delete()
        .eq('id', photoId);

      if (error) {
        console.error('Error deleting photo:', error);
        return NextResponse.json(
          { success: false, error: error.message },
          { status: 500 }
        );
      }
    } else {
      // 删除所有照片
      const { data: photos } = await supabase
        .from('field_visit_photos')
        .select('photo_url')
        .eq('visit_id', visitId);

      // 从存储中删除所有文件
      if (photos && photos.length > 0) {
        const filesToDelete = photos.map(p => {
          const fileName = p.photo_url.split('/').pop();
          return fileName ? `${visitId}/${fileName}` : null;
        }).filter(Boolean);

        if (filesToDelete.length > 0) {
          await supabase.storage
            .from('field-visits-photos')
            .remove(filesToDelete as string[]);
        }
      }

      // 从数据库删除所有记录
      await supabase
        .from('field_visit_photos')
        .delete()
        .eq('visit_id', visitId);
    }

    // 更新访视记录的photos字段为空数组
    await supabase
      .from('field_visits')
      .update({ photos: [] })
      .eq('id', visitId);

    return NextResponse.json({ 
      success: true, 
      message: 'Photos deleted successfully' 
    });
  } catch (error) {
    console.error('Unexpected error:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}
