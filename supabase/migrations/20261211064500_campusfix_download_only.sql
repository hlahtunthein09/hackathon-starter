-- Narrow SELECT to live downloads: clients must not mint bearer URLs that outlive moderation.
begin;
alter policy campusfix_image_read on storage.objects using (
 bucket_id='campusfix-reports'
 and storage.allow_only_operation('object.get_authenticated')
 and public.campusfix_storage_permission(name,'read')
);
commit;
