-- Enable realtime delivery for direct and community chat messages.
-- Both tables already have participant/member RLS policies; this only adds
-- their row changes to Supabase Realtime's publication.
ALTER PUBLICATION supabase_realtime ADD TABLE public.direct_messages;
ALTER PUBLICATION supabase_realtime ADD TABLE public.community_messages;
