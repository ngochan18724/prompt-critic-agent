const PromptBuilder = (() => {
  const STRICT_RULES = [
    "TUYỆT ĐỐI KHÔNG khen xã giao, KHÔNG nịnh, KHÔNG viết lời mở đầu/kết thúc sáo rỗng.",
    "Đánh giá thẳng thắn, thực tế, soi lỗi kỹ thuật và chỉ ra những chỗ đang giống 'đồ án môn học / làm cho chạy được nhưng chưa đạt chuẩn đi làm'.",
    "Nếu thông tin nào không có trong dữ liệu cung cấp, ghi rõ 'Chưa có dữ liệu để xác nhận', KHÔNG tự bịa số liệu, tên file, kết quả test hay kinh nghiệm."
  ].join("\n- ");

  function build({ jd, project, companyType, stageMode, routing }) {
    const headerBlock = [
      `Đóng vai Hiring Manager và Senior Tech Lead khó tính tại **${companyType}** đang tuyển dụng theo JD bên dưới.`,
      "Mục tiêu: Đánh giá mức độ sẵn sàng đi làm (Job-readiness) và độ khớp JD của dự án/CV để tôi sửa lại trước khi nộp hồ sơ.",
      "Quy tắc bắt buộc:\n- " + STRICT_RULES
    ].join("\n\n");

    const dataBlock = [
      "### DỮ LIỆU ĐẦU VÀO",
      `**JD:**\n${jd.trim() || "[Chưa dán JD]"}`,
      `**DỰ ÁN / CV / CODE:**\n${project.trim() || "[Chưa dán thông tin dự án/CV]"}`,
      `(Ghi chú sơ bộ từ bộ đếm JS: khớp ~${routing.overlap.ratio}% từ khóa nổi bật của JD; từ khóa chưa thấy xuất hiện trong phần mô tả dự án: ${routing.overlap.missing.join(", ") || "không có"} — chỉ dùng để tham khảo, không kết luận thay cho đọc ngữ cảnh.)`
    ].join("\n\n");

    const tasksByMode = {
      step1: [
        "### NHIỆM VỤ VÒNG 1 (CHƯA CẦN SỬA CODE HAY VIẾT CV VỘI):",
        "1. Bảng đối chiếu: Yêu cầu cốt lõi của JD vs. Hiện trạng dự án/CV (Đạt / Một phần / Thiếu / Chưa rõ).",
        "2. Chấm điểm thực tế (thang 10, ví dụ 6.0/10) cho Job-fit & Production-readiness; nêu rõ điểm mạnh, điểm yếu và dấu hiệu 'đồ án/làm cho chạy được'.",
        "3. Liệt kê tối đa 5 lỗ hổng nghiêm trọng nhất về kiến trúc, kỹ thuật hoặc mức độ khớp JD, sau đó hỏi tôi cần cung cấp thêm file/đoạn code/số liệu nào để soi sâu ở vòng sau."
      ].join("\n"),

      step2: [
        "### NHIỆM VỤ VÒNG 2 (SOI LỖI & KẾ HOẠCH BỎ - SỬA - THÊM):",
        "1. Soi lỗi chi tiết theo từng phần/module/logic (hardcode, thiếu xử lý lỗi/ngoại lệ, tối ưu kém, khó bảo trì, thiếu kiểm chứng).",
        "2. BỎ gì: Liệt kê những phần rườm rà, dư thừa hoặc dễ lộ điểm yếu cần bỏ/tách ra.",
        "3. SỬA gì: Chỉ rõ phần nào cần sửa và sửa theo hướng nào (kèm ví dụ code/cấu trúc cải tiến nếu có đủ dữ liệu).",
        "4. THÊM gì: Đề xuất 2–3 nâng cấp thực tế, làm được nhanh nhưng tăng giá trị rõ rệt cho vị trí trong JD."
      ].join("\n"),

      step3: [
        "### NHIỆM VỤ VÒNG 3 (GHI CHÉP THỰC NGHIỆM, README & CV):",
        "1. Ghi chép bổ sung: Tôi cần đo thông số nào, lưu log/kết quả test nào và ghi chú kỹ thuật ra sao để có bằng chứng thực tế?",
        "2. Khung README.md: Đề xuất cấu trúc README rõ ràng, đánh dấu `[Cần đo/điền số thật]` ở mọi chỉ số chưa có.",
        "3. Viết 3–4 bullet mô tả dự án cho CV sát JD (Hành động + Công nghệ/Phương pháp + Kết quả), đánh dấu `[Cần số liệu thật]` nếu chưa có số đo được xác nhận."
      ].join("\n"),

      step4: [
        "### NHIỆM VỤ VÒNG 4 (PHỎNG VẤN THỬ XOÁY VÀO ĐIỂM YẾU):",
        "1. Đặt 4 câu hỏi kỹ thuật hóc búa nhất xoáy thẳng vào lỗ hổng, giới hạn và các điểm nâng cấp của dự án.",
        "2. Với mỗi câu, gợi ý cách trả lời trung thực, thừa nhận giới hạn hợp lý và nêu hướng xử lý khi mở rộng."
      ].join("\n"),

      full: [
        "### NHIỆM VỤ ĐÁNH GIÁ TOÀN DIỆN:",
        "1. Bảng đối chiếu nhanh: Yêu cầu cốt lõi JD vs. Hiện trạng dự án/CV.",
        "2. Chấm điểm thực tế (thang 10) + lý do điểm số & dấu hiệu 'đồ án/chưa chuẩn đi làm'.",
        "3. Lỗ hổng kỹ thuật/kiến trúc & khoảng cách với môi trường của " + companyType + ".",
        "4. Kế hoạch BỎ – SỬA – THÊM cụ thể (ưu tiên hạng mục khả thi, bám sát JD).",
        "5. Hướng dẫn ghi chép thực nghiệm, mục cần có trong README và 3–4 bullet CV (đánh dấu `[Cần số liệu thật]` nếu chưa có).",
        "6. 3–4 câu hỏi phỏng vấn xoáy vào điểm yếu + hướng trả lời chuẩn xác."
      ].join("\n")
    };

    return [headerBlock, dataBlock, tasksByMode[stageMode] || tasksByMode.full].join("\n\n---\n\n");
  }

  return { build };
})();
