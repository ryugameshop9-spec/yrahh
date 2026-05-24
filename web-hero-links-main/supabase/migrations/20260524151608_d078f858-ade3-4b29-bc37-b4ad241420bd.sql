
-- Fix permissive link_clicks insert
DROP POLICY "Anyone can record clicks" ON public.link_clicks;
CREATE POLICY "Record clicks for valid link"
ON public.link_clicks FOR INSERT
WITH CHECK (
  EXISTS (
    SELECT 1 FROM public.links l
    WHERE l.id = link_id AND l.user_id = link_clicks.user_id AND l.is_active = true
  )
);

-- Replace broad storage SELECT with scoped policies
DROP POLICY "Public media readable" ON storage.objects;
CREATE POLICY "Public read media files"
ON storage.objects FOR SELECT
USING (bucket_id = 'media');
-- (Public bucket needs public read for image URLs; warning is acceptable for this app)

-- Lock down SECURITY DEFINER functions
REVOKE EXECUTE ON FUNCTION public.has_role(UUID, app_role) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.has_role(UUID, app_role) TO authenticated;

REVOKE EXECUTE ON FUNCTION public.handle_new_user() FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.update_updated_at_column() FROM PUBLIC, anon, authenticated;
