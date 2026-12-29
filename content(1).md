# Pet Supplies E-commerce — Content Research & Website Content Specification



### 3. Bài học đưa vào dự án

- Thiết kế điều hướng ưu tiên 3 loài; không buộc khách chọn giữa nhiều nhóm thú không liên quan.
- Tách thức ăn, vệ sinh, phụ kiện, đồ chơi và môi trường sống theo loài, vì cùng một tên sản phẩm có thể có tiêu chí phù hợp khác nhau.
- Hiển thị hình sản phẩm, quy cách, giá, số lượng, lựa chọn biến thể và tình trạng tồn kho ngay khi mua.
- Cho phép lọc giá, nhãn hiệu, loại sản phẩm, đặc điểm tương thích; tránh áp dụng bộ lọc chung sai cho mọi ngành hàng.
- Bổ sung bài viết hữu ích và danh sách đồ cần chuẩn bị cho người mới nuôi.
- Cân nhắc combo, mua lại nhanh và nhắc thời điểm mua thêm đối với hàng tiêu hao. Đây là đề xuất phát triển, không phải cam kết đã triển khai.
- Hamster là một nhóm hàng độc lập, không chỉ là mục nhỏ của “Thú cưng khác”. Đây là cơ hội khác biệt hóa về nội dung trong mẫu website Việt Nam đã khảo sát, không phải kết luận về toàn bộ thị trường.

---

## B. Content specification cho website mới

### 4. Thông tin thương hiệu và giọng điệu

| Trường | Nội dung |
|---|---|
| Tên thương hiệu | [TEN_THUONG_HIEU] |
| Định vị | Cửa hàng đồ dùng cho chó, mèo và hamster, dễ tìm đúng món theo nhu cầu của từng bé. |
| Tagline đề xuất | Chăm từng bé, chọn từng món. |
| Đối tượng | Người nuôi chó/mèo/hamster; người mới nhận nuôi; người mua đồ tiêu hao thường xuyên. |
| Giọng điệu | Thân thiện, rõ ràng, đáng tin cậy; gọi thú cưng là “bé” và khách là “bạn”. |
| Nguyên tắc | Không giả đánh giá; không tự nhận chính hãng, hiệu quả điều trị, miễn phí giao hàng hoặc giao siêu tốc khi chưa có căn cứ. |
| Liên hệ | [HOTLINE], [EMAIL], [ZALO], [DIA_CHI], [GIO_HOAT_DONG] |

### 5. Sitemap / cấu trúc trang

| Route đề xuất | Nội dung |
|---|---|
| / | Trang chủ |
| /cho | Cửa hàng cho chó |
| /meo | Cửa hàng cho mèo |
| /hamster | Cửa hàng cho hamster |
| /san-pham | Tất cả sản phẩm |
| /{species}/{category-slug} | Danh mục con theo từng loài |
| /san-pham/{slug} | Chi tiết sản phẩm |
| /tim-kiem?q= | Kết quả tìm kiếm |
| /thuong-hieu | Danh sách thương hiệu |
| /thuong-hieu/{slug} | Sản phẩm theo thương hiệu |
| /khuyen-mai | Ưu đãi đang áp dụng |
| /combo | Các bộ sản phẩm |
| /gio-hang | Giỏ hàng |
| /thanh-toan | Thông tin nhận hàng và đặt hàng |
| /dat-hang-thanh-cong | Xác nhận đơn |
| /tai-khoan | Hồ sơ, địa chỉ, đơn hàng |
| /theo-doi-don-hang | Tra cứu đơn |
| /cam-nang | Kiến thức chăm sóc |
| /cam-nang/{slug} | Bài viết |
| /gioi-thieu | Về cửa hàng |
| /lien-he | Thông tin liên hệ |
| /faq | Câu hỏi thường gặp |
| /chinh-sach/giao-hang | Vận chuyển |
| /chinh-sach/doi-tra | Đổi trả |
| /chinh-sach/thanh-toan | Thanh toán |
| /chinh-sach/bao-mat | Bảo mật |
| /dieu-khoan | Điều khoản mua hàng |

### 6. Header và footer

**Header**

