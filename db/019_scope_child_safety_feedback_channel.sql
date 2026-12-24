-- Dedicated in-app channel for urgent child-safety reports and concerns.
alter table public.scope_owner_feedback drop constraint if exists scope_owner_feedback_feedback_type_check;
alter table public.scope_owner_feedback add constraint scope_owner_feedback_feedback_type_check
check(feedback_type in('review','suggestion','request','child_safety'));
