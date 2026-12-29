export const statuses = {
  pending: "Chờ xác nhận",
  confirmed: "Đã xác nhận",
  packing: "Đang chuẩn bị",
  shipping: "Đang giao",
  delivered: "Giao thành công",
  cancelled: "Đã hủy",
  returning: "Đang xử lý đổi trả",
  returned: "Đã hoàn trả",
} as const;
export type Status = keyof typeof statuses;

export const paymentStatuses = { unpaid: "Chưa thanh toán", paid: "Đã thanh toán", refunded: "Đã hoàn tiền" } as const;
export type PaymentStatus = keyof typeof paymentStatuses;

export const methods = { bank: "Chuyển khoản ngân hàng", cod: "Thanh toán khi nhận hàng" } as const;
export type Method = keyof typeof methods;

/** The normal path of an order. The other states sit outside it. */
export const journey = ["pending", "confirmed", "packing", "shipping", "delivered"] as const;

/** Where the shop may move an order from each state. */
export const nextStatuses: Record<Status, Status[]> = {
  pending: ["confirmed", "cancelled"],
  confirmed: ["packing", "cancelled"],
  packing: ["shipping", "cancelled"],
  shipping: ["delivered", "returning"],
  delivered: ["returning"],
  returning: ["returned", "delivered"],
  returned: [],
  cancelled: [],
};

export interface OrderSummary {
  code: string;
  accessKey: string;
  createdAt: Date;
  status: Status;
  paymentMethod: Method;
  paymentStatus: PaymentStatus;
  total: number;
  name: string;
  phone: string;
  isTest: boolean;
}

export interface Order extends OrderSummary {
  id: number;
  userId: string | null;
  email: string | null;
  province: string;
  address: string;
  note: string;
  subtotal: number;
  discount: number;
  shippingFee: number;
  paidAmount: number;
  voucherCode: string | null;
  carrier: string | null;
  trackingCode: string | null;
  trackingUrl: string | null;
  adminNote: string;
  items: { sku: string; productId: string; name: string; variant: string; price: number; qty: number }[];
  events: { id: number; message: string; actor: string; public: boolean; at: Date }[];
}

export const phoneDigits = (s: string) => s.replace(/\D/g, "").replace(/^84/, "0");
export const isPhone = (s: string) => /^0\d{9}$/.test(phoneDigits(s));
export const isEmail = (s: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s) && s.length <= 200;