- Logo: [TEN_THUONG_HIEU].
- Menu: Chó · Mèo · Hamster · Thương hiệu · Ưu đãi · Cẩm nang.
- Ô tìm kiếm: “Tìm thức ăn, đồ chơi, chuồng nuôi...”
- Tài khoản / Giỏ hàng (số lượng sản phẩm).
- Khi mở menu theo loài, hiển thị nhóm hàng tương ứng và liên kết “Xem tất cả”.
- Trên thiết bị di động: menu thu gọn, tìm kiếm, giỏ hàng.

**Footer**

- Giới thiệu ngắn: “Mua sắm đồ dùng cho chó, mèo và hamster tại một nơi. Tìm sản phẩm phù hợp với nhu cầu của bé và nhận hỗ trợ khi cần.”
- Mua sắm: Chó, Mèo, Hamster, Thương hiệu, Combo, Ưu đãi.
- Hỗ trợ: Hướng dẫn mua hàng, tra cứu đơn, giao hàng, đổi trả, thanh toán, FAQ.
- Về cửa hàng: Giới thiệu, liên hệ, điều khoản và bảo mật.
- Thông tin doanh nghiệp: [TEN_PHAP_LY], [MA_SO_DOANH_NGHIEP_NEU_CO], [DIA_CHI], [HOTLINE], [EMAIL].
- Liên kết mạng xã hội thực tế: [FACEBOOK_URL], [ZALO_URL], [TIKTOK_URL].
- Đăng ký nhận tin: “Nhận thông tin sản phẩm mới và ưu đãi từ cửa hàng.” Nút: Đăng ký. Có thông báo về quyền từ chối nhận email.
- Chỉ hiển thị logo thanh toán, chứng nhận hoặc biểu tượng quản lý nhà nước khi thực sự phù hợp và được xác minh.

### 7. Homepage — nội dung dùng trực tiếp

| Thứ tự | Section | Copy / nội dung | Hành động |
|---|---|---|---|
| 1 | Hero | **Mỗi bé một thế giới, mỗi món một niềm vui.** Khám phá thức ăn, đồ chơi và phụ kiện cho chó, mèo và hamster. | Mua sắm ngay |
| 2 | Mua theo thú cưng | **Bạn đang chăm bé nào?** Chọn chó, mèo hoặc hamster để tìm đúng đồ dùng. | Mua cho chó / Mua cho mèo / Mua cho hamster |
| 3 | Danh mục phổ biến | Thức ăn · Vệ sinh · Đồ chơi · Phụ kiện · Chỗ ở | Xem danh mục |
| 4 | Sản phẩm nổi bật | Những lựa chọn đáng khám phá cho việc chăm sóc hằng ngày. | Xem tất cả |
| 5 | Hàng mới | Khám phá những sản phẩm vừa được cập nhật tại cửa hàng. | Xem hàng mới |
| 6 | Sản phẩm mua thường xuyên | Thức ăn, cát vệ sinh và vật liệu lót chuồng. | Mua thêm |
| 7 | Combo theo nhu cầu | Chuẩn bị đồ dùng cho bé mới về nhà hoặc mua gọn những món thường dùng. | Xem combo |
| 8 | Thương hiệu | Tìm sản phẩm theo nhãn hiệu bạn quan tâm. | Xem thương hiệu |
| 9 | Cẩm nang | Từ bữa ăn đến không gian sống: tìm hiểu cách lựa chọn đồ dùng phù hợp. | Đọc bài viết |
| 10 | Hỗ trợ | Bạn chưa biết chọn loại nào? Hãy gửi câu hỏi cho cửa hàng. | Liên hệ hỗ trợ |

**Quy tắc hiển thị:** chỉ hiện ưu đãi, bán chạy, hàng mới hoặc thương hiệu khi có dữ liệu thật. Nếu chưa có lịch sử bán hàng, dùng “Sản phẩm nổi bật” thay cho “Bán chạy nhất”. Không đặt giá trị giảm giá mặc định, không dùng số đánh giá giả.

### 8. Product taxonomy

#### 8.1. Chó — /cho

Intro: “Tìm những món thiết yếu cho cún: từ bữa ăn, vận động, vệ sinh đến giấc ngủ và những chuyến đi.”

