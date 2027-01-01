-- SCOPE opportunities: founder review, wider community opportunity taxonomy and 12-hour expiry.
-- Additive migration. Existing verified opportunities are preserved.

CREATE OR REPLACE FUNCTION public.scope_submit_opportunity_for_review(
  p_title text,p_organization text,p_description text,p_category text,p_country text,
  p_location text,p_application_url text,p_deadline timestamptz
)
RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path = ''
AS $$
DECLARE v_id uuid;
BEGIN
  IF auth.uid() IS NULL THEN RAISE EXCEPTION 'Sign in is required'; END IF;
  IF NULLIF(btrim(p_title),'') IS NULL OR NULLIF(btrim(p_organization),'') IS NULL
     OR NULLIF(btrim(p_description),'') IS NULL OR NULLIF(btrim(p_category),'') IS NULL
     OR NULLIF(btrim(p_country),'') IS NULL THEN
    RAISE EXCEPTION 'Title, organisation, description, category and country are required';
  END IF;
  IF p_application_url IS NULL OR p_application_url !~* '^https://' THEN
    RAISE EXCEPTION 'An official HTTPS source/application link is required for review';
  END IF;
  IF p_deadline IS NOT NULL AND p_deadline <= now() THEN
    RAISE EXCEPTION 'The deadline must be in the future';
  END IF;
  INSERT INTO public.scope_autopost_discoveries(
    external_reference,title,organization,category,country,location,application_url,
    source_url,source_name,description,deadline,status,review_note
  ) VALUES (
    'member:'||auth.uid()::text||':'||gen_random_uuid()::text,
    btrim(p_title),btrim(p_organization),btrim(p_category),btrim(p_country),
    NULLIF(btrim(p_location),''),p_application_url,p_application_url,'Member Submission',
    btrim(p_description),p_deadline,'pending',
    'Submitted by a SCOPE member. Founder review and verification required before publication.'
  ) RETURNING id INTO v_id;
  RETURN v_id;
END;
$$;
REVOKE ALL ON FUNCTION public.scope_submit_opportunity_for_review(text,text,text,text,text,text,text,timestamptz) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.scope_submit_opportunity_for_review(text,text,text,text,text,text,text,timestamptz) TO authenticated;

CREATE OR REPLACE FUNCTION public.scope_expire_opportunities()
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path = ''
AS $$
DECLARE v_opportunities integer := 0; v_published_discoveries integer := 0; v_pending_discoveries integer := 0;
BEGIN
  UPDATE public.opportunities
     SET is_expired=true, expired_at=deadline + interval '12 hours'
   WHERE COALESCE(is_expired,false)=false
     AND deadline IS NOT NULL
     AND deadline <= now() - interval '12 hours';
  GET DIAGNOSTICS v_opportunities = ROW_COUNT;

  UPDATE public.scope_autopost_discoveries
     SET status='expired', updated_at=now()
   WHERE status='published' AND deadline IS NOT NULL
     AND deadline <= now() - interval '12 hours';
  GET DIAGNOSTICS v_published_discoveries = ROW_COUNT;

  UPDATE public.scope_autopost_discoveries
     SET status='expired', updated_at=now()
   WHERE status='pending' AND deadline IS NOT NULL AND deadline <= now();
  GET DIAGNOSTICS v_pending_discoveries = ROW_COUNT;

  RETURN jsonb_build_object(
    'expired_opportunities',v_opportunities,
    'expired_published_discoveries',v_published_discoveries,
    'expired_pending_discoveries',v_pending_discoveries
  );
END;
$$;
REVOKE ALL ON FUNCTION public.scope_expire_opportunities() FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.scope_expire_opportunities() TO service_role;

DO $$
DECLARE v_job_id bigint;
BEGIN
  SELECT jobid INTO v_job_id FROM cron.job WHERE jobname='scope-opportunities-expire-every-minute';
  IF v_job_id IS NOT NULL THEN PERFORM cron.unschedule(v_job_id); END IF;
  PERFORM cron.schedule('scope-opportunities-expire-every-minute','* * * * *','SELECT public.scope_expire_opportunities();');
END;
$$;

-- Curated official-source discoveries are deliberately pending and unverified.
-- Founder review is required before any of these can appear publicly with a green tick.
INSERT INTO public.scope_autopost_discoveries
(external_reference,title,organization,category,country,location,application_url,source_url,source_name,description,status,review_note)
VALUES
('curated-20270101-sep-youth-sports-mentor','Youth Sports Mentor','Society Empowerment Project (SEP)','Volunteering','Kenya','Homa Bay County','https://sepke.org/volunteer','https://sepke.org/volunteer','Society Empowerment Project (SEP)','Support youth sports activities, mentor young players, assist during training sessions and promote teamwork, discipline and positive youth engagement. Published commitment: about 6–8 hours per week. Review current intake, eligibility and any costs directly with SEP.','pending','Unverified discovery. Founder must inspect the official source and confirm that applications are currently open before publishing.'),
('curated-20270101-sep-community-health','Community Health Volunteer','Society Empowerment Project (SEP)','Community Health','Kenya','Homa Bay County','https://sepke.org/volunteer','https://sepke.org/volunteer','Society Empowerment Project (SEP)','Support community outreach focused on mental-health awareness, sexual and reproductive health education and healthy lifestyles. Published commitment: about 4–6 hours per week. Review role requirements and safeguarding expectations on the official page.','pending','Unverified discovery. Founder review required.'),
('curated-20270101-sep-education-mentorship','Education & Mentorship Assistant','Society Empowerment Project (SEP)','Mentorship','Kenya','Homa Bay County','https://sepke.org/volunteer','https://sepke.org/volunteer','Society Empowerment Project (SEP)','Support mentorship sessions, educational workshops and youth training activities aimed at skills development and personal growth. Published commitment: about 5–7 hours per week.','pending','Unverified discovery. Founder review required.'),
('curated-20270101-sep-agriculture','Agriculture & Livelihoods Volunteer','Society Empowerment Project (SEP)','Environment & Climate','Kenya','Homa Bay County','https://sepke.org/volunteer','https://sepke.org/volunteer','Society Empowerment Project (SEP)','Work with community groups and farmers on climate-smart agriculture activities, demonstration farms and sustainable livelihoods. Confirm current intake and field requirements.','pending','Unverified discovery. Founder review required.'),
('curated-20270101-sep-community-engagement','Community Engagement Volunteer','Society Empowerment Project (SEP)','Community Service','Kenya','Homa Bay County','https://sepke.org/volunteer','https://sepke.org/volunteer','Society Empowerment Project (SEP)','Help organise community forums, youth engagement activities and awareness campaigns that strengthen community participation. Published commitment: about 3–5 hours per week.','pending','Unverified discovery. Founder review required.'),
('curated-20270101-undugu-mentorship','Mentorship & Tutoring Volunteer','Undugu Society of Kenya','Mentorship','Kenya','Nairobi, Kisumu and Eldoret','https://undugusociety.org/volunteer-with-us/','https://undugusociety.org/volunteer-with-us/','Undugu Society of Kenya','Support mentorship and tutoring for street-connected children and youth. The organisation also lists life-skills, vocational-training, outreach, advocacy, events and communications support. Contact the organisation to confirm placement availability.','pending','Unverified discovery. Founder review required.'),
('curated-20270101-undugu-training','Life Skills & Vocational Training Volunteer','Undugu Society of Kenya','Training','Kenya','Nairobi, Kisumu and Eldoret','https://undugusociety.org/volunteer-with-us/','https://undugusociety.org/volunteer-with-us/','Undugu Society of Kenya','Assist life-skills and vocational-training programmes supporting street-connected children, youth and families. Confirm role scope and safeguarding requirements with Undugu.','pending','Unverified discovery. Founder review required.'),
('curated-20270101-undugu-advocacy','Community Outreach & Advocacy Volunteer','Undugu Society of Kenya','Advocacy & Outreach','Kenya','Nairobi, Kisumu and Eldoret','https://undugusociety.org/volunteer-with-us/','https://undugusociety.org/volunteer-with-us/','Undugu Society of Kenya','Support community outreach, advocacy campaigns, events and communications for programmes serving street-connected children, youth and families. Confirm current placement availability.','pending','Unverified discovery. Founder review required.'),
('curated-20270101-ucesco-hiv-peer','HIV & AIDS Awareness Volunteer Programme','UCESCO Africa','Peer Education','Kenya','Mombasa','https://ucesco.org/volunteer','https://ucesco.org/volunteer','UCESCO Africa','Support community outreach and awareness campaigns, HIV-prevention education, anti-stigma initiatives, health workshops, school programmes and youth forums. Work alongside local health workers and community leaders. Review training, supervision and safeguarding arrangements before approval.','pending','Unverified discovery. Founder review required.'),
('curated-20270101-ucesco-chp','Community Health Champion Volunteer','UCESCO Africa','Community Health','Kenya','Maralal, Samburu County','https://ucesco.org/volunteer','https://ucesco.org/volunteer','UCESCO Africa','Support community health promoters through household visits, health education, early identification and referral awareness, maternal and newborn health information and community engagement. Confirm the limits of volunteer duties and professional supervision.','pending','Unverified discovery. Founder review required.'),
('curated-20270101-ucesco-education-uganda','Teaching & School Support Volunteer','UCESCO Africa','Volunteering','Uganda','Kampala','https://ucesco.org/volunteer','https://ucesco.org/volunteer','UCESCO Africa','Support education and school programmes as a teaching or school-support assistant in underserved communities. Confirm placement dates, supervision, child-protection checks and costs.','pending','Unverified discovery. Founder review required.'),
('curated-20270101-ucesco-mental-health','Mental Health & Psychosocial Support Assistant','UCESCO Africa','Mental Health','Kenya','Nairobi','https://ucesco.org/volunteer/mental-health-and-psychosocial-support-assistant-nairobi-kenya','https://ucesco.org/volunteer/mental-health-and-psychosocial-support-assistant-nairobi-kenya','UCESCO Africa','Support supervised community mental-health awareness, psychosocial education, stigma reduction, mentorship and social-wellbeing activities alongside designated staff and qualified local counsellors. The page states an age range beginning at 14; verify all current requirements and any programme fees before publishing.','pending','Unverified discovery. Founder review required; check fee transparency, safeguarding and clinical boundaries.'),
('curated-20270101-hbr-community-health','Community Health Educator Volunteer','Health Bridge Rwanda','Community Health','Rwanda','Rwanda','https://healthbridge.rw/get-involved/','https://healthbridge.rw/get-involved/','Health Bridge Rwanda','Current volunteer pathway listed by Health Bridge Rwanda. Support community health education and health-equity activities. Confirm the precise assignment, minimum availability and application process on the official page.','pending','Unverified discovery. Founder review required.'),
('curated-20270101-hbr-research','Research Assistant – GSRH Programme Evaluation','Health Bridge Rwanda','Research','Rwanda','Rwanda','https://healthbridge.rw/get-involved/','https://healthbridge.rw/get-involved/','Health Bridge Rwanda','Research-support volunteer opportunity listed for the GSRH programme evaluation. Review the research scope, qualifications, data-protection obligations and supervision requirements before approval.','pending','Unverified discovery. Founder review required.'),
('curated-20270101-hbr-communications','Communications & Social Media Volunteer','Health Bridge Rwanda','Volunteering','Rwanda','Rwanda','https://healthbridge.rw/get-involved/','https://healthbridge.rw/get-involved/','Health Bridge Rwanda','Support communications and social-media work for a Rwanda-based health-equity organisation. Confirm current assignment availability and deliverables.','pending','Unverified discovery. Founder review required.'),
('curated-20270101-hbr-grants','Grants Writing Volunteer','Health Bridge Rwanda','Volunteering','Rwanda','Rwanda','https://healthbridge.rw/get-involved/','https://healthbridge.rw/get-involved/','Health Bridge Rwanda','Support grant-writing and resource-development activities for community health programmes. Confirm required experience and current availability with the organisation.','pending','Unverified discovery. Founder review required.'),
('curated-20270101-unicef-sa-youth','UNICEF South Africa Volunteer Programme','UNICEF South Africa','Community Service','South Africa','South Africa – university campuses and communities','https://www.unicef.org/southafrica/volunteer','https://www.unicef.org/southafrica/volunteer','UNICEF South Africa','Youth-driven volunteer network supporting children’s rights, literacy and mentorship, mental-health awareness, peer-led campus workshops, violence prevention, environmental action and community advocacy. Members may find a campus club or start a new club with an advisor.','pending','Unverified discovery. Founder review required; check local club availability and application steps.'),
('curated-20270101-akomapa-training','UG Community Health Hub General Training Programme','Akomapa Health','Training','Ghana','University of Ghana campuses','https://www.akomapa.org/get-involved','https://www.akomapa.org/get-involved','Akomapa Health','The official page describes an open training pathway for University of Ghana students through the UG Community Health Hub. Confirm student eligibility, dates and whether the next cohort is accepting applications.','pending','Unverified discovery. Founder review required.'),
('curated-20270101-akomapa-student-leader','Community Health Hub Student Leader Programme','Akomapa Health','Leadership & Civic Engagement','Ghana','University of Ghana campuses','https://www.akomapa.org/get-involved','https://www.akomapa.org/get-involved','Akomapa Health','Student-leader interest pathway for health-professional students to lead alongside faculty mentors in a community-health hub cohort. The page says applicants may register interest while the next application window opens.','pending','Unverified discovery. Founder review required; distinguish current interest registration from an open application.'),
('curated-20270101-akomapa-mentorship','Faculty Mentorship Openings','Akomapa Health','Mentorship','Ghana','University of Ghana campuses','https://www.akomapa.org/get-involved','https://www.akomapa.org/get-involved','Akomapa Health','Ongoing mentorship pathway inviting clinicians and faculty to supervise students, contribute to curriculum and advise community-health hub programmes. Confirm whether mentee applications are currently open.','pending','Unverified discovery. Founder review required.'),
('curated-20270101-page-africa-youth','Youth Hub Mentorship & Volunteer Builder Team','PAGE Africa','Mentorship','International','Africa-wide / online','https://www.thepageafrica.org/involved.html','https://www.thepageafrica.org/involved.html','PAGE Africa','PAGE Africa describes a free Youth Hub with peer networks and mentorship, plus volunteer builder openings for people contributing to youth wellbeing and career development across Africa. Confirm current roles and eligibility.','pending','Unverified discovery. Founder review required.'),
('curated-20270101-pha-volunteer','Pan-African Public Health Volunteer Network','Public Health Africa (PHA)','Volunteering','International','Africa-wide / online','https://www.phafrique.com/opportunities/','https://www.phafrique.com/opportunities/','Public Health Africa (PHA)','Volunteer with public-health programmes across Africa, including community outreach, health education and programme coordination. Confirm the specific current roles, eligibility and any costs before approval.','pending','Unverified discovery. Founder review required.'),
('curated-20270101-pha-internship','Pan-African Public Health Internship Programme','Public Health Africa (PHA)','Internship','International','Africa-wide / online','https://www.phafrique.com/opportunities/','https://www.phafrique.com/opportunities/','Public Health Africa (PHA)','Fully online early-career internship pathway spanning mental health, environmental health, ethics and maternal/child health. Activities include research, writing, educational materials, digital advocacy and teamwork, with mentorship and feedback. Confirm the next cohort dates and eligibility.','pending','Unverified discovery. Founder review required.'),
('curated-20270101-yu-volunteer','Youth and Urbanism Volunteer Programme 2027','Youth and Urbanism','Community Service','Kenya','Nairobi, Mathare and online','https://youthandurbanism.org/opportunities/volunteer','https://youthandurbanism.org/opportunities/volunteer','Youth and Urbanism','Rolling volunteer programme with 2027 cohorts, approximately five hours per week, with roles in communications, media, community work and organisational support. The page states a minimum age of 18 and describes the programme as unpaid, with approved work costs reimbursed. Confirm the next cohort and role availability.','pending','Unverified discovery. Founder review required; check cohort availability and expenses policy.'),
('curated-20270101-nas-vaccinology-mentor','Mentorship for Early-Career Women Working in Vaccinology','National Academies of Sciences','Mentorship','International','Eligible African countries / Kigali workshop','https://vaccinementorship.nationalacademies.org/','https://vaccinementorship.nationalacademies.org/','National Academies of Sciences','Mentorship programme for early-career women involved in vaccine development in eligible African countries. The page describes a bachelor’s-degree requirement, professional involvement in vaccinology and an in-person workshop in Kigali in May 2027. Verify the live enrolment window and full eligibility before publishing.','pending','Unverified discovery. Founder review required; specialised eligibility applies.'),
('curated-20270101-shibero-mental','Youth Mental Wellness Empowerment Volunteer','Shibero Psychosocial Health Trust','Mental Health','Kenya','Nairobi','https://shiberotrust.org/volunteer/','https://shiberotrust.org/volunteer/','Shibero Psychosocial Health Trust','Volunteer project supporting youth mental-wellness awareness, emotional wellbeing, life skills, confidence and resilience through community-based activities. Review the organisation’s stated approach, eligibility, safeguarding and supervision before approval.','pending','Unverified discovery. Founder review required.'),
('curated-20270101-beci-legal','Legal Aid Volunteer','BECI','Community Service','Kenya','Mathare, Nairobi','https://www.becike.org/get-involved','https://www.becike.org/get-involved','BECI','Community legal-aid volunteer role supporting access to basic legal guidance. The page states that a law degree and professional qualification are required and lists a commitment of about five sessions per month. Confirm current intake and professional boundaries.','pending','Unverified discovery. Founder review required.')
ON CONFLICT (external_reference) DO NOTHING;

SELECT public.scope_expire_opportunities();


-- Broad, review-only opportunity feeds. Aggregator content is never auto-verified.
INSERT INTO public.scope_autopost_sources(source_name,feed_url,allowed_host,country_scope,is_active,auto_publish,max_items,updated_at)
SELECT 'Opportunity Desk (review-only)','https://opportunitydesk.org/feed/','opportunitydesk.org','International',true,false,40,now()
WHERE NOT EXISTS (SELECT 1 FROM public.scope_autopost_sources WHERE feed_url='https://opportunitydesk.org/feed/');

INSERT INTO public.scope_autopost_sources(source_name,feed_url,allowed_host,country_scope,is_active,auto_publish,max_items,updated_at)
SELECT 'Opportunities For Africans (review-only)','https://www.opportunitiesforafricans.com/feed/','www.opportunitiesforafricans.com','Africa',true,false,40,now()
WHERE NOT EXISTS (SELECT 1 FROM public.scope_autopost_sources WHERE feed_url='https://www.opportunitiesforafricans.com/feed/');
