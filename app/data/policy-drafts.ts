/**
 * Starting points for the owner, describing how this website works.
 * Anything in [brackets] is the owner's decision. The shop cannot open while brackets remain.
 */
export const policyDrafts: Record<string, Record<string, string>> = {
  "/chinh-sach/giao-hang": {
    "Khu vực giao hàng": "Cửa hàng giao đến [các tỉnh, thành phố nhận giao].",
    "Đơn vị vận chuyển": "Đơn được giao qua [tên đơn vị vận chuyển]. Mã vận đơn hiện trên trang đơn hàng sau khi hàng được gửi đi.",
    "Cước phí": "Phí giao hàng hiện ở trang thanh toán sau khi bạn chọn tỉnh, thành phố và trước khi bạn xác nhận đặt hàng.",
    "Thời gian ước tính": "Đơn được chuẩn bị trong [số ngày] sau khi xác nhận. Thời gian giao khoảng [số ngày], tùy khu vực.",
    "Hàng cồng kềnh": "Với chuồng, nhà cây và các món lớn: [cách tính phí hoặc hẹn giao].",
    "Khi giao không thành công": "Nếu không liên lạc được với người nhận, đơn vị vận chuyển sẽ giao lại [số lần]. Sau đó hàng được chuyển về và cửa hàng liên hệ với bạn để [giao lại hoặc hoàn tiền].",
  },
  "/chinh-sach/doi-tra": {
    "Thời hạn đổi trả": "Bạn có thể yêu cầu đổi trả trong [số ngày] kể từ ngày nhận hàng.",
    "Điều kiện hàng còn nguyên hoặc đã mở": "Hàng còn nguyên bao bì: [điều kiện]. Hàng đã mở: [điều kiện].",
    "Hàng lỗi hoặc giao thiếu": "Nếu hàng lỗi, hỏng hoặc thiếu, hãy gửi ảnh và mã đơn qua trang Liên hệ trong [số ngày]. Cửa hàng sẽ [đổi hàng hoặc hoàn tiền] và chịu phí vận chuyển.",
    "Nhóm hàng không đổi trả": "[Các nhóm hàng không nhận đổi trả, ví dụ thức ăn đã mở].",
    "Quy trình và chi phí": "Gửi yêu cầu kèm mã đơn qua trang Liên hệ. Cửa hàng phản hồi trong [thời gian]. Phí gửi trả khi đổi theo nhu cầu: [ai chi trả].",
  },
  "/chinh-sach/thanh-toan": {
    "Phương thức thanh toán": "Chuyển khoản ngân hàng bằng mã QR. Khi cửa hàng bật thanh toán khi nhận hàng, lựa chọn này hiện ở trang thanh toán.",
    "Thời điểm thu tiền": "Với chuyển khoản, đơn được xác nhận khi cửa hàng nhận đủ tiền. Đơn chưa chuyển khoản sẽ tự hủy sau 24 giờ.",
    "Giao dịch thất bại": "Nếu đã chuyển tiền mà đơn chưa được xác nhận, hãy gửi mã đơn và ảnh giao dịch qua trang Liên hệ. Cửa hàng sẽ đối chiếu với tài khoản nhận tiền.",
    "Hoàn tiền": "Tiền được hoàn bằng chuyển khoản trong [số ngày] sau khi cửa hàng xác nhận yêu cầu hoàn.",
  },
  "/chinh-sach/bao-mat": {
    "Mục đích thu thập": "Thông tin được dùng để xử lý và giao đơn, hỗ trợ sau bán và quản lý tài khoản. Email nhận tin chỉ được dùng khi bạn đăng ký.",
    "Dữ liệu được thu thập": "Họ tên, số điện thoại, email, địa chỉ giao hàng, lịch sử đơn hàng, đánh giá và tin nhắn bạn gửi. Khi đăng nhập bằng Google, cửa hàng nhận tên và email của bạn. Website không thu thập số thẻ hoặc mật khẩu ngân hàng.",
    "Phạm vi chia sẻ": "Tên, số điện thoại và địa chỉ được chuyển cho đơn vị vận chuyển để giao hàng. Dữ liệu website được lưu trên máy chủ của Vercel và Neon tại Singapore. [Các bên khác, nếu có, hoặc xóa câu này].",
    "Thời gian lưu trữ": "Thông tin đơn hàng được lưu trong [thời gian] theo yêu cầu kế toán và hỗ trợ sau bán. Thông tin tài khoản được lưu đến khi bạn yêu cầu xóa.",
    "Quyền của khách hàng": "Bạn có thể xem và sửa thông tin trong trang Tài khoản, hoặc liên hệ cửa hàng để yêu cầu cung cấp, sửa, xóa dữ liệu và rút lại sự đồng ý.",
    "Liên hệ về dữ liệu cá nhân": "[Tên người phụ trách, điện thoại hoặc email].",
  },
  "/dieu-khoan": {
    "Bên bán": "[Tên cá nhân, hộ kinh doanh hoặc doanh nghiệp], mã số [mã số thuế hoặc đăng ký kinh doanh], địa chỉ [địa chỉ].",
    "Xác nhận đơn hàng": "Đơn được ghi nhận khi bạn nhận mã đơn. Đơn chuyển khoản được xác nhận khi cửa hàng nhận đủ tiền. Đơn thanh toán khi nhận hàng được xác nhận sau khi cửa hàng kiểm tra.",
    "Giá và tồn hàng": "Giá áp dụng là giá hiện ở trang thanh toán lúc bạn đặt hàng. Nếu có sai sót về giá hoặc tồn kho, cửa hàng sẽ liên hệ để bạn chọn điều chỉnh hoặc hủy đơn và nhận lại tiền.",
    "Hủy đơn": "Bạn có thể tự hủy trên trang đơn hàng khi đơn chưa thanh toán và chưa được xác nhận. Sau đó, hãy liên hệ cửa hàng: [điều kiện hủy].",
    "Khiếu nại": "Gửi khiếu nại kèm mã đơn qua trang Liên hệ hoặc hotline. Cửa hàng phản hồi trong [thời gian].",
    "Giới hạn trách nhiệm": "Hãy dùng sản phẩm theo hướng dẫn trên nhãn. Thông tin trên website không thay cho tư vấn thú y. Điều khoản này không làm giảm quyền của người tiêu dùng theo pháp luật.",
  },
};

/** Written, with no [brackets] left to fill in. */
export const isFinished = (text: string | undefined): text is string => !!text && !/\[[^\]]*\]/.test(text);
