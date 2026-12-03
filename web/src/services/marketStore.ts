import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import type { CreateListingInput, ListingStatus, MarketListing } from '../types/market';

const STORAGE_KEY = 'ncwu-urfu-market-listings-v3';
const INVITE_UNLOCK_KEY = 'ncwu-urfu-market-invite-ok';
const OWNED_CODES_KEY = 'ncwu-urfu-market-owned-codes';

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;
export const EXPECTED_INVITE_CODE = (
  (import.meta.env.VITE_MARKET_INVITE_CODE as string | undefined) || 'URFU2026'
).trim();

let supabaseClient: SupabaseClient | null = null;
if (SUPABASE_URL && SUPABASE_ANON_KEY) {
  supabaseClient = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
}

export const isCloudMode = Boolean(supabaseClient);

const nowIso = () => new Date().toISOString();
const daysAgoIso = (days: number) => new Date(Date.now() - days * 86_400_000).toISOString();

const SEED_LISTINGS: MarketListing[] = [
  {
    id: 'demo-monitor-24',
    type: 'sell',
    title: 'Redmi 23.8 寸 1080P IPS 显示器（带俄标电源线 + HDMI）',
    price: 6500,
    currency: 'RUB',
    negotiable: true,
    graduationRush: true,
    category: '数码电子',
    condition: '9成新 · 无坏点',
    location: '乌大老校区宿舍',
    description:
      '写论文、跑仿真必备外接副屏，自用一年爱惜使用，原盒还在。毕业回国急出，支持宿舍楼下当面插笔记本测试，微信转人民币或俄卡转卢布均可。',
    images: [],
    studioThumb: 'images/market/thumb-monitor.webp',
    hotspot: { x: 50, y: 26, shortLabel: '23.8" IPS 显示器' },
    contactType: 'wechat',
    contactValue: '演示示例（接入云端后显示真实微信号）',
    sellerName: '老校区同学（示例）',
    status: 'available',
    createdAt: daysAgoIso(1),
    updatedAt: daysAgoIso(1),
    manageCode: 'DEMO01',
    isDemo: true,
  },
  {
    id: 'demo-rice-cooker',
    type: 'sell',
    title: '美的 3L 迷你智能电饭锅（俄标插头，煮粥焖饭都稳）',
    price: 180,
    currency: 'CNY',
    negotiable: true,
    graduationRush: false,
    category: '宿舍家电',
    condition: '8.5成新 · 内胆无划痕',
    location: '新校区 Новокольцовский',
    description:
      '一人或两人用刚刚好，带蒸笼和量杯，宿舍限功率也能稳稳使用。新校区宿舍楼下自提优先，可小刀。',
    images: [],
    studioThumb: 'images/market/thumb-rice-cooker.webp',
    hotspot: { x: 21, y: 58, shortLabel: '3L 迷你电饭锅' },
    contactType: 'telegram',
    contactValue: '@urfu_demo_seller',
    sellerName: '新校区同学（示例）',
    status: 'available',
    createdAt: daysAgoIso(2),
    updatedAt: daysAgoIso(2),
    manageCode: 'DEMO02',
    isDemo: true,
  },
  {
    id: 'demo-winter-coat',
    type: 'sell',
    title: '零下 30°C 极寒加厚羽绒服（L 码 · 炭黑防风防水）',
    price: 5200,
    currency: 'RUB',
    negotiable: false,
    graduationRush: false,
    category: '冬装运动',
    condition: '95新 · 仅穿一季',
    location: '乌大主楼 / 教学楼',
    description:
      '叶卡冬天实测抗风保暖，172-180cm 合适，刚洗干净收好。可在主楼（Мира 19）大厅试穿面交。',
    images: [],
    studioThumb: 'images/market/thumb-winter-coat.webp',
    hotspot: { x: 81, y: 57, shortLabel: '极寒加厚羽绒服' },
    contactType: 'wechat',
    contactValue: '演示示例（接入云端后显示真实微信号）',
    sellerName: '叶卡同学（示例）',
    status: 'available',
    createdAt: daysAgoIso(3),
    updatedAt: daysAgoIso(3),
    manageCode: 'DEMO03',
    isDemo: true,
  },
  {
    id: 'demo-want-router',
    type: 'buy',
    title: '【求购】千兆双频路由器（宿舍插网线用，支持中/英文后台）',
    price: 1500,
    currency: 'RUB',
    negotiable: true,
    graduationRush: false,
    category: '数码电子',
    condition: '能稳定用就行',
    location: '乌大老校区宿舍',
    description:
      '刚到叶卡入住老校区宿舍，想收一台闲置千兆路由器（小米 / TP-Link / 华为都可以），预算 1500 卢布左右，随时可上门自取。',
    images: [],
    studioThumb: 'images/market/thumb-router.webp',
    hotspot: { x: 21, y: 80, shortLabel: '求购千兆路由器' },
    contactType: 'wechat',
    contactValue: '演示示例（接入云端后显示真实微信号）',
    sellerName: '新生同学（示例）',
    status: 'available',
    createdAt: daysAgoIso(4),
    updatedAt: daysAgoIso(4),
    manageCode: 'DEMO04',
    isDemo: true,
  },
  {
    id: 'demo-free-textbooks',
    type: 'sell',
    title: '俄语预科教材 + 铝合金笔记本散热支架（免费自取）',
    price: 0,
    currency: 'RUB',
    negotiable: false,
    graduationRush: true,
    category: '免费赠送',
    condition: '实用整洁',
    location: '乌大老校区宿舍',
    description: '离校打包免费送给新来叶卡的同学，顺手带走即可，不用客气。',
    images: [],
    studioThumb: 'images/market/thumb-textbooks.webp',
    hotspot: { x: 73, y: 81, shortLabel: '预科教材 + 支架' },
    contactType: 'telegram',
    contactValue: '@urfu_demo_free',
    sellerName: '离校同学（示例）',
    status: 'available',
    createdAt: daysAgoIso(5),
    updatedAt: daysAgoIso(5),
    manageCode: 'DEMO05',
    isDemo: true,
  },
];