| Nhóm | Danh mục con / ví dụ |
|---|---|
| Thức ăn | Hạt; đồ ăn ướt/pate; thức ăn theo giai đoạn sống; thức ăn bổ trợ theo nhãn |
| Snack và thưởng | Bánh thưởng; thịt sấy; xương gặm phù hợp |
| Ăn uống | Bát ăn; bát chậm; bình nước; đế bát; dụng cụ đựng thức ăn |
| Vệ sinh | Tấm lót; khay vệ sinh; túi nhặt chất thải; dụng cụ vệ sinh |
| Chăm sóc | Sữa tắm; khăn; lược; kìm cắt móng; dụng cụ chăm sóc răng miệng |
| Đồ chơi | Bóng; dây kéo; đồ chơi gặm; đồ chơi tương tác; đồ chơi giải đố |
| Dắt đi và phụ kiện | Vòng cổ; dây dắt; yếm; thẻ tên; áo theo kích cỡ |
| Chỗ ở và vận chuyển | Nệm; giường; nhà; chuồng; cổng chắn; túi vận chuyển |
| Huấn luyện | Túi thưởng; clicker; dụng cụ hỗ trợ huấn luyện |

Bộ lọc đặc thù: kích cỡ chó, giai đoạn sống, khối lượng, vị, thành phần, kích thước cơ thể phù hợp (theo loại sản phẩm).

#### 8.2. Mèo — /meo

Intro: “Tạo một góc sống thoải mái cho mèo với thức ăn, vật dụng vệ sinh, đồ chơi và phụ kiện dành riêng cho bé.”

| Nhóm | Danh mục con / ví dụ |
|---|---|
| Thức ăn | Hạt; pate; thức ăn theo giai đoạn sống; thức ăn bổ trợ theo nhãn |
| Snack và thưởng | Súp thưởng; bánh thưởng; thịt sấy |
| Cát và vệ sinh | Cát vón; cát đậu nành; cát giấy; cát khác theo chất liệu; khay; xẻng; thảm hứng cát |
| Ăn uống | Bát; máy cho ăn; khay ăn; đài nước; lõi lọc tương thích |
| Chăm sóc | Lược; kìm móng; khăn; sản phẩm vệ sinh chuyên dụng |
| Vận động và cào móng | Trụ cào; bàn cào; nhà cây; cần câu; bóng; đồ chơi tương tác |
| Chỗ nghỉ | Đệm; ổ ngủ; nhà trú; võng phù hợp |
| Phụ kiện và di chuyển | Vòng cổ an toàn; thẻ tên; túi hoặc lồng vận chuyển |

Bộ lọc đặc thù: giai đoạn sống, vị, khối lượng, chất liệu cát, dung tích, kích thước khay, kích thước phụ kiện.

#### 8.3. Hamster — /hamster

Intro: “Khám phá những món đồ nhỏ cho thế giới của hamster: thức ăn, vật liệu lót, nơi trú và đồ chơi làm phong phú môi trường sống.”

| Nhóm | Danh mục con / ví dụ |
|---|---|
| Thức ăn | Thức ăn hỗn hợp; thức ăn viên; snack phù hợp theo nhãn |
| Môi trường sống | Chuồng/không gian nuôi; màn/lưới thông khí phù hợp; vách và phụ kiện bố trí |
| Lót chuồng | Vật liệu lót giấy; vật liệu lót phù hợp khác (theo thông tin nhà sản xuất) |
| Cát tắm/chăm sóc | Cát tắm dành cho hamster; khay cát; dụng cụ dọn vệ sinh |
| Nhà trú | Nhà gỗ, nhà gốm và nhà nhiều ngăn có thông số rõ ràng |
| Vận động và làm phong phú | Bánh chạy mặt liền; ống chui; khu đào bới; đồ gặm; đồ chơi tìm thức ăn |
| Ăn uống | Bát thức ăn; bình nước; phụ kiện gắn bình nước |
| Di chuyển | Hộp vận chuyển thông thoáng và phù hợp |
| Combo | Bộ thiết yếu cho người mới nuôi; bộ vật liệu lót và cát tắm |

