import type { ArtName } from "../components/ProductArt";

export type Species = "dog" | "cat" | "hamster";

export interface Category {
  slug: string;
  name: string;
  children: string[];
}

export interface World {
  id: Species;
  slug: "cho" | "meo" | "hamster";
  name: string;
  /** How the pet is addressed in running text. */
  pet: string;
  intro: string;
  metaTitle: string;
  metaDescription: string;
  props: ArtName[];
  categories: Category[];
}

const c = (slug: string, name: string, children: string[]): Category => ({ slug, name, children });

export const worlds: Record<Species, World> = {
  dog: {
    id: "dog",
    slug: "cho",
    name: "Chó",
    pet: "cún",
    intro:
      "Tìm những món thiết yếu cho cún: từ bữa ăn, vận động, vệ sinh đến giấc ngủ và những chuyến đi.",
    metaTitle: "Thức ăn và đồ dùng cho chó",
    metaDescription:
      "Khám phá các nhóm thức ăn, phụ kiện đi dạo, đồ chơi và vật dụng chăm sóc cho chó.",
    props: ["treats", "bed", "rope"],
    categories: [
      c("thuc-an", "Thức ăn", ["Hạt", "Đồ ăn ướt, pate", "Theo giai đoạn sống", "Bổ trợ theo nhãn"]),
      c("snack", "Snack và thưởng", ["Bánh thưởng", "Thịt sấy", "Xương gặm phù hợp"]),
      c("an-uong", "Ăn uống", ["Bát ăn", "Bát chậm", "Bình nước", "Đế bát", "Hộp đựng thức ăn"]),
      c("ve-sinh", "Vệ sinh", ["Tấm lót", "Khay vệ sinh", "Túi nhặt chất thải"]),
      c("cham-soc", "Chăm sóc", ["Sữa tắm", "Khăn", "Lược", "Kìm cắt móng", "Chăm sóc răng miệng"]),
      c("do-choi", "Đồ chơi", ["Bóng", "Dây kéo", "Đồ gặm", "Tương tác", "Giải đố"]),
      c("phu-kien", "Dắt đi và phụ kiện", ["Vòng cổ", "Dây dắt", "Yếm", "Thẻ tên", "Áo"]),
      c("cho-o", "Chỗ ở và vận chuyển", ["Nệm", "Giường", "Nhà", "Chuồng", "Cổng chắn", "Túi vận chuyển"]),
      c("huan-luyen", "Huấn luyện", ["Túi thưởng", "Clicker", "Dụng cụ hỗ trợ"]),
    ],
  },
  cat: {
    id: "cat",
    slug: "meo",
    name: "Mèo",
    pet: "mèo",
    intro:
      "Tạo một góc sống thoải mái cho mèo với thức ăn, vật dụng vệ sinh, đồ chơi và phụ kiện dành riêng cho bé.",
    metaTitle: "Thức ăn, cát và phụ kiện cho mèo",
    metaDescription:
      "Tìm đồ dùng phục vụ bữa ăn, vệ sinh, vận động và không gian nghỉ ngơi của mèo.",
    props: ["post", "fountain", "litter"],
    categories: [
      c("thuc-an", "Thức ăn", ["Hạt", "Pate", "Theo giai đoạn sống", "Bổ trợ theo nhãn"]),
      c("snack", "Snack và thưởng", ["Súp thưởng", "Bánh thưởng", "Thịt sấy"]),
      c("cat-ve-sinh", "Cát và vệ sinh", ["Cát vón", "Cát đậu nành", "Cát giấy", "Khay", "Xẻng", "Thảm hứng cát"]),
      c("an-uong", "Ăn uống", ["Bát", "Máy cho ăn", "Khay ăn", "Đài nước", "Lõi lọc"]),
      c("cham-soc", "Chăm sóc", ["Lược", "Kìm móng", "Khăn", "Vệ sinh chuyên dụng"]),
      c("van-dong", "Vận động và cào móng", ["Trụ cào", "Bàn cào", "Nhà cây", "Cần câu", "Bóng"]),
      c("cho-nghi", "Chỗ nghỉ", ["Đệm", "Ổ ngủ", "Nhà trú", "Võng"]),
      c("di-chuyen", "Phụ kiện và di chuyển", ["Vòng cổ an toàn", "Thẻ tên", "Túi, lồng vận chuyển"]),
    ],
  },
  hamster: {
    id: "hamster",
    slug: "hamster",
    name: "Hamster",
    pet: "hamster",
    intro:
      "Khám phá những món đồ nhỏ cho thế giới của hamster: thức ăn, vật liệu lót, nơi trú và đồ chơi làm phong phú môi trường sống.",
    metaTitle: "Thức ăn, chuồng và đồ dùng hamster",
    metaDescription:
      "Khám phá thức ăn, vật liệu lót, nhà trú và đồ chơi theo nhu cầu của hamster.",
    props: ["wheel", "bath-sand", "ceramic-bowl"],
    categories: [
      c("thuc-an", "Thức ăn", ["Thức ăn hỗn hợp", "Thức ăn viên", "Snack theo nhãn"]),
      c("moi-truong-song", "Môi trường sống", ["Chuồng nuôi", "Lưới thông khí", "Vách và phụ kiện bố trí"]),
      c("lot-chuong", "Lót chuồng", ["Vật liệu lót giấy", "Vật liệu lót khác"]),
      c("cat-tam", "Cát tắm và chăm sóc", ["Cát tắm", "Khay cát", "Dụng cụ dọn vệ sinh"]),
      c("nha-tru", "Nhà trú", ["Nhà gỗ", "Nhà gốm", "Nhà nhiều ngăn"]),
      c("van-dong", "Vận động", ["Bánh chạy mặt liền", "Ống chui", "Khu đào bới", "Đồ gặm"]),
      c("an-uong", "Ăn uống", ["Bát thức ăn", "Bình nước", "Phụ kiện gắn bình"]),
      c("di-chuyen", "Di chuyển", ["Hộp vận chuyển thông thoáng"]),
    ],
  },
};

export const speciesOrder: Species[] = ["dog", "cat", "hamster"];

export const worldBySlug = (slug?: string) =>
  speciesOrder.map((s) => worlds[s]).find((w) => w.slug === slug);

/** The five everyday groups on the home shelf, mapped to each species' own category. */
export const shelf: { name: string; art: ArtName; links: Partial<Record<Species, string>> }[] = [
  { name: "Thức ăn", art: "kibble-cat", links: { dog: "thuc-an", cat: "thuc-an", hamster: "thuc-an" } },
  { name: "Vệ sinh", art: "litter", links: { dog: "ve-sinh", cat: "cat-ve-sinh", hamster: "lot-chuong" } },
  { name: "Đồ chơi", art: "rope", links: { dog: "do-choi", cat: "van-dong", hamster: "van-dong" } },
  { name: "Phụ kiện", art: "harness", links: { dog: "phu-kien", cat: "di-chuyen", hamster: "an-uong" } },
  { name: "Chỗ ở", art: "hideout", links: { dog: "cho-o", hamster: "moi-truong-song" } },
];
