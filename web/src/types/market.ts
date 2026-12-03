export type ListingType = 'sell' | 'buy';
export type ListingCurrency = 'RUB' | 'CNY';
export type ListingStatus = 'available' | 'reserved' | 'sold';

export type MarketCategory =
  | '数码电子'
  | '宿舍家电'
  | '冬装运动'
  | '学习资料'
  | '日用百货'
  | '免费赠送'
  | '其他';

export const MARKET_CATEGORIES: MarketCategory[] = [
  '数码电子',
  '宿舍家电',
  '冬装运动',
  '学习资料',
  '日用百货',
  '免费赠送',
  '其他',
];

export const URFU_LOCATIONS = [
  '乌大老校区宿舍',
  '新校区 Новокольцовский',
  '乌大主楼 / 教学楼',
  '市中心 / 地铁沿线',
  '校外自取（叶卡）',
] as const;

export interface MarketListing {
  id: string;
  type: ListingType;
  title: string;
  price: number;
  currency: ListingCurrency;
  negotiable: boolean;
  graduationRush: boolean;
  category: MarketCategory;
  condition: string;
  location: string;
  description: string;
  images: string[];
  contactType: 'wechat' | 'telegram' | 'phone';
  contactValue: string;
  sellerName: string;
  status: ListingStatus;
  createdAt: string;
  updatedAt: string;
  manageCode?: string;
  isDemo?: boolean;
  /** Optional relative public path thumbnail for curated showroom items */
  studioThumb?: string;
  /** Optional interactive hotspot coordinates (%) on the Showroom studio lookbook */
  hotspot?: { x: number; y: number; shortLabel: string };
}

export interface CreateListingInput {
  type: ListingType;
  title: string;
  price: number;
  currency: ListingCurrency;
  negotiable: boolean;
  graduationRush: boolean;
  category: MarketCategory;
  condition: string;
  location: string;
  description: string;
  images: string[];
  contactType: 'wechat' | 'telegram' | 'phone';
  contactValue: string;
  sellerName: string;
}