Bộ lọc đặc thù: loại hamster phù hợp theo dữ liệu sản phẩm, diện tích sàn, kích thước, chất liệu, dung tích, độ thông thoáng, đường kính bánh chạy.
**Lưu ý biên tập:** không mặc nhiên coi mọi món đồ từ website tham chiếu đều phù hợp hoặc an toàn; kiểm tra kỹ kích thước, vật liệu, thông gió và khuyến nghị phúc lợi động vật trước khi đưa hàng lên bán. Không ưu tiên bóng chạy kín, đồ chơi có khe gây kẹt chân hoặc chuồng quá nhỏ chỉ vì đối thủ đang bán.

### 9. Danh sách sản phẩm (PLP)

**Các thành phần nội dung**

- Breadcrumb: Trang chủ > [Loài] > [Danh mục].
- Tiêu đề danh mục và đoạn giới thiệu ngắn.
- Tổng kết quả theo dữ liệu.
- Các nhóm con dưới dạng đường dẫn.
- Bộ lọc: giá, thương hiệu, khoảng kích thước, trạng thái còn hàng; bộ lọc chuyên biệt theo taxonomy.
- Sắp xếp: liên quan, mới nhất, giá tăng/giảm; bán chạy và được đánh giá cao chỉ khi có dữ liệu.
- Xóa bộ lọc, phân trang/tải thêm.
- Empty state: “Chưa tìm thấy sản phẩm phù hợp. Hãy thử bỏ bớt bộ lọc hoặc tìm bằng từ khóa khác.”

**Product card**

- Ảnh đại diện, tên sản phẩm, hãng, quy cách/biến thể, giá theo đúng variant.
- Giá gốc và % giảm chỉ có khi chính sách khuyến mãi hợp lệ.
- Nhãn hàng mới/đang ưu đãi/còn hàng nếu được hệ thống xác định.
- Điểm đánh giá và số lượt đánh giá nếu có dữ liệu thật.
- CTA: “Thêm vào giỏ” với SKU xác định; “Chọn loại” khi cần chọn biến thể; “Hết hàng” khi không còn tồn.

### 10. Product detail page (PDP)

1. Breadcrumb.
2. Thư viện ảnh thật của sản phẩm; bao bì, mặt sau, chi tiết tương thích/kích thước.
3. Tên, thương hiệu, mã SKU, trạng thái hàng, đánh giá.
4. Giá bán theo biến thể; giá trên kg hoặc đơn vị nếu thích hợp.
5. Chọn quy cách, kích thước, màu, vị (nếu có) và số lượng.
6. CTA “Thêm vào giỏ hàng” và “Mua ngay”.
7. Dự kiến giao hàng chỉ sau khi xác định địa chỉ/khu vực.
8. Mô tả ngắn: công dụng và điểm khác biệt có căn cứ.
9. Thông số: đối tượng, vật liệu/thành phần, kích thước, khối lượng, xuất xứ, nhà sản xuất.
10. Cách sử dụng, bảo quản và lưu ý an toàn theo nhãn/hướng dẫn xác thực.
11. Với thực phẩm: thành phần, thông tin dinh dưỡng trên nhãn, quy cách, hạn dùng/lô (nếu cần), khẩu phần tham chiếu từ nhà sản xuất.
12. Với đồ chơi, chuồng, phụ kiện: kích thước thực tế, tương thích, cảnh báo sử dụng, hướng dẫn vệ sinh.
13. Chính sách áp dụng và liên kết hỗ trợ.
14. Đánh giá thật của người mua; nếu trống: “Chưa có đánh giá cho sản phẩm này.”
15. Sản phẩm liên quan / sản phẩm dùng cùng (nếu thực sự phù hợp).

**Template nhập nội dung sản phẩm**

~~~yaml
name: "[Tên sản phẩm]"
slug: "[ten-san-pham]"
species: ["dog"] # dog | cat | hamster; nhiều loài chỉ khi xác thực
category: "[category_slug]"
brand: "[Thương hiệu]"
short_description: "[Mô tả 1–2 câu]"
description: "[Chi tiết nguyên bản hoặc nội dung được cấp quyền]"
attributes:
  compatible_with: "[Đối tượng phù hợp]"
  ingredients_or_material: "[Thành phần/chất liệu]"
  origin: "[Xuất xứ xác minh được]"
  usage: "[Hướng dẫn]"
  precautions: "[Lưu ý]"
variants:
  - sku: "[SKU]"
    size: "[Kích cỡ hoặc quy cách]"
    price_vnd: null
    compare_at_price_vnd: null
    stock_quantity: null
