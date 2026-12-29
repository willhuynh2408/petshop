import type { ArtName } from "../components/ProductArt";
import { worlds, type Species } from "./taxonomy";

export interface Variant {
  sku: string;
  label: string;
  price: number;
  compareAt?: number;
  stock: number;
}

export interface Product {
  id: string;
  slug: string;
  name: string;
  species: Species;
  category: string;
  brand: string | null;
  art: ArtName;
  short: string;
  /** What the variant picker is choosing, for example "Khối lượng". */
  variantLabel: string;
  variants: Variant[];
  /** Spec rows. null means the shop still has to supply it. */
  specs: [label: string, value: string | null][];
  usage: string;
  caution: string;
  /** Values the filters can use. */
  facets: Record<string, string[]>;
  featured?: boolean;
  /** Bought again and again. */
  consumable?: boolean;
  /** ISO date. "Hàng mới" only appears once real dates exist. */
  addedAt?: string;
  rating: number | null;
  reviewsCount: number;
}

type V = [label: string, price: number, stock: number];
type Seed = Omit<Product, "variants" | "brand" | "rating" | "reviewsCount"> & { variants: V[] };

const FOOD_USE = "Cho ăn theo khẩu phần in trên bao bì của nhà sản xuất. Khi đổi thức ăn, chuyển dần theo hướng dẫn trên nhãn.";
const FOOD_CARE = "Đóng kín sau khi mở, để nơi khô ráo và kiểm tra hạn dùng trước mỗi lần cho ăn.";
const TOY_CARE = "Trông bé khi chơi. Thay món mới khi thấy rách, tưa sợi hoặc vỡ.";

/**
 * Sample catalogue from section 11 of the content brief.
 * Prices, sizes and stock are placeholders for building the interface,
 * not goods on sale. Replace before launch.
 */
