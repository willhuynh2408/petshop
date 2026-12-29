/**
 * Everything the shop owner must supply lives here.
 * Leave a field null until it is confirmed: the site then shows "Đang cập nhật"
 * or hides the element. Never put an invented value here.
 */
export interface SiteConfig {
  /** Working name. Replaces [TEN_THUONG_HIEU] everywhere. */
  name: string;
  tagline: string;
  /** Public origin, for canonical URLs. */
  url: string | null;
  /** True while products, prices and stock are samples. Shows the demo notices. */
  isDemo: boolean;
  legal: { name: string | null; businessId: string | null };
  contact: {
    hotline: string | null;
    email: string | null;
    zalo: string | null;
    address: string | null;
    hours: string | null;
  };
  social: { facebook: string | null; zalo: string | null; tiktok: string | null };
  /** POST endpoints that accept JSON and answer 2xx on success. */
  endpoints: { contact: string | null; newsletter: string | null };
  deliveryArea: string | null;
  returnTerms: string | null;
  /** Only methods the business has really set up. */
  paymentMethods: { id: string; label: string; note?: string }[];
}

export const site: SiteConfig = {
  name: "Ba Bé",
  tagline: "Chăm từng bé, chọn từng món.",
  url: null,
  isDemo: true,
  legal: { name: null, businessId: null },
  contact: { hotline: null, email: null, zalo: null, address: null, hours: null },
  social: { facebook: null, zalo: null, tiktok: null },
  endpoints: { contact: null, newsletter: null },
  deliveryArea: null,
  returnTerms: null,
  paymentMethods: [],
};

export const PENDING = "Đang cập nhật";