images: []
reviews_count: 0
rating: null
is_featured: false
is_published: false
~~~

### 11. Seed content — sản phẩm minh họa (không phải hàng đang bán)

Dùng để xây dựng UI hoặc database demo. Thay tên, thương hiệu, ảnh, giá, thông số và tồn kho bằng dữ liệu hàng thật trước khi xuất bản. Không sao chép ảnh hoặc mô tả của đối thủ.

| Species | SKU demo | Tên sản phẩm mẫu | Nhóm | Thuộc tính chính cần điền |
|---|---|---|---|---|
| dog | DOG-001 | Thức ăn hạt cho chó trưởng thành | Thức ăn | Khối lượng, thành phần, giai đoạn sống |
| dog | DOG-002 | Pate cho chó | Thức ăn | Vị, trọng lượng |
| dog | DOG-003 | Bánh thưởng cho chó | Snack | Thành phần, khối lượng |
| dog | DOG-004 | Bát ăn chậm | Ăn uống | Chất liệu, kích thước |
| dog | DOG-005 | Dây dắt có tay cầm | Phụ kiện | Chiều dài, tải trọng phù hợp |
| dog | DOG-006 | Yếm đi dạo điều chỉnh được | Phụ kiện | Vòng ngực, vòng cổ |
| dog | DOG-007 | Đệm nằm có vỏ tháo rời | Chỗ ở | Kích thước, hướng dẫn giặt |
| dog | DOG-008 | Đồ chơi dây kéo | Đồ chơi | Kích thước, vật liệu |
| dog | DOG-009 | Tấm lót vệ sinh | Vệ sinh | Kích thước, số tấm |
| dog | DOG-010 | Lược chải lông | Chăm sóc | Loại lông phù hợp |
| cat | CAT-001 | Thức ăn hạt cho mèo trưởng thành | Thức ăn | Khối lượng, thành phần |
| cat | CAT-002 | Pate cho mèo vị cá | Thức ăn | Vị, quy cách |
| cat | CAT-003 | Súp thưởng cho mèo | Snack | Vị, số gói |
| cat | CAT-004 | Cát đậu nành | Vệ sinh | Dung tích, chất liệu |
| cat | CAT-005 | Khay cát có thành cao | Vệ sinh | Kích thước, chất liệu |
| cat | CAT-006 | Xẻng xúc cát | Vệ sinh | Kích thước mắt lưới |
| cat | CAT-007 | Trụ cào móng | Đồ chơi | Chiều cao, vật liệu, đế |
| cat | CAT-008 | Cần câu đồ chơi | Đồ chơi | Vật liệu, chiều dài |
| cat | CAT-009 | Đài nước cho mèo | Ăn uống | Dung tích, lõi lọc, nguồn điện |
| cat | CAT-010 | Túi vận chuyển mèo | Di chuyển | Kích thước, thông khí |
| hamster | HAM-001 | Thức ăn hỗn hợp cho hamster | Thức ăn | Thành phần, khối lượng, đối tượng |
| hamster | HAM-002 | Thức ăn viên dành cho hamster | Thức ăn | Thành phần, quy cách |
| hamster | HAM-003 | Vật liệu lót giấy | Lót chuồng | Dung tích, thành phần, độ bụi nếu có kiểm nghiệm |
| hamster | HAM-004 | Cát tắm hamster | Chăm sóc | Thành phần, hướng dẫn |
| hamster | HAM-005 | Chuồng nuôi thông thoáng | Môi trường sống | Diện tích sàn, kích thước, thông khí |
| hamster | HAM-006 | Bánh chạy mặt liền | Vận động | Đường kính, chất liệu |
| hamster | HAM-007 | Nhà trú nhiều ngăn | Nhà trú | Kích thước, lối vào |
| hamster | HAM-008 | Ống chui | Vận động | Đường kính trong, vật liệu |
| hamster | HAM-009 | Bình nước gắn chuồng | Ăn uống | Dung tích, kiểu gá |
| hamster | HAM-010 | Bát ăn bằng gốm | Ăn uống | Đường kính, chất liệu |

### 12. Collections và combo

