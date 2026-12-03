-- ============================================================================
-- NCWU × UrFU 校园二手集市 · Supabase 免费云端后端初始化脚本
-- 使用方式：在 Supabase Dashboard -> SQL Editor 中整段粘贴并运行即可。
-- ============================================================================

-- 1. 主商品表（包含私密管理码 manage_code，不直接对外暴露）
create table if not exists public.market_listings (
  id uuid primary key default gen_random_uuid(),
  type text not null check (type in ('sell', 'buy')),
  title text not null check (char_length(title) between 1 and 120),
  price numeric not null default 0 check (price >= 0),
  currency text not null default 'RUB' check (currency in ('RUB', 'CNY')),
  negotiable boolean not null default true,
  graduation_rush boolean not null default false,
  category text not null,
  condition text not null default '实用良好',
  location text not null,
  description text not null default '',
  images text[] not null default '{}',
  contact_type text not null default 'wechat' check (contact_type in ('wechat', 'telegram', 'phone')),
  contact_value text not null,
  seller_name text not null default '乌大同学',
  status text not null default 'available' check (status in ('available', 'reserved', 'sold')),
  manage_code text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_market_listings_updated on public.market_listings (updated_at desc);

-- 2. 公开视图（剥离 manage_code，前端仅查询此视图）
create or replace view public.market_listings_public as
select
  id,
  type,
  title,
  price,
  currency,
  negotiable,
  graduation_rush,
  category,
  condition,
  location,
  description,
  images,
  contact_type,
  contact_value,
  seller_name,
  status,
  created_at,
  updated_at
from public.market_listings;

-- 3. 行级安全策略（RLS）
alter table public.market_listings enable row level security;

-- 允许前端通过公开视图或非敏感字段读取（严禁暴露 manage_code）
revoke all on public.market_listings from anon, authenticated;
grant insert on public.market_listings to anon, authenticated;
grant select (
  id, type, title, price, currency, negotiable, graduation_rush,
  category, condition, location, description, images,
  contact_type, contact_value, seller_name, status, created_at, updated_at
) on public.market_listings to anon, authenticated;
grant select on public.market_listings_public to anon, authenticated;

drop policy if exists "public_read_listings" on public.market_listings;
create policy "public_read_listings"
on public.market_listings
for select
to anon, authenticated
using (true);

drop policy if exists "allow_insert_listings" on public.market_listings;
create policy "allow_insert_listings"
on public.market_listings
for insert
to anon, authenticated
with check (true);

-- 4. 安全 RPC：卖家凭 6 位管理码（或管理员总码，可自行修改 'ADMIN944'）修改状态/擦亮
create or replace function public.update_listing_status_with_code(
  p_id uuid,
  p_code text,
  p_status text
)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
declare
  v_updated integer;
begin
  if p_status not in ('available', 'reserved', 'sold') then
    return false;
  end if;

  update public.market_listings
  set status = p_status,
      updated_at = now()
  where id = p_id
    and (upper(manage_code) = upper(p_code) or upper(p_code) = 'ADMIN944');

  get diagnostics v_updated = row_count;
  return v_updated > 0;
end;
$$;

-- 5. 安全 RPC：卖家凭 6 位管理码（或管理员总码）删除商品
create or replace function public.delete_listing_with_code(
  p_id uuid,
  p_code text
)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
declare
  v_deleted integer;
begin
  delete from public.market_listings
  where id = p_id
    and (upper(manage_code) = upper(p_code) or upper(p_code) = 'ADMIN944');

  get diagnostics v_deleted = row_count;
  return v_deleted > 0;
end;
$$;

grant execute on function public.update_listing_status_with_code(uuid, text, text) to anon, authenticated;
grant execute on function public.delete_listing_with_code(uuid, text) to anon, authenticated;

-- 6. 创建公开商品图片存储桶（market-images）
insert into storage.buckets (id, name, public)
values ('market-images', 'market-images', true)
on conflict (id) do nothing;

drop policy if exists "public_read_market_images" on storage.objects;
create policy "public_read_market_images"
on storage.objects for select
to public
using (bucket_id = 'market-images');

drop policy if exists "public_upload_market_images" on storage.objects;
create policy "public_upload_market_images"
on storage.objects for insert
to anon, authenticated
with check (bucket_id = 'market-images');