const seeds: Seed[] = [
  {
    id: "DOG-001", slug: "thuc-an-hat-cho-cho-truong-thanh", name: "Thức ăn hạt cho chó trưởng thành",
    species: "dog", category: "thuc-an", art: "kibble-dog", featured: true, consumable: true,
    short: "Hạt khô cho bữa ăn hằng ngày của cún đã trưởng thành.",
    variantLabel: "Khối lượng", variants: [["1,5 kg", 185000, 24], ["3 kg", 345000, 12], ["10 kg", 990000, 4]],
    specs: [["Giai đoạn sống", "Trưởng thành"], ["Thành phần", null], ["Thông tin dinh dưỡng", null], ["Hạn dùng", null]],
    usage: FOOD_USE, caution: FOOD_CARE, facets: { "Giai đoạn sống": ["Trưởng thành"], "Dạng thức ăn": ["Hạt"] },
  },
  {
    id: "DOG-002", slug: "pate-cho-cho", name: "Pate cho chó",
    species: "dog", category: "thuc-an", art: "can-dog", consumable: true,
    short: "Đồ ăn ướt đóng lon, dùng riêng hoặc trộn cùng hạt.",
    variantLabel: "Vị", variants: [["Bò, 375 g", 42000, 40], ["Gà, 375 g", 39000, 36]],
    specs: [["Trọng lượng", "375 g"], ["Thành phần", null], ["Thông tin dinh dưỡng", null], ["Hạn dùng", null]],
    usage: FOOD_USE, caution: "Đậy kín, để ngăn mát sau khi mở và dùng trong thời gian ghi trên nhãn.",
    facets: { "Vị": ["Bò", "Gà"], "Dạng thức ăn": ["Pate"] },
  },
  {
    id: "DOG-003", slug: "banh-thuong-cho-cho", name: "Bánh thưởng cho chó",
    species: "dog", category: "snack", art: "treats", consumable: true,
    short: "Bánh nhỏ để thưởng khi cún làm tốt.",
    variantLabel: "Khối lượng", variants: [["200 g", 55000, 30], ["500 g", 120000, 14]],
    specs: [["Thành phần", null], ["Hạn dùng", null]],
    usage: "Dùng làm phần thưởng, không thay bữa chính.", caution: FOOD_CARE, facets: {},
  },
  {
    id: "DOG-004", slug: "bat-an-cham", name: "Bát ăn chậm",
    species: "dog", category: "an-uong", art: "slow-bowl", featured: true,
    short: "Lòng bát có rãnh để cún ăn từng chút một.",
    variantLabel: "Đường kính", variants: [["18 cm", 95000, 18], ["24 cm", 139000, 9]],
    specs: [["Chất liệu", null], ["Đường kính", "18 cm hoặc 24 cm"]],
    usage: "Rải thức ăn đều vào các rãnh. Rửa sạch sau mỗi bữa.", caution: "Ngừng dùng khi bát nứt hoặc mẻ cạnh.",
    facets: { "Cỡ chó": ["Nhỏ", "Vừa"] },
  },
  {
    id: "DOG-005", slug: "day-dat-co-tay-cam", name: "Dây dắt có tay cầm",
    species: "dog", category: "phu-kien", art: "leash",
    short: "Dây dắt đi dạo với tay cầm lót êm.",
    variantLabel: "Chiều dài", variants: [["1,2 m", 129000, 15], ["1,8 m", 159000, 11]],
    specs: [["Chiều dài", "1,2 m hoặc 1,8 m"], ["Chất liệu", null], ["Tải trọng phù hợp", null]],
    usage: "Móc khóa vào khoen của yếm hoặc vòng cổ, kéo thử trước khi ra đường.",
    caution: "Kiểm tra khóa và đường may thường xuyên.", facets: { "Cỡ chó": ["Nhỏ", "Vừa", "Lớn"] },
  },
  {
    id: "DOG-006", slug: "yem-di-dao-dieu-chinh-duoc", name: "Yếm đi dạo điều chỉnh được",
    species: "dog", category: "phu-kien", art: "harness", featured: true,
    short: "Yếm có đai chỉnh ở ngực và cổ để vừa với dáng của cún.",
    variantLabel: "Cỡ theo vòng ngực", variants: [["S, 38–48 cm", 189000, 8], ["M, 48–62 cm", 209000, 10], ["L, 62–80 cm", 229000, 0]],
    specs: [["Vòng ngực", "38–80 cm tùy cỡ"], ["Vòng cổ", null], ["Chất liệu", null]],
    usage: "Đo vòng ngực ở chỗ rộng nhất, so với bảng cỡ rồi chỉnh đai cho vừa.",
    caution: "Tháo yếm khi cún ở nhà một mình.", facets: { "Cỡ chó": ["Nhỏ", "Vừa", "Lớn"] },
  },
  {
    id: "DOG-007", slug: "dem-nam-co-vo-thao-roi", name: "Đệm nằm có vỏ tháo rời",
    species: "dog", category: "cho-o", art: "bed", featured: true,
    short: "Đệm êm, vỏ ngoài tháo ra được để vệ sinh.",
    variantLabel: "Kích thước", variants: [["60 × 45 cm", 320000, 7], ["80 × 60 cm", 450000, 5]],
    specs: [["Kích thước", "60 × 45 cm hoặc 80 × 60 cm"], ["Chất liệu", null], ["Hướng dẫn giặt", null]],
    usage: "Chọn cỡ đủ để cún nằm duỗi thẳng.", caution: "Giặt vỏ theo nhãn may trên sản phẩm.",
    facets: { "Cỡ chó": ["Nhỏ", "Vừa"] },
  },
  {
    id: "DOG-008", slug: "do-choi-day-keo", name: "Đồ chơi dây kéo",
    species: "dog", category: "do-choi", art: "rope",
    short: "Dây bện hai đầu thắt nút để cún kéo cùng bạn.",
    variantLabel: "Chiều dài", variants: [["28 cm", 59000, 26]],
    specs: [["Chiều dài", "28 cm"], ["Vật liệu", null]],
    usage: "Chọn dây dài hơn miệng cún để không nuốt được.", caution: TOY_CARE, facets: { "Cỡ chó": ["Nhỏ", "Vừa"] },
  },
  {
    id: "DOG-009", slug: "tam-lot-ve-sinh", name: "Tấm lót vệ sinh",
    species: "dog", category: "ve-sinh", art: "pads", consumable: true,
    short: "Tấm lót thấm hút đặt ở góc vệ sinh của cún.",
    variantLabel: "Quy cách", variants: [["45 × 60 cm, 50 tấm", 165000, 20], ["60 × 90 cm, 25 tấm", 175000, 16]],
    specs: [["Kích thước", "45 × 60 cm hoặc 60 × 90 cm"], ["Số tấm", "50 hoặc 25"], ["Chất liệu", null]],
    usage: "Trải mặt thấm lên trên và thay khi bẩn.", caution: "Để xa nếu cún hay cắn xé tấm lót.", facets: {},
  },
  {
    id: "DOG-010", slug: "luoc-chai-long", name: "Lược chải lông",
    species: "dog", category: "cham-soc", art: "brush",
    short: "Lược tay cầm chắc để chải lông hằng ngày.",
    variantLabel: "Loại", variants: [["Một cỡ", 89000, 22]],
    specs: [["Loại lông phù hợp", null], ["Chất liệu", null]],
    usage: "Chải nhẹ theo chiều lông, gỡ từng đoạn nhỏ khi gặp lông rối.", caution: "Không ấn mạnh lên da.", facets: {},
  },
  {
    id: "CAT-001", slug: "thuc-an-hat-cho-meo-truong-thanh", name: "Thức ăn hạt cho mèo trưởng thành",
    species: "cat", category: "thuc-an", art: "kibble-cat", featured: true, consumable: true,
    short: "Hạt khô cho bữa ăn hằng ngày của mèo đã trưởng thành.",
    variantLabel: "Khối lượng", variants: [["1,2 kg", 175000, 22], ["3 kg", 395000, 10]],
    specs: [["Giai đoạn sống", "Trưởng thành"], ["Thành phần", null], ["Thông tin dinh dưỡng", null], ["Hạn dùng", null]],
    usage: FOOD_USE, caution: FOOD_CARE, facets: { "Giai đoạn sống": ["Trưởng thành"], "Dạng thức ăn": ["Hạt"] },
  },
  {
    id: "CAT-002", slug: "pate-cho-meo-vi-ca", name: "Pate cho mèo vị cá",
    species: "cat", category: "thuc-an", art: "can-cat", consumable: true,
    short: "Pate vị cá trong lon nhỏ, vừa cho từng bữa.",
    variantLabel: "Quy cách", variants: [["1 lon 85 g", 22000, 60], ["6 lon 85 g", 129000, 15]],
    specs: [["Vị", "Cá"], ["Quy cách", "85 g mỗi lon"], ["Thành phần", null], ["Hạn dùng", null]],
    usage: FOOD_USE, caution: "Đậy kín, để ngăn mát sau khi mở và dùng trong thời gian ghi trên nhãn.",
    facets: { "Vị": ["Cá"], "Dạng thức ăn": ["Pate"] },
  },
  {
    id: "CAT-003", slug: "sup-thuong-cho-meo", name: "Súp thưởng cho mèo",
    species: "cat", category: "snack", art: "soup", consumable: true,
    short: "Súp dạng tuýp để thưởng cho mèo từng chút một.",
    variantLabel: "Vị", variants: [["Cá ngừ, 4 gói", 38000, 50], ["Gà, 4 gói", 38000, 44]],
    specs: [["Số gói", "4"], ["Thành phần", null], ["Hạn dùng", null]],
    usage: "Dùng làm phần thưởng, không thay bữa chính.", caution: FOOD_CARE, facets: { "Vị": ["Cá ngừ", "Gà"] },
  },
  {
    id: "CAT-004", slug: "cat-dau-nanh", name: "Cát đậu nành",
    species: "cat", category: "cat-ve-sinh", art: "litter", featured: true, consumable: true,
    short: "Cát vệ sinh làm từ bã đậu nành.",
    variantLabel: "Dung tích", variants: [["6 lít", 85000, 35], ["18 lít", 239000, 12]],
    specs: [["Dung tích", "6 lít hoặc 18 lít"], ["Chất liệu", "Đậu nành"], ["Cách thải bỏ", null]],
    usage: "Đổ lớp cát theo độ dày ghi trên bao, xúc phần bẩn mỗi ngày.",
    caution: "Trộn dần với cát cũ khi đổi loại để mèo quen.", facets: { "Chất liệu cát": ["Đậu nành"] },
  },
  {
    id: "CAT-005", slug: "khay-cat-co-thanh-cao", name: "Khay cát có thành cao",
    species: "cat", category: "cat-ve-sinh", art: "tray",
    short: "Thành cao giữ cát lại trong khay khi mèo bới.",
    variantLabel: "Kích thước", variants: [["50 × 38 × 22 cm", 249000, 9]],
    specs: [["Kích thước", "50 × 38 × 22 cm"], ["Chất liệu", null]],
    usage: "Đặt ở góc yên tĩnh, xa chỗ ăn uống.", caution: "Kiểm tra lối vào có vừa tầm với mèo con hoặc mèo lớn tuổi.",
    facets: {},
  },
  {
    id: "CAT-006", slug: "xeng-xuc-cat", name: "Xẻng xúc cát",
    species: "cat", category: "cat-ve-sinh", art: "scoop",
    short: "Xẻng có mắt lưới để lọc phần cát sạch.",
    variantLabel: "Loại", variants: [["Một cỡ", 35000, 48]],
    specs: [["Kích thước mắt lưới", null], ["Chất liệu", null]],
    usage: "Chọn mắt lưới lớn hơn hạt cát đang dùng.", caution: "Rửa sạch và để khô sau khi dùng.", facets: {},
  },
  {
    id: "CAT-007", slug: "tru-cao-mong", name: "Trụ cào móng",
    species: "cat", category: "van-dong", art: "post", featured: true,
    short: "Trụ quấn dây để mèo cào và vươn người.",
    variantLabel: "Chiều cao", variants: [["50 cm", 219000, 12], ["70 cm", 299000, 6]],
    specs: [["Chiều cao", "50 cm hoặc 70 cm"], ["Vật liệu", null], ["Kích thước đế", null]],
    usage: "Chọn trụ cao hơn mèo khi vươn hết người.", caution: "Đặt trên sàn phẳng và kiểm tra trụ không lung lay.",
    facets: {},
  },
  {
    id: "CAT-008", slug: "can-cau-do-choi", name: "Cần câu đồ chơi",
    species: "cat", category: "van-dong", art: "wand",
    short: "Cần câu có dây và lông vũ cho giờ chơi cùng mèo.",
    variantLabel: "Chiều dài", variants: [["Cần 45 cm", 49000, 33]],
    specs: [["Chiều dài", "45 cm"], ["Vật liệu", null]],
    usage: "Cho mèo đuổi và bắt được vài lần trong mỗi lượt chơi.", caution: "Cất dây đi khi chơi xong. " + TOY_CARE, facets: {},
  },
  {
    id: "CAT-009", slug: "dai-nuoc-cho-meo", name: "Đài nước cho mèo",
    species: "cat", category: "an-uong", art: "fountain",
    short: "Đài nước chảy tuần hoàn, có lõi lọc thay được.",
    variantLabel: "Dung tích", variants: [["2 lít", 389000, 0]],
    specs: [["Dung tích", "2 lít"], ["Lõi lọc", null], ["Nguồn điện", null]],
    usage: "Rửa đài và thay lõi lọc theo lịch của nhà sản xuất.", caution: "Rút điện trước khi vệ sinh.", facets: {},
  },
  {
    id: "CAT-010", slug: "tui-van-chuyen-meo", name: "Túi vận chuyển mèo",
    species: "cat", category: "di-chuyen", art: "carrier",
    short: "Túi xách có lưới thoáng cho những lần ra ngoài.",
    variantLabel: "Kích thước", variants: [["42 × 26 × 28 cm", 359000, 6]],
    specs: [["Kích thước", "42 × 26 × 28 cm"], ["Thông khí", "Lưới ở hai mặt"], ["Tải trọng", null]],
    usage: "Để túi mở trong nhà vài ngày cho mèo làm quen.", caution: "Không để mèo trong túi dưới nắng hoặc trong xe đóng kín.",
    facets: {},
  },
  {
    id: "HAM-001", slug: "thuc-an-hon-hop-cho-hamster", name: "Thức ăn hỗn hợp cho hamster",
    species: "hamster", category: "thuc-an", art: "seedmix", featured: true, consumable: true,
    short: "Hỗn hợp hạt và ngũ cốc cho hamster.",
    variantLabel: "Khối lượng", variants: [["500 g", 69000, 28], ["1 kg", 125000, 15]],
    specs: [["Đối tượng", null], ["Thành phần", null], ["Hạn dùng", null]],
    usage: FOOD_USE, caution: FOOD_CARE, facets: { "Dạng thức ăn": ["Hỗn hợp"] },
  },
  {
    id: "HAM-002", slug: "thuc-an-vien-danh-cho-hamster", name: "Thức ăn viên dành cho hamster",
    species: "hamster", category: "thuc-an", art: "pellets", consumable: true,
    short: "Viên nén đồng đều, khó để bé chỉ chọn món thích.",
    variantLabel: "Khối lượng", variants: [["400 g", 75000, 19]],
    specs: [["Quy cách", "400 g"], ["Thành phần", null], ["Hạn dùng", null]],
    usage: FOOD_USE, caution: FOOD_CARE, facets: { "Dạng thức ăn": ["Viên"] },
  },
  {
    id: "HAM-003", slug: "vat-lieu-lot-giay", name: "Vật liệu lót giấy",
    species: "hamster", category: "lot-chuong", art: "bedding", featured: true, consumable: true,
    short: "Giấy lót tơi để hamster đào và làm tổ.",
    variantLabel: "Dung tích", variants: [["10 lít", 79000, 25], ["30 lít", 199000, 11]],
    specs: [["Dung tích", "10 lít hoặc 30 lít"], ["Thành phần", "Giấy"], ["Độ bụi", null]],
    usage: "Trải lớp dày để bé có chỗ đào hang.", caution: "Thay ngay phần lót bị ướt.", facets: { "Chất liệu": ["Giấy"] },
  },
  {
    id: "HAM-004", slug: "cat-tam-hamster", name: "Cát tắm hamster",
    species: "hamster", category: "cat-tam", art: "bath-sand", consumable: true,
    short: "Cát để hamster tự lăn và làm sạch lông.",
    variantLabel: "Khối lượng", variants: [["1 kg", 59000, 31]],
    specs: [["Thành phần", null], ["Hướng dẫn", null]],
    usage: "Đổ vào khay riêng, sàng sạch thường xuyên.", caution: "Dùng cát, không dùng bột tắm mịn vì dễ sinh bụi.", facets: {},
  },
  {
    id: "HAM-005", slug: "chuong-nuoi-thong-thoang", name: "Chuồng nuôi thông thoáng",
    species: "hamster", category: "moi-truong-song", art: "cage", featured: true,
    short: "Chuồng một mặt sàn liền, nắp lưới thông khí.",
    variantLabel: "Kích thước", variants: [["100 × 50 × 50 cm", 1290000, 3], ["120 × 60 × 50 cm", 1590000, 2]],
    specs: [["Diện tích sàn", "5.000 cm² hoặc 7.200 cm²"], ["Kích thước", "100 × 50 × 50 hoặc 120 × 60 × 50 cm"], ["Thông khí", "Nắp lưới"], ["Chất liệu", null]],
    usage: "Đặt nơi yên tĩnh, tránh nắng trực tiếp.", caution: "Kiểm tra khe hở và khóa nắp trước khi thả bé vào.",
    facets: { "Diện tích sàn": ["5.000 cm²", "7.200 cm²"] },
  },
  {
    id: "HAM-006", slug: "banh-chay-mat-lien", name: "Bánh chạy mặt liền",
    species: "hamster", category: "van-dong", art: "wheel",
    short: "Mặt chạy liền, không có khe để kẹt chân.",
    variantLabel: "Đường kính", variants: [["21 cm", 169000, 14], ["28 cm", 229000, 9]],
    specs: [["Đường kính", "21 cm hoặc 28 cm"], ["Chất liệu", null], ["Bề mặt", "Liền, không khe hở"]],
    usage: "Khi chạy, lưng bé phải thẳng. Nếu lưng cong, chọn cỡ lớn hơn.", caution: "Lắp chắc và thử quay trước khi dùng.",
    facets: { "Đường kính bánh chạy": ["21 cm", "28 cm"] },
  },
  {
    id: "HAM-007", slug: "nha-tru-nhieu-ngan", name: "Nhà trú nhiều ngăn",
    species: "hamster", category: "nha-tru", art: "hideout",
    short: "Nhà gỗ chia ngăn để ngủ và cất thức ăn.",
    variantLabel: "Kích thước", variants: [["25 × 20 × 12 cm", 145000, 13]],
    specs: [["Kích thước", "25 × 20 × 12 cm"], ["Lối vào", null], ["Chất liệu", "Gỗ"]],
    usage: "Vùi một phần vào lớp lót để giống hang.", caution: "Đo lối vào để bé qua được cả khi má đầy thức ăn.",
    facets: { "Chất liệu": ["Gỗ"] },
  },
  {
    id: "HAM-008", slug: "ong-chui", name: "Ống chui",
    species: "hamster", category: "van-dong", art: "tunnel",
    short: "Ống nối dài đường khám phá trong chuồng.",
    variantLabel: "Đường kính trong", variants: [["6 cm", 65000, 21], ["8 cm", 79000, 17]],
    specs: [["Đường kính trong", "6 cm hoặc 8 cm"], ["Vật liệu", null]],
    usage: "Đặt nằm ngang và để hai đầu luôn thông.", caution: "Chọn ống rộng hơn bé kể cả khi má đầy.", facets: {},
  },
  {
    id: "HAM-009", slug: "binh-nuoc-gan-chuong", name: "Bình nước gắn chuồng",
    species: "hamster", category: "an-uong", art: "bottle",
    short: "Bình nước bi lăn, gắn vào thành chuồng.",
    variantLabel: "Dung tích", variants: [["125 ml", 55000, 27]],
    specs: [["Dung tích", "125 ml"], ["Kiểu gá", null]],
    usage: "Thay nước mỗi ngày và chạm thử đầu bi xem nước có ra.", caution: "Gắn vừa tầm với của bé.", facets: {},
  },
  {
    id: "HAM-010", slug: "bat-an-bang-gom", name: "Bát ăn bằng gốm",
    species: "hamster", category: "an-uong", art: "ceramic-bowl",
    short: "Bát nặng tay nên khó bị bé lật.",
    variantLabel: "Đường kính", variants: [["8 cm", 45000, 29]],
    specs: [["Đường kính", "8 cm"], ["Chất liệu", "Gốm"]],
    usage: "Đặt ngoài vùng lót dày để bát không bị vùi.", caution: "Ngừng dùng khi bát mẻ.", facets: { "Chất liệu": ["Gốm"] },
  },
];

