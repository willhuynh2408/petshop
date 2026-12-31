import { useRouteLoaderData } from "react-router";
import { policies } from "../data/content";
import { isFinished } from "../data/policy-drafts";
import type { Product } from "./product";

/** Edited by the owner at /quan-tri/cai-dat. null means not supplied yet. */
export interface Settings {
  /** False until the owner opens the shop. Only admins can order while it is false. */
  open: boolean;
  name: string;
  tagline: string;
  legalName: string | null;
  businessId: string | null;
  hotline: string | null;
  email: string | null;
  zalo: string | null;
  address: string | null;
  hours: string | null;
  facebook: string | null;
  zaloUrl: string | null;
  tiktok: string | null;
  bankName: string;
  /** Bank code in the VietQR standard. 970422 is MB Bank. */
  bankBin: string;
  bankAccount: string | null;
  bankHolder: string | null;
  cod: boolean;
  homeProvince: string | null;
  homeFee: number | null;
  otherFee: number | null;
  freeFrom: number | null;
  deliveryArea: string | null;
  returnTerms: string | null;
  /** Policy path, then field label, then text. */
  policies: Record<string, Record<string, string>>;
}

export const defaultSettings: Settings = {
  open: false,
  name: "Ba Bé",
  tagline: "Chăm từng bé, chọn từng món.",
  legalName: null, businessId: null,
  hotline: null, email: null, zalo: null, address: null, hours: null,
  facebook: null, zaloUrl: null, tiktok: null,
  bankName: "MB Bank", bankBin: "970422", bankAccount: "86868240806", bankHolder: null,
  cod: false,
  homeProvince: null, homeFee: null, otherFee: null, freeFrom: null,
  deliveryArea: null, returnTerms: null,
  policies: {},
};

export const PENDING = "Đang cập nhật";

export interface SessionUser {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  role: "customer" | "admin";
}

export interface Shop {
  settings: Settings;
  products: Product[];
  user: SessionUser | null;
  wishlist: string[];
  origin: string;
}

const empty: Shop = { settings: defaultSettings, products: [], user: null, wishlist: [], origin: "" };

/** Shop data from the root loader. Falls back to an empty shop on the error page. */
export const useShop = (): Shop => (useRouteLoaderData("root") as Shop | undefined) ?? empty;

export const shopFrom = (matches: readonly unknown[]): Shop =>
  ((matches as ({ id: string; loaderData?: unknown } | undefined)[]).find((m) => m?.id === "root")?.loaderData as Shop | undefined) ?? empty;

/** What must be filled in before customers may order. */
export function missingToOpen(s: Settings): string[] {
  return [
    (!s.bankAccount || !s.bankHolder) && "Số tài khoản và tên chủ tài khoản",
    (s.homeFee === null || s.otherFee === null || !s.homeProvince) && "Phí giao hàng",
    !s.hotline && "Hotline",
    !s.address && "Địa chỉ cửa hàng",
    ...policies.map((p) => p.fields.some((f) => !isFinished(s.policies[p.path]?.[f])) && p.title),
  ].filter((x) => typeof x === "string");
}

export function shippingFee(s: Settings, province: string, subtotal: number): number | null {
  if (s.homeFee === null || s.otherFee === null) return null;
  if (s.freeFrom !== null && subtotal >= s.freeFrom) return 0;
  return province === s.homeProvince ? s.homeFee : s.otherFee;
}

export const provinces = [
  "Hà Nội", "TP. Hồ Chí Minh", "Hải Phòng", "Đà Nẵng", "Cần Thơ", "Huế",
  "An Giang", "Bắc Ninh", "Cà Mau", "Cao Bằng", "Đắk Lắk", "Điện Biên", "Đồng Nai", "Đồng Tháp", "Gia Lai", "Hà Tĩnh",
  "Hưng Yên", "Khánh Hòa", "Lai Châu", "Lạng Sơn", "Lào Cai", "Lâm Đồng", "Nghệ An", "Ninh Bình", "Phú Thọ", "Quảng Ngãi",
  "Quảng Ninh", "Quảng Trị", "Sơn La", "Tây Ninh", "Thái Nguyên", "Thanh Hóa", "Tuyên Quang", "Vĩnh Long",
];
