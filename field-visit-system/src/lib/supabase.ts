import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://mtgengdfcipytcxkbjvp.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im10Z2VuZ2RmY2lweXRjeGtianZwIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Njg4NDk5OTgsImV4cCI6MjA4NDQyNTk5OH0.QCkApdiMNEn_r4uSxGt-GvpQbXbZZ-AJKbFwJy_6Eb0';

export const supabase = createClient(supabaseUrl, supabaseKey);

export const uploadFile = async (file: File, path: string) => {
  const { data, error } = await supabase.storage
    .from('visit-files')
    .upload(path, file, { upsert: true });
  if (error) throw error;
  const { data: urlData } = supabase.storage.from('visit-files').getPublicUrl(path);
  return urlData.publicUrl;
};