| Tên bộ | Thành phần gợi ý | Mô tả |
|---|---|---|
| Cún mới về nhà | Bát ăn, dây dắt/yếm phù hợp, đệm, vật dụng vệ sinh | Những món cơ bản để chuẩn bị không gian sinh hoạt của cún. |
| Góc nhỏ cho mèo | Khay cát, cát phù hợp, xẻng, bát, bàn cào | Sắp xếp góc vệ sinh và sinh hoạt trước khi đón mèo. |
| Nhà mới cho hamster | Không gian nuôi đạt tiêu chí phù hợp, lót chuồng, nhà trú, bánh chạy, bát và bình nước | Bộ thiết yếu để bố trí môi trường sống; từng món cần được kiểm tra kích thước và tính tương thích. |
| Mua thêm đồ tiêu hao | Thức ăn, cát hoặc vật liệu lót phù hợp | Tập hợp những sản phẩm thường xuyên cần bổ sung. |

Mỗi combo có ảnh, danh sách SKU/variant thật, giá từng món và giá bộ nếu có ưu đãi, tình trạng tồn, quy tắc thay thế. Không bán bundle nếu thiếu thành phần bắt buộc hoặc biến thể không tương thích.

### 13. Tìm kiếm và giỏ hàng

- Placeholder: “Tìm sản phẩm, nhãn hiệu hoặc loại thú cưng”.
- Gợi ý từ khóa: hạt chó, pate mèo, cát mèo, lót chuồng hamster, bánh chạy.
- Kết quả hiển thị tên/ảnh/giá/danh mục. Hỗ trợ tìm không dấu ở phiên bản triển khai.
- Giỏ hàng: từng dòng SKU, ảnh, lựa chọn, giá đơn vị, số lượng, thành tiền, xóa; tổng tạm tính; mã ưu đãi nếu có; phí vận chuyển dự kiến/được tính sau.
- Trạng thái giỏ trống: “Giỏ hàng chưa có sản phẩm. Khám phá những món đồ dành cho bé nhé!” → Tiếp tục mua sắm.
- Nếu hàng hết hoặc giá thay đổi, báo rõ trước khi khách xác nhận đơn.

### 14. Checkout, xác nhận và trạng thái đơn

Thông tin cần nhập: họ tên, số điện thoại, email nếu cần, địa chỉ nhận, ghi chú giao hàng; không hỏi thông tin thú cưng không cần thiết.

- Phương thức giao nhận: chỉ các phương thức thực sự hỗ trợ.
- Thanh toán: chỉ hiện COD/chuyển khoản/cổng thanh toán đã được doanh nghiệp cấu hình; không lưu thông tin thẻ trực tiếp.
- Tóm tắt: sản phẩm, biến thể, tổng tiền hàng, giảm giá, phí giao, tổng thanh toán.
- Nút: “Xác nhận đặt hàng”.
- Xác nhận: “Cảm ơn bạn đã đặt hàng! Mã đơn hàng của bạn là [MA_DON]. Bạn có thể theo dõi tình trạng đơn tại đây.”
- Trạng thái dự kiến: chờ xác nhận, đã xác nhận, đang chuẩn bị, đang giao, giao thành công, đã hủy, đang xử lý đổi trả.
- Lỗi: “Chưa thể hoàn tất đơn hàng. Vui lòng kiểm tra thông tin hoặc thử lại.” Không hiển thị đặt hàng thành công nếu chưa được hệ thống xác nhận.

### 15. Cẩm nang / blog

| Chủ đề | Tiêu đề đề xuất | Ý chính |
|---|---|---|
| Chó | Checklist đồ dùng khi đón cún về nhà | Ăn uống, ngủ nghỉ, vệ sinh, dắt đi |
| Chó | Cách đo vòng ngực để chọn yếm | Đo theo hướng dẫn hãng; bảng size; điều chỉnh |
| Chó | Chọn đồ chơi dựa trên kích thước và thói quen | Chất liệu, độ bền, giám sát, thay đồ hỏng |
| Mèo | So sánh các loại cát vệ sinh theo nhu cầu | Chất liệu, mùi, độ bụi, vệ sinh, khả năng thích nghi |
| Mèo | Chuẩn bị góc sinh hoạt cho mèo mới về nhà | Chỗ yên tĩnh, khay cát, nước, nơi cào móng |
| Mèo | Chọn khay cát và phụ kiện vệ sinh | Kích thước, vị trí, dễ vệ sinh |
| Hamster | Checklist chuẩn bị nơi ở cho hamster | Không gian, lót, nơi trú, vận động, ăn uống |
| Hamster | Đọc thông số bánh chạy trước khi mua | Đường kính, bề mặt, độ ổn định và tương thích |
| Hamster | Chọn vật liệu lót và cát tắm | Đọc thành phần; kiểm tra độ bụi/chất liệu và khuyến nghị đáng tin cậy |

