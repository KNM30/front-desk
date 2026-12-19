create table public.agencies (
 slug text primary key, name text not null, states text[] not null check(cardinality(states)>0),
 reply_days int not null check(reply_days>0), created_at timestamptz not null default now()
);
create table public.question_sets (
 agency text references public.agencies, line text, version int check(version>0),
 definition jsonb not null check(jsonb_typeof(definition)='object'),
 created_at timestamptz not null default now(), primary key(agency,line,version)
);
create sequence public.fd_ref start 1058;
create table public.quote_requests (
 id uuid primary key, agency text not null, line text not null, version int not null,
 reference text unique not null default ('FD-'||nextval('public.fd_ref')),
 submitted_at timestamptz not null default now(),
 customer_name text not null check(length(customer_name)>0), contact text not null,
 zip text not null check(zip ~ '^[0-9]{5}$'), state text not null,
 referral text, referrer text, answers jsonb not null check(jsonb_typeof(answers)='object'),
 fingerprint bytea not null,
 foreign key(agency,line,version) references public.question_sets
);
create index agency_inbox on public.quote_requests(agency,submitted_at desc);
create table public.consent_logs (
 request_id uuid primary key references public.quote_requests, wording text not null,
 version text not null, channels text[] not null check(cardinality(channels)>0 and channels <@ array['phone','text','email']),
 accepted_at timestamptz not null default now()
);
create index consent_date on public.consent_logs(accepted_at);
alter table public.agencies enable row level security;
alter table public.question_sets enable row level security;
alter table public.quote_requests enable row level security;
alter table public.consent_logs enable row level security;
revoke all on public.agencies,public.question_sets,public.quote_requests,public.consent_logs from public,anon,authenticated;
grant select on public.agencies,public.question_sets to service_role;

create function public.save_quote(payload jsonb) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
 r public.quote_requests;
 fresh boolean;
 signature bytea := sha256(convert_to(payload::text,'UTF8'));
begin
 if not exists(select from public.agencies where slug='northfield-lane' and payload->>'state'=any(states)) then
 raise exception 'Ineligible';
 end if;
 insert into public.quote_requests(id,agency,line,version,customer_name,contact,zip,state,referral,referrer,answers,fingerprint)
 values ((payload->>'id')::uuid,'northfield-lane',payload->>'type',(payload->>'version')::int,payload->>'name',payload->>'contact',payload->>'zip',payload->>'state',payload->>'referral',payload->>'referrer',payload->'answers',signature)
 on conflict(id) do nothing returning * into r;
 fresh := found;
 if fresh then
 insert into public.consent_logs(request_id,wording,version,channels)
 values(r.id,payload->>'consent',payload#>>'{grant,version}',array(select jsonb_array_elements_text(payload#>'{grant,channels}')));
 else
 select * into strict r from public.quote_requests where id=(payload->>'id')::uuid;
 if r.fingerprint<>signature then return null; end if;
 end if;
 return jsonb_build_object('created',fresh,'receipt',jsonb_build_object('reference',r.reference,'submittedAt',r.submitted_at));
end $$;
revoke all on function public.save_quote(jsonb) from public,anon,authenticated;
grant execute on function public.save_quote(jsonb) to service_role;
