create or replace function public.verify_referral(_referral_id uuid, _approve boolean, _note text default null)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  _uid uuid := public.require_admin();
  _referral public.referrals%rowtype;
begin
  select * into _referral from public.referrals where id = _referral_id for update;
  if not found then
    raise exception 'Referral not found';
  end if;
  if _approve and not public.is_email_confirmed(_referral.referred_user_id) then
    raise exception 'The referred person has not verified their email address';
  end if;
  update public.referrals
  set status = case when _approve then 'approved' else 'rejected' end::public.review_status,
      verified_by = _uid, verified_at = now(), note = _note
  where id = _referral_id;
  perform public.log_admin_action('referral_' || case when _approve then 'verified' else 'rejected' end,
    'referrals', _referral_id, jsonb_build_object('note', _note));
end;
$$;

create or replace function public.review_entry(_entry_id uuid, _approve boolean, _note text default null)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  _uid uuid := public.require_admin();
  _entry public.entries%rowtype;
  _campaign public.campaigns%rowtype;
  _open_tasks integer;
  _verified integer;
begin
  select * into _entry from public.entries where id = _entry_id for update;
  if not found then
    raise exception 'Entry not found';
  end if;
  if exists (select 1 from public.winners where entry_id = _entry_id) then
    raise exception 'This entry has already won and cannot be changed';
  end if;
  select * into _campaign from public.campaigns where id = _entry.campaign_id;

  if _approve then
    if public.compute_entry_eligibility(_entry_id) <> 'eligible' then
      raise exception 'This entry does not meet the eligibility rules';
    end if;
    if _campaign.referrals_required is null then
      raise exception 'The number of required referrals is not set for this campaign';
    end if;
    select count(*) into _open_tasks
    from public.campaign_tasks t
    where t.campaign_id = _entry.campaign_id and t.required and t.proof <> 'auto'
      and not exists (
        select 1 from public.task_submissions s
        where s.entry_id = _entry_id and s.task_id = t.id and s.review_status = 'approved'
      );
    if _open_tasks > 0 then
      raise exception '% required task(s) are not approved yet', _open_tasks;
    end if;
    select count(*) into _verified
    from public.referrals r
    where r.campaign_id = _entry.campaign_id and r.referrer_id = _entry.user_id and r.status = 'approved';
    if _verified < _campaign.referrals_required then
      raise exception 'Only % of % required referrals are verified', _verified, _campaign.referrals_required;
    end if;
  end if;

  update public.entries
  set status = case when _approve then 'approved' else 'rejected' end::public.entry_status,
      reviewed_by = _uid, reviewed_at = now(), review_note = _note
  where id = _entry_id;
  perform public.log_admin_action('entry_' || case when _approve then 'approved' else 'rejected' end,
    'entries', _entry_id, jsonb_build_object('note', _note));
end;
$$;