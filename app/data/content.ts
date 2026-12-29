import type { Species } from "./taxonomy";
import type { ArtName } from "../components/ProductArt";
import { site } from "../config/site";

/* ---------- Combo ---------- */

export interface Combo {
  slug: string;
  name: string;
  species: Species | null;
  description: string;
  /** Product ids. The set is sold at the sum of its parts unless the shop defines an offer. */
  items: string[];
  note?: string;
}

export const combos: Combo[] = [
  {
    slug: "cun-moi-ve-nha", name: "Cún mới về nhà", species: "dog",
    description: "Những món cơ bản để chuẩn bị không gian sinh hoạt của cún.",
    items: ["DOG-007", "DOG-004", "DOG-005", "DOG-009"],
  },
  {
    slug: "goc-nho-cho-meo", name: "Góc nhỏ cho mèo", species: "cat",
    description: "Sắp xếp góc vệ sinh và sinh hoạt trước khi đón mèo.",
    items: ["CAT-007", "CAT-005", "CAT-004", "CAT-006"],
    note: "Bát ăn chưa có trong bộ, bạn chuẩn bị thêm nhé.",
  },
  {
    slug: "nha-moi-cho-hamster", name: "Nhà mới cho hamster", species: "hamster",
    description:
      "Bộ thiết yếu để bố trí môi trường sống. Kiểm tra kích thước và tính tương thích của từng món trước khi mua.",
    items: ["HAM-005", "HAM-006", "HAM-007", "HAM-003", "HAM-009", "HAM-010"],
  },
  {
    slug: "mua-them-do-tieu-hao", name: "Mua thêm đồ tiêu hao", species: null,
    description: "Tập hợp những sản phẩm thường xuyên cần bổ sung.",
    items: ["DOG-001", "CAT-004", "HAM-003"],
  },
];

/* ---------- Cẩm nang ---------- */

export interface Guide {
  slug: string;
  species: Species;
  title: string;
  lead: string;
  art: ArtName;
  sections: { heading: string; body: string }[];
  related: string[];
}

export const guides: Guide[] = [
  {
    slug: "checklist-do-dung-khi-don-cun-ve-nha", species: "dog", art: "bed",
    title: "Checklist đồ dùng khi đón cún về nhà",
    lead: "Chuẩn bị trước bốn nhóm đồ này để ngày đầu của cún nhẹ nhàng hơn cho cả nhà.",
    sections: [
      { heading: "Ăn uống", body: "Cần hai bát riêng cho thức ăn và nước. Hỏi nơi nuôi cũ xem cún đang ăn loại gì để giữ nguyên trong những ngày đầu, rồi mới đổi dần nếu cần." },
      { heading: "Ngủ nghỉ", body: "Chọn đệm đủ rộng để cún nằm duỗi thẳng. Đặt ở góc yên tĩnh nhưng vẫn nhìn thấy mọi người. Vỏ đệm tháo rời sẽ dễ giặt hơn." },
      { heading: "Vệ sinh", body: "Trải tấm lót ở một chỗ cố định và giữ nguyên vị trí đó. Dọn sạch ngay khi bẩn để cún quen với góc vệ sinh." },
      { heading: "Dắt đi", body: "Cho cún làm quen với yếm và dây dắt ở trong nhà trước. Hỏi bác sĩ thú y về lịch tiêm trước khi đưa cún ra nơi công cộng." },
    ],
    related: ["dem-nam-co-vo-thao-roi", "tam-lot-ve-sinh", "day-dat-co-tay-cam"],
  },
  {
    slug: "cach-do-vong-nguc-de-chon-yem", species: "dog", art: "harness",
    title: "Cách đo vòng ngực để chọn yếm",
    lead: "Một thước dây mềm và một phút đứng yên là đủ để chọn đúng cỡ.",
    sections: [
      { heading: "Đo ở đâu", body: "Cho cún đứng thẳng. Vòng thước quanh chỗ rộng nhất của lồng ngực, ngay sau hai chân trước. Thước áp sát lông nhưng không siết." },
      { heading: "So với bảng cỡ", body: "Mỗi hãng có bảng cỡ riêng, nên luôn so số đo với bảng của đúng sản phẩm đó. Nếu số đo nằm giữa hai cỡ, xem khoảng chỉnh của đai để quyết định." },
      { heading: "Chỉnh cho vừa", body: "Mặc yếm vào rồi luồn thử ngón tay dưới đai. Yếm vừa khi không tuột qua đầu và không cọ vào nách lúc cún bước đi. Cún đang lớn thì đo lại định kỳ." },
    ],
    related: ["yem-di-dao-dieu-chinh-duoc", "day-dat-co-tay-cam"],
  },
  {
    slug: "chon-do-choi-theo-kich-thuoc-va-thoi-quen", species: "dog", art: "rope",
    title: "Chọn đồ chơi dựa trên kích thước và thói quen",
    lead: "Món đồ chơi hợp với cún là món đủ lớn, đủ bền và đúng với cách bé thích chơi.",
    sections: [
      { heading: "Kích thước trước tiên", body: "Đồ chơi phải lớn hơn miệng cún để không nuốt được. Khi nuôi nhiều cún, chọn theo bé lớn nhất." },
      { heading: "Nhìn cách cún chơi", body: "Bé hay gặm cần món đặc và dai. Bé thích đuổi hợp với bóng. Bé thích kéo thì dùng dây bện và chơi cùng bạn." },
      { heading: "Khi nào nên thay", body: "Trông cún khi chơi món mới. Bỏ ngay món bị tưa sợi, rách hoặc rơi ra mảnh nhỏ." },
    ],
    related: ["do-choi-day-keo", "banh-thuong-cho-cho"],
  },
  {
    slug: "so-sanh-cac-loai-cat-ve-sinh", species: "cat", art: "litter",
    title: "So sánh các loại cát vệ sinh theo nhu cầu",
    lead: "Không có loại cát hợp với mọi nhà. Hãy so bốn điểm dưới đây rồi để mèo quyết định.",
    sections: [
      { heading: "Chất liệu", body: "Cát khoáng thường vón chặt và nặng. Cát đậu nành và cát giấy nhẹ hơn. Cách thải bỏ khác nhau theo từng loại, nên đọc hướng dẫn trên bao." },
      { heading: "Mùi và độ bụi", body: "Nhiều mèo không thích cát có hương mạnh. Nếu trong nhà có người nhạy cảm với bụi, đổ thử một ít ở nơi thoáng để xem lượng bụi." },
      { heading: "Dọn dẹp", body: "Dù chọn loại nào, xúc phần bẩn mỗi ngày vẫn là việc quan trọng nhất. Chọn xẻng có mắt lưới hợp với cỡ hạt cát." },
      { heading: "Đổi loại từ từ", body: "Trộn một phần cát mới vào cát cũ rồi tăng dần. Nếu mèo ngừng dùng khay hoặc đi vệ sinh khác thường, hãy hỏi bác sĩ thú y." },
    ],
    related: ["cat-dau-nanh", "xeng-xuc-cat", "khay-cat-co-thanh-cao"],
  },
  {
    slug: "chuan-bi-goc-sinh-hoat-cho-meo-moi", species: "cat", art: "post",
    title: "Chuẩn bị góc sinh hoạt cho mèo mới về nhà",
    lead: "Mèo thường cần một căn phòng nhỏ trước khi sẵn sàng khám phá cả ngôi nhà.",
    sections: [
      { heading: "Một chỗ yên tĩnh", body: "Chọn phòng ít người qua lại. Để sẵn chỗ trốn như ổ ngủ kín hoặc chính chiếc túi vận chuyển đã mở cửa." },
      { heading: "Khay cát và nước", body: "Đặt khay cát cách xa bát ăn và bát nước. Dùng lại loại cát mèo đã quen trong thời gian đầu." },
      { heading: "Nơi cào móng", body: "Cào móng là nhu cầu tự nhiên. Đặt trụ cào gần chỗ ngủ, chọn trụ đứng vững và đủ cao để mèo vươn hết người." },
    ],
    related: ["tru-cao-mong", "khay-cat-co-thanh-cao", "tui-van-chuyen-meo"],
  },
  {
    slug: "chon-khay-cat-va-phu-kien-ve-sinh", species: "cat", art: "tray",
    title: "Chọn khay cát và phụ kiện vệ sinh",
    lead: "Khay đúng cỡ, đặt đúng chỗ sẽ giúp việc dọn dẹp mỗi ngày nhanh hơn.",
    sections: [
      { heading: "Kích thước", body: "Khay nên đủ dài để mèo xoay người thoải mái. Thành cao giữ cát tốt, nhưng mèo con và mèo lớn tuổi cần lối vào thấp." },
      { heading: "Vị trí", body: "Chọn nơi yên tĩnh, dễ đến, không cạnh máy giặt hay chỗ ăn. Nhà nhiều mèo nên có nhiều khay ở những nơi khác nhau." },
      { heading: "Dễ vệ sinh", body: "Bề mặt trơn và ít góc cạnh sẽ dễ rửa. Thêm thảm hứng cát trước khay để giữ sàn sạch." },
    ],
    related: ["khay-cat-co-thanh-cao", "xeng-xuc-cat", "cat-dau-nanh"],
  },
  {
    slug: "checklist-noi-o-cho-hamster", species: "hamster", art: "cage",
    title: "Checklist chuẩn bị nơi ở cho hamster",
    lead: "Hamster nhỏ nhưng cần không gian rộng để chạy, đào và giấu thức ăn.",
    sections: [
      { heading: "Không gian", body: "Ưu tiên diện tích sàn liền hơn là nhiều tầng. So kích thước chuồng với khuyến nghị của tổ chức phúc lợi động vật đáng tin cậy, đừng chỉ dựa vào hình quảng cáo." },
      { heading: "Lót và nơi trú", body: "Trải lớp lót dày để bé đào hang. Thêm một nhà trú có lối vào đủ rộng, kể cả khi má bé đang đầy thức ăn." },
      { heading: "Vận động", body: "Bánh chạy cần mặt liền và đủ lớn để lưng bé thẳng. Ống chui và đồ gặm giúp chuồng có nhiều thứ để khám phá." },
      { heading: "Ăn uống", body: "Đặt bát ở chỗ ít bị vùi lót. Gắn bình nước vừa tầm và kiểm tra đầu bi mỗi ngày." },
    ],
    related: ["chuong-nuoi-thong-thoang", "nha-tru-nhieu-ngan", "vat-lieu-lot-giay"],
  },
  {
    slug: "doc-thong-so-banh-chay", species: "hamster", art: "wheel",
    title: "Đọc thông số bánh chạy trước khi mua",
    lead: "Ba thông số quyết định một chiếc bánh chạy có hợp với bé hay không.",
    sections: [
      { heading: "Đường kính", body: "Nhìn lưng bé khi chạy: lưng thẳng là vừa, lưng cong lên là bánh quá nhỏ. Hamster lớn cần bánh lớn hơn các giống nhỏ." },
      { heading: "Bề mặt", body: "Chọn mặt chạy liền. Tránh bánh có nan hoặc lưới vì chân bé có thể lọt vào khe." },
      { heading: "Độ ổn định", body: "Bánh phải đứng vững trên lớp lót và quay êm. Đo chiều cao cả chân đế để chắc rằng vừa với chuồng." },
    ],
    related: ["banh-chay-mat-lien", "chuong-nuoi-thong-thoang"],
  },
  {
    slug: "chon-vat-lieu-lot-va-cat-tam", species: "hamster", art: "bedding",
    title: "Chọn vật liệu lót và cát tắm",
    lead: "Hai thứ bé chạm vào cả ngày, nên đọc kỹ nhãn trước khi mua.",
    sections: [
      { heading: "Đọc thành phần", body: "Tìm loại ghi rõ thành phần và dành cho thú nhỏ. Tránh loại có hương liệu." },
      { heading: "Kiểm tra độ bụi", body: "Đổ thử ra nơi có ánh sáng để xem bụi bay lên. Cát tắm khác với bột tắm: bột mịn dễ sinh bụi hơn." },
      { heading: "Thay thế", body: "Bỏ phần lót ướt mỗi ngày và giữ lại một phần lót sạch cũ khi thay để bé còn nhận ra mùi quen." },
    ],
    related: ["vat-lieu-lot-giay", "cat-tam-hamster"],
  },
];

export const getGuide = (slug?: string) => guides.find((g) => g.slug === slug);

/* ---------- FAQ ---------- */

const pending = "Thông tin này đang được cửa hàng cập nhật.";

export const faqs: { q: string; a: string }[] = [
  { q: "Làm sao chọn sản phẩm phù hợp với thú cưng?", a: "Chọn loài, lọc theo kích thước hoặc độ tuổi nếu có, rồi kiểm tra thông tin tương thích. Khi chưa chắc chắn, bạn hãy liên hệ cửa hàng." },
  { q: "Làm sao đặt hàng?", a: "Chọn loại bạn cần, thêm vào giỏ, nhập thông tin nhận hàng và xác nhận đơn." },
  { q: "Có giao hàng đến khu vực của tôi không?", a: site.deliveryArea ?? `Bạn kiểm tra khu vực và phí giao tại trang thanh toán. Phạm vi giao hàng: ${pending.toLowerCase()}` },
  { q: "Tôi có thể thanh toán bằng cách nào?", a: site.paymentMethods.length ? site.paymentMethods.map((m) => m.label).join(", ") + "." : pending },
  { q: "Tôi muốn đổi hoặc trả sản phẩm?", a: site.returnTerms ?? "Điều kiện và thời hạn sẽ có tại trang chính sách đổi trả. " + pending },
  { q: "Tôi theo dõi đơn hàng như thế nào?", a: "Mở trang tra cứu đơn, nhập mã đơn và số điện thoại bạn đã dùng khi đặt hàng." },
  { q: "Sản phẩm hết hàng khi nào có lại?", a: "Bạn hãy liên hệ cửa hàng để hỏi thời điểm có hàng." },
  { q: "Có bán thú cưng sống không?", a: "Không. Website tập trung vào đồ dùng, thức ăn và phụ kiện." },
];

/* ---------- Chính sách ---------- */

export interface Policy {
  path: string;
  title: string;
  /** What the owner still has to define, with null until confirmed. */
  fields: [label: string, value: string | null][];
}

const f = (...labels: string[]): [string, string | null][] => labels.map((l) => [l, null]);

export const policies: Policy[] = [
  { path: "/chinh-sach/giao-hang", title: "Chính sách giao hàng", fields: f("Khu vực giao hàng", "Đơn vị vận chuyển", "Cước phí", "Thời gian ước tính", "Hàng cồng kềnh", "Khi giao không thành công") },
  { path: "/chinh-sach/doi-tra", title: "Chính sách đổi trả", fields: f("Thời hạn đổi trả", "Điều kiện hàng còn nguyên hoặc đã mở", "Hàng lỗi hoặc giao thiếu", "Nhóm hàng không đổi trả", "Quy trình và chi phí") },
  { path: "/chinh-sach/thanh-toan", title: "Chính sách thanh toán", fields: f("Phương thức thanh toán", "Thời điểm thu tiền", "Giao dịch thất bại", "Hoàn tiền") },
  { path: "/chinh-sach/bao-mat", title: "Chính sách bảo mật", fields: f("Mục đích thu thập", "Dữ liệu được thu thập", "Phạm vi chia sẻ", "Thời gian lưu trữ", "Quyền của khách hàng", "Liên hệ về dữ liệu cá nhân") },
  { path: "/dieu-khoan", title: "Điều khoản mua hàng", fields: f("Bên bán", "Xác nhận đơn hàng", "Giá và tồn hàng", "Hủy đơn", "Khiếu nại", "Giới hạn trách nhiệm") },
];