Mỗi bài nên có tiêu đề, ảnh có quyền sử dụng, đoạn mở đầu, hướng dẫn theo chủ đề, liên kết danh mục liên quan và nguồn tham khảo. Nội dung sức khỏe và phúc lợi cần được kiểm tra bởi nguồn chuyên môn; không chẩn đoán bệnh hay gợi ý thuốc tùy tiện.

### 16. Trang giới thiệu, liên hệ và FAQ

**Giới thiệu**

“[TEN_THUONG_HIEU] được xây dựng để giúp người nuôi chó, mèo và hamster tìm đồ dùng phù hợp một cách thuận tiện. Chúng tôi phân loại sản phẩm theo từng loại thú cưng, cung cấp thông tin quy cách rõ ràng và hỗ trợ bạn khi cần lựa chọn.”

Chỉ bổ sung câu chuyện thành lập, năm thành lập, nguồn gốc sản phẩm, chứng nhận và cam kết thực tế sau khi được chủ cửa hàng xác nhận.

**Liên hệ**

“Bạn cần hỏi về sản phẩm, quy cách hoặc đơn hàng? Hãy liên hệ với chúng tôi qua các kênh bên dưới.”
- Hotline: [HOTLINE]
- Email: [EMAIL]
- Zalo: [ZALO]
- Địa chỉ: [DIA_CHI]
- Thời gian hỗ trợ: [GIO_HOAT_DONG]
- Form: Họ tên, email/điện thoại, chủ đề, nội dung. Nút “Gửi yêu cầu”.
- Phản hồi: “Yêu cầu của bạn đã được tiếp nhận.” Chỉ xuất hiện khi gửi thành công.

| FAQ | Trả lời dự kiến |
|---|---|
| Làm sao chọn sản phẩm phù hợp với thú cưng? | Chọn loài, lọc theo kích thước/độ tuổi nếu có, kiểm tra thông tin tương thích và liên hệ cửa hàng khi chưa chắc chắn. |
| Làm sao đặt hàng? | Chọn biến thể, thêm vào giỏ, nhập thông tin nhận hàng và xác nhận đơn. |
| Có giao hàng đến khu vực của tôi không? | Kiểm tra khu vực và phí giao tại trang thanh toán; phạm vi thực tế: [PHAM_VI_GIAO_HANG]. |
| Tôi có thể thanh toán bằng cách nào? | [PHUONG_THUC_THANH_TOAN_THUC_TE]. |
| Tôi muốn đổi hoặc trả sản phẩm? | Xem điều kiện và thời hạn tại chính sách đổi trả: [DIEU_KIEN_DOI_TRA]. |
| Tôi theo dõi đơn hàng như thế nào? | Mở trang tra cứu đơn và nhập thông tin xác minh đơn theo hướng dẫn. |
| Sản phẩm hết hàng khi nào có lại? | Liên hệ cửa hàng hoặc đăng ký nhận thông báo nếu chức năng đã có. |
| Có bán thú cưng sống không? | Website tập trung vào đồ dùng, thức ăn và phụ kiện; không bán động vật sống. |

### 17. Chính sách — cần chủ cửa hàng điền trước khi mở bán

| Trang | Các trường nội dung bắt buộc xác định |
|---|---|
| Giao hàng | Khu vực; đối tác; cước phí; thời gian ước tính; hàng cồng kềnh; xử lý giao thất bại |
| Đổi trả | Thời hạn; điều kiện còn nguyên/đã mở; lỗi, thiếu hàng; nhóm không đổi trả nếu phù hợp; quy trình và chi phí |
| Thanh toán | Phương thức thật; thời điểm thu tiền; cách xử lý giao dịch thất bại/hoàn tiền |
| Bảo mật | Mục đích thu thập; dữ liệu; phạm vi chia sẻ; lưu trữ; quyền khách; liên hệ |
| Điều khoản | Bên bán; xác nhận đơn; giá và tồn hàng; hủy đơn; khiếu nại; giới hạn phù hợp |