export function generateManageCode(): string {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let out = '';
  for (let i = 0; i < 6; i += 1) {
    out += alphabet[Math.floor(Math.random() * alphabet.length)];
  }
  return out;
}

export function isInviteUnlocked(): boolean {
  try {
    return localStorage.getItem(INVITE_UNLOCK_KEY) === EXPECTED_INVITE_CODE;
  } catch {
    return false;
  }
}

export function verifyAndUnlockInvite(input: string): boolean {
  const normalized = input.trim();
  if (normalized.toLowerCase() === EXPECTED_INVITE_CODE.toLowerCase()) {
    try {
      localStorage.setItem(INVITE_UNLOCK_KEY, EXPECTED_INVITE_CODE);
    } catch {
      // ignore
    }
    return true;
  }
  return false;
}

export function getSavedManageCode(listingId: string): string | undefined {
  try {
    const map = JSON.parse(localStorage.getItem(OWNED_CODES_KEY) || '{}') as Record<string, string>;
    return map[listingId];
  } catch {
    return undefined;
  }
}

function saveOwnedManageCode(listingId: string, code: string): void {
  try {
    const map = JSON.parse(localStorage.getItem(OWNED_CODES_KEY) || '{}') as Record<string, string>;
    map[listingId] = code;
    localStorage.setItem(OWNED_CODES_KEY, JSON.stringify(map));
  } catch {
    // ignore
  }
}

function readLocalListings(): MarketListing[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(SEED_LISTINGS));
      return SEED_LISTINGS;
    }
    const parsed = JSON.parse(raw) as MarketListing[];
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : SEED_LISTINGS;
  } catch {
    return SEED_LISTINGS;
  }
}

function writeLocalListings(items: MarketListing[]): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  } catch {
    // ignore
  }
}

export function isListingStale(listing: MarketListing, thresholdDays = 45): boolean {
  const updatedMs = new Date(listing.updatedAt || listing.createdAt).getTime();
  if (Number.isNaN(updatedMs)) return false;
  return Date.now() - updatedMs > thresholdDays * 86_400_000;
}

interface SupabaseListingRow {
  id: string;
  type: 'sell' | 'buy';
  title: string;
  price: number;
  currency: 'RUB' | 'CNY';
  negotiable: boolean;
  graduation_rush: boolean;
  category: MarketListing['category'];
  condition: string;
  location: string;
  description: string;
  images: string[] | null;
  contact_type: 'wechat' | 'telegram' | 'phone';
  contact_value: string;
  seller_name: string;
  status: ListingStatus;
  created_at: string;
  updated_at: string;
}

