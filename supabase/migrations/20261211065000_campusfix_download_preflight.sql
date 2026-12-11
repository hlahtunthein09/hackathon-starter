-- Hosted Storage CDN performs an info request before the actual download.
-- Permit that exact operation only; URL signing, listing and other SELECT operations stay denied.
begin;
alter policy campusfix_image_read on storage.objects using (
 bucket_id='campusfix-reports'
 and storage.allow_any_operation(array['object.get_authenticated','object.get_authenticated_info'])
 and public.campusfix_storage_permission(name,'read')
);
commit;