Các mục này là khung biên tập, không phải chính sách pháp lý đã hoàn thiện. Rà soát quy định hiện hành tại Việt Nam trước khi vận hành và công bố.

### 18. SEO và nội dung kỹ thuật

| Trang | Meta title gợi ý | Meta description gợi ý |
|---|---|---|
| Trang chủ | Đồ dùng cho chó, mèo và hamster \| [TEN_THUONG_HIEU] | Tìm thức ăn, vật dụng vệ sinh, đồ chơi và phụ kiện theo từng loại thú cưng. |
| Chó | Thức ăn và đồ dùng cho chó \| [TEN_THUONG_HIEU] | Khám phá các nhóm thức ăn, phụ kiện đi dạo, đồ chơi và vật dụng chăm sóc cho chó. |
| Mèo | Thức ăn, cát và phụ kiện cho mèo \| [TEN_THUONG_HIEU] | Tìm đồ dùng phục vụ bữa ăn, vệ sinh, vận động và không gian nghỉ ngơi của mèo. |
| Hamster | Thức ăn, chuồng và đồ dùng hamster \| [TEN_THUONG_HIEU] | Khám phá thức ăn, vật liệu lót, nhà trú và đồ chơi theo nhu cầu của hamster. |
| Sản phẩm | [TEN_SAN_PHAM] \| [TEN_THUONG_HIEU] | [Mô tả chính xác công dụng và quy cách] |
| Blog | Cẩm nang đồ dùng thú cưng \| [TEN_THUONG_HIEU] | Tìm hiểu cách chọn và sử dụng vật dụng cho chó, mèo và hamster. |

- URL không dấu, chữ thường, ổn định.
- H1 duy nhất mỗi trang; heading đúng cấp; alt text mô tả sản phẩm thật.
- Dữ liệu có cấu trúc Product/Offer, BreadcrumbList và Organization khi có dữ liệu phù hợp; không tạo AggregateRating giả.
- Ảnh: dùng ảnh sản phẩm tự chụp, được hãng cấp quyền hoặc ảnh minh họa hợp lệ và đánh dấu rõ. Không lấy logo/ảnh đối thủ để gắn vào cửa hàng.

### 19. Phạm vi xây dựng

**MVP:** trang chủ, 3 trang loài, danh mục con, tìm kiếm, lọc, PDP, giỏ hàng, checkout, xác nhận và theo dõi đơn, liên hệ, FAQ, chính sách; quản trị sản phẩm/variant/tồn kho/đơn hàng cơ bản.

**Giai đoạn mở rộng:** tài khoản và mua lại nhanh, đánh giá xác thực, yêu thích, voucher, bundle có quy tắc tồn kho, cẩm nang, nhắc mua lại theo lựa chọn người dùng. Giao định kỳ chỉ khi đã xác nhận quy trình giao, thanh toán và hủy gói.

**Không tự thêm vào MVP:** bán thú cưng sống, bán thuốc kê đơn, tư vấn thú y, spa, khách sạn, dịch vụ chăm sóc hay chương trình thành viên khi doanh nghiệp chưa có năng lực/điều kiện triển khai.

### 20. Checklist dữ liệu trước khi xuất bản

- [ ] Tên và nhận diện thương hiệu, thông tin pháp lý, thông tin liên hệ.
- [ ] Danh sách sản phẩm thực tế, tên hãng, SKU và barcode nếu dùng.
- [ ] Biến thể, hình ảnh, giá, giá ưu đãi, tồn kho thực.
- [ ] Hướng dẫn và thông số phù hợp theo loài, nguồn thông tin từ nhãn/hãng.
- [ ] Chính sách giao hàng, đổi trả, thanh toán đã xác nhận.
- [ ] Nội dung FAQ, quyền riêng tư, điều khoản.
- [ ] Thay toàn bộ placeholder và xóa danh mục/section chưa có dữ liệu.
- [ ] Quyền sử dụng ảnh, nội dung, logo, đánh giá được xác minh.
- [ ] Kiểm thử giao dịch và tình trạng lỗi trước khi công bố.

---