function mapRowToListing(row: SupabaseListingRow): MarketListing {
  return {
    id: row.id,
    type: row.type,
    title: row.title,
    price: Number(row.price),
    currency: row.currency,
    negotiable: Boolean(row.negotiable),
    graduationRush: Boolean(row.graduation_rush),
    category: row.category,
    condition: row.condition,
    location: row.location,
    description: row.description,
    images: Array.isArray(row.images) ? row.images : [],
    contactType: row.contact_type,
    contactValue: row.contact_value,
    sellerName: row.seller_name,
    status: row.status,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export async function fetchListings(): Promise<MarketListing[]> {
  if (!supabaseClient) {
    return readLocalListings().sort(
      (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime(),
    );
  }

  const { data, error } = await supabaseClient
    .from('market_listings_public')
    .select('*')
    .order('updated_at', { ascending: false })
    .limit(120);

  if (error || !data) {
    console.warn('Supabase fetch fallback:', error?.message);
    return readLocalListings();
  }
  return (data as SupabaseListingRow[]).map(mapRowToListing);
}

export async function uploadCompressedImage(blob: Blob, ext: string): Promise<string> {
  if (!supabaseClient) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result));
      reader.onerror = () => reject(new Error('读取图片失败'));
      reader.readAsDataURL(blob);
    });
  }

  const fileName = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
  const { error } = await supabaseClient.storage
    .from('market-images')
    .upload(fileName, blob, { contentType: blob.type, upsert: false });

  if (error) {
    throw new Error(`图片上传失败：${error.message}`);
  }
  const { data } = supabaseClient.storage.from('market-images').getPublicUrl(fileName);
  return data.publicUrl;
}

export async function createListing(
  input: CreateListingInput,
): Promise<{ listing: MarketListing; manageCode: string }> {
  const manageCode = generateManageCode();
  const timestamp = nowIso();

  if (!supabaseClient) {
    const newItem: MarketListing = {
      ...input,
      id: `item-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      status: 'available',
      createdAt: timestamp,
      updatedAt: timestamp,
      manageCode,
      isDemo: false,
    };
    const next = [newItem, ...readLocalListings()];
    writeLocalListings(next);
    saveOwnedManageCode(newItem.id, manageCode);
    return { listing: newItem, manageCode };
  }

  const { data, error } = await supabaseClient
    .from('market_listings')
    .insert({
      type: input.type,
      title: input.title,
      price: input.price,
      currency: input.currency,
      negotiable: input.negotiable,
      graduation_rush: input.graduationRush,
      category: input.category,
      condition: input.condition,
      location: input.location,
      description: input.description,
      images: input.images,
      contact_type: input.contactType,
      contact_value: input.contactValue,
      seller_name: input.sellerName,
      status: 'available',
      manage_code: manageCode,
    })
    .select(
      'id,type,title,price,currency,negotiable,graduation_rush,category,condition,location,description,images,contact_type,contact_value,seller_name,status,created_at,updated_at',
    )
    .single();

  if (error || !data) {
    throw new Error(`发布失败：${error?.message || '请稍后重试'}`);
  }
  const created = mapRowToListing(data as SupabaseListingRow);
  saveOwnedManageCode(created.id, manageCode);
  return { listing: created, manageCode };
}

export async function updateListingStatus(
  id: string,
  manageCode: string,
  status: ListingStatus,
): Promise<boolean> {
  const normalized = manageCode.trim().toUpperCase();
  if (!supabaseClient) {
    const current = readLocalListings();
    const target = current.find((x) => x.id === id);
    if (!target) return false;
    if (target.manageCode && target.manageCode.toUpperCase() !== normalized) {
      return false;
    }
    const next = current.map((x) =>
      x.id === id ? { ...x, status, updatedAt: nowIso() } : x,
    );
    writeLocalListings(next);
    return true;
  }

  const { data, error } = await supabaseClient.rpc('update_listing_status_with_code', {
    p_id: id,
    p_code: normalized,
    p_status: status,
  });

  if (error) {
    throw new Error(error.message);
  }
  return Boolean(data);
}

export async function deleteListingWithCode(id: string, manageCode: string): Promise<boolean> {
  const normalized = manageCode.trim().toUpperCase();
  if (!supabaseClient) {
    const current = readLocalListings();
    const target = current.find((x) => x.id === id);
    if (!target) return false;
    if (target.manageCode && target.manageCode.toUpperCase() !== normalized) {
      return false;
    }
    writeLocalListings(current.filter((x) => x.id !== id));
    return true;
  }

  const { data, error } = await supabaseClient.rpc('delete_listing_with_code', {
    p_id: id,
    p_code: normalized,
  });

  if (error) {
    throw new Error(error.message);
  }
  return Boolean(data);
}
