-- QR scans can register a signed-in member for an event or record attendance.
-- The organization and event IDs must match the saved QR record; repeated scans are idempotent.

create or replace function private.scope_track_organization_qr_scan_internal(p_qr_token uuid)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_row record;
  v_name text;
  v_event_id uuid;
  v_action text := 'view';
begin
  update public.scope_organization_qr_codes
     set scan_count = scan_count + 1,
         last_scanned_at = now()
   where qr_token = p_qr_token
     and is_active = true
   returning organization_id, entity_type, entity_id, label
        into v_row;

  if not found then
    return jsonb_build_object('found', false);
  end if;

  select organization_name into v_name
    from public.scope_organization_profiles
   where id = v_row.organization_id;

  if auth.uid() is not null and v_row.entity_id is not null then
    begin
      v_event_id := v_row.entity_id::uuid;
    exception when invalid_text_representation then
      v_event_id := null;
    end;

    if v_event_id is not null and lower(v_row.entity_type) in ('attendance', 'event attendance') then
      if exists (
        select 1 from public.scope_organization_events
         where id = v_event_id and organization_id = v_row.organization_id
      ) then
        insert into public.scope_organization_event_attendance
          (event_id, organization_id, user_id, attendance_status, checked_in_at, checked_in_by)
        values
          (v_event_id, v_row.organization_id, auth.uid(), 'attended', now(), auth.uid())
        on conflict (event_id, user_id) do update
          set attendance_status = 'attended',
              checked_in_at = now(),
              checked_in_by = auth.uid(),
              updated_at = now();
        v_action := 'attendance_recorded';
      end if;
    elsif v_event_id is not null and lower(v_row.entity_type) in ('event registration', 'registration') then
      if exists (
        select 1 from public.scope_organization_events
         where id = v_event_id and organization_id = v_row.organization_id
      ) then
        insert into public.scope_organization_event_registrations
          (event_id, user_id, registration_status, registered_at)
        values
          (v_event_id, auth.uid(), 'registered', now())
        on conflict (event_id, user_id) do update
          set registration_status = 'registered',
              registered_at = now();
        v_action := 'registration_recorded';
      end if;
    end if;
  end if;

  return jsonb_build_object(
    'found', true,
    'organization_id', v_row.organization_id,
    'organization_name', v_name,
    'entity_type', v_row.entity_type,
    'entity_id', v_row.entity_id,
    'label', v_row.label,
    'action', v_action
  );
end;
$$;
