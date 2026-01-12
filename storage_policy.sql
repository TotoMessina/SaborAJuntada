-- Create the Storage Bucket 'imagenes' if it doesn't exist
-- Note: inserting into storage.buckets is sometimes restricted. 
-- If this fails, create the bucket manually in Supabase Dashboard: Storage -> New Bucket -> 'imagenes' -> Public.

insert into storage.buckets (id, name, public)
values ('imagenes', 'imagenes', true)
on conflict (id) do nothing;

-- Set up RLS for Storage
-- Allow public access to view images
create policy "Public Images"
on storage.objects for select
using ( bucket_id = 'imagenes' );

-- Allow authenticated users to upload images
create policy "Authenticated Uploads"
on storage.objects for insert
to authenticated
with check ( bucket_id = 'imagenes' );
