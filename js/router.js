const RouterEngine = (() => {
  const STOP_WORDS = new Set([
    "và", "của", "cho", "với", "các", "có", "trong", "được", "là", "từ", "để",
    "khi", "những", "một", "trên", "về", "hay", "hoặc", "như", "này", "đó", "sẽ",
    "đã", "đang", "bạn", "chúng", "tôi", "làm", "việc", "kinh", "nghiệm", "yêu",
    "cầu", "kỹ", "năng", "kiến", "thức", "hệ", "thống", "dự", "án", "phát", "triển",
    "the", "and", "for", "with", "that", "this", "from", "are", "have", "will",
    "your", "you", "our", "work", "experience", "skills", "using", "into", "or"
  ]);

  function estimateTokens(text) {
    if (!text) return 0;
    // Ước lượng thận trọng cho hỗn hợp Anh/Việt (~3 ký tự / token)
    return Math.ceil(text.trim().length / 3);
  }

  function extractKeywords(jdText) {
    const matches = jdText
      .toLowerCase()
      .match(/[a-z0-9+#.-]{2,}|[a-zà-ỹ]{3,}/gi) || [];

    const freq = new Map();
    for (const raw of matches) {
      const token = raw.toLowerCase();
      if (STOP_WORDS.has(token) || /^\d+$/.test(token)) continue;
      freq.set(token, (freq.get(token) || 0) + 1);
    }

    return [...freq.entries()]
      .sort((a, b) => b[1] - a[1])
      .slice(0, 18)
      .map(([word]) => word);
  }

  function analyzeKeywordOverlap(jdText, projectText) {
    const keywords = extractKeywords(jdText);
    const projLower = projectText.toLowerCase();
    const matched = [];
    const missing = [];

    for (const kw of keywords) {
      if (projLower.includes(kw)) matched.push(kw);
      else missing.push(kw);
    }

    const ratio = keywords.length
      ? Math.round((matched.length / keywords.length) * 100)
      : 0;

    return { keywords, matched, missing, ratio };
  }

  function selectModel(stageMode, totalTokens, companyType) {
    if (stageMode === "step1") {
      return {
        primary: "Gemini (bản ngữ cảnh rộng / phân tích nhanh)",
        secondary: "ChatGPT",
        reason: "Vòng 1 cần đọc toàn bộ JD + tổng quan project và đối chiếu gap rõ ràng mà không bị cắt ngữ cảnh."
      };
    }

    if (stageMode === "step2" || stageMode === "full") {
      return {
        primary: "Claude hoặc ChatGPT (model suy luận/review sâu)",
        secondary: "Gemini",
        reason: `Đánh giá cho ${companyType} với ${totalTokens.toLocaleString()} token ước lượng cần soi lỗi logic, kiến trúc và viết lại phần Bỏ/Sửa/Thêm khắt khe.`
      };
    }

    if (stageMode === "step3") {
      return {
        primary: "ChatGPT hoặc Claude",
        secondary: "Gemini",
        reason: "Phù hợp để chuẩn hóa cấu trúc README, định dạng CV bullet súc tích và liệt kê hạng mục cần đo kiểm."
      };
    }

    return {
      primary: "Claude hoặc ChatGPT",
      secondary: "Gemini",
      reason: "Vòng phỏng vấn xoáy cần đặt câu hỏi đào sâu vào điểm yếu và phản biện cách trả lời thực tế."
    };
  }

  function route({ jd, project, companyType, stageMode }) {
    const jdTokens = estimateTokens(jd);
    const projectTokens = estimateTokens(project);
    const totalTokens = jdTokens + projectTokens + 900; // cộng thêm phần prompt khung
    const overlap = analyzeKeywordOverlap(jd, project);
    const model = selectModel(stageMode, totalTokens, companyType);

    return {
      jdTokens,
      projectTokens,
      totalTokens,
      overlap,
      model
    };
  }

  return { route };
})();