export const products: Product[] = seeds.map((s) => ({
  ...s,
  brand: null,
  rating: null,
  reviewsCount: 0,
  variants: s.variants.map(([label, price, stock], i) => ({ sku: `${s.id}-${i + 1}`, label, price, stock })),
}));

const bySlug = new Map(products.map((p) => [p.slug, p]));
const byId = new Map(products.map((p) => [p.id, p]));
const bySku = new Map(products.flatMap((p) => p.variants.map((v) => [v.sku, { product: p, variant: v }] as const)));

export const getProduct = (slug?: string) => (slug ? bySlug.get(slug) : undefined);
export const getProductById = (id: string) => byId.get(id);
export const getSku = (sku: string) => bySku.get(sku);

export const inStock = (p: Product) => p.variants.some((v) => v.stock > 0);
export const minPrice = (p: Product) => Math.min(...p.variants.map((v) => v.price));
export const isOnOffer = (p: Product) => p.variants.some((v) => v.compareAt && v.compareAt > v.price);
export const defaultVariant = (p: Product) => p.variants.find((v) => v.stock > 0) ?? p.variants[0];

/** Categories that hold at least one product. Empty ones stay out of navigation. */
export const activeCategories = (s: Species) =>
  worlds[s].categories.filter((c) => products.some((p) => p.species === s && p.category === c.slug));

export const categoryOf = (p: Product) => worlds[p.species].categories.find((c) => c.slug === p.category)!;

export const brands = [...new Set(products.map((p) => p.brand).filter((b): b is string => !!b))];
export const newArrivals = products
  .filter((p) => p.addedAt)
  .sort((a, b) => b.addedAt!.localeCompare(a.addedAt!));
export const offers = products.filter(isOnOffer);
