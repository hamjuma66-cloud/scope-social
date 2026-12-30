
insert into public.scope_living_world_episodes
  (episode_id, world_id, episode_number, title, summary, status)
values
  ('lost-city-episode-02','the-lost-city',2,'The Sunken Archive','Restore the brass mechanism and recover the city’s final archive record.','published'),
  ('lost-city-episode-03','the-lost-city',3,'The Heart of the City','Restore the signal beacon and reveal the Lost City.','published')
on conflict (episode_id) do update set
  title = excluded.title,
  summary = excluded.summary,
  status = excluded.status;
