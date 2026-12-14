(() => {
  const companyTypeEl = document.getElementById("companyType");
  const stageModeEl = document.getElementById("stageMode");
  const jdInputEl = document.getElementById("jdInput");
  const projectInputEl = document.getElementById("projectInput");
  const runBtn = document.getElementById("runBtn");
  const clearBtn = document.getElementById("clearBtn");
  const resultSectionEl = document.getElementById("resultSection");
  const routingSummaryEl = document.getElementById("routingSummary");
  const keywordMatchEl = document.getElementById("keywordMatch");
  const promptOutputEl = document.getElementById("promptOutput");
  const copyBtn = document.getElementById("copyBtn");
  const copyStatusEl = document.getElementById("copyStatus");

  runBtn.addEventListener("click", () => {
    const jd = jdInputEl.value;
    const project = projectInputEl.value;

    if (!jd.trim() && !project.trim()) {
      alert("Vui lòng nhập ít nhất nội dung JD hoặc thông tin dự án/CV.");
      return;
    }

    const companyType = companyTypeEl.value;
    const stageMode = stageModeEl.value;
    const routing = RouterEngine.route({ jd, project, companyType, stageMode });
    const compiledPrompt = PromptBuilder.build({
      jd,
      project,
      companyType,
      stageMode,
      routing
    });

    routingSummaryEl.innerHTML = `
      <div><strong>Model ưu tiên:</strong> ${routing.model.primary}</div>
      <div><strong>Phương án thay thế:</strong> ${routing.model.secondary}</div>
      <div><strong>Ước lượng token:</strong> ~${routing.totalTokens.toLocaleString()} tokens (JD: ~${routing.jdTokens.toLocaleString()} | Project: ~${routing.projectTokens.toLocaleString()} | Khung prompt: ~900)</div>
      <div><strong>Lý do điều phối:</strong> ${routing.model.reason}</div>
    `;

    const hitTags = routing.overlap.matched
      .map((w) => `<span class="tag tag-hit">✓ ${w}</span>`)
      .join("");
    const missTags = routing.overlap.missing
      .map((w) => `<span class="tag tag-miss">? ${w}</span>`)
      .join("");

    keywordMatchEl.innerHTML = `
      <div style="margin-bottom:8px;"><strong>Độ phủ từ khóa top JD:</strong> ${routing.overlap.ratio}% (${routing.overlap.matched.length}/${routing.overlap.keywords.length})</div>
      <div>${hitTags || "<em>Chưa có từ khóa khớp</em>"} ${missTags}</div>
    `;

    promptOutputEl.value = compiledPrompt;
    copyStatusEl.textContent = "";
    resultSectionEl.classList.remove("hidden");
    resultSectionEl.scrollIntoView({ behavior: "smooth", block: "start" });
  });

  clearBtn.addEventListener("click", () => {
    jdInputEl.value = "";
    projectInputEl.value = "";
    promptOutputEl.value = "";
    copyStatusEl.textContent = "";
    resultSectionEl.classList.add("hidden");
  });

  copyBtn.addEventListener("click", async () => {
    if (!promptOutputEl.value) return;
    try {
      await navigator.clipboard.writeText(promptOutputEl.value);
      copyStatusEl.textContent = "Đã copy prompt vào clipboard.";
    } catch {
      promptOutputEl.select();
      document.execCommand("copy");
      copyStatusEl.textContent = "Đã bôi đen/copy prompt.";
    }
  });
})();
