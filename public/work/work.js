const theme = document.querySelector(".theme");
function applyTheme(dark) {
  document.documentElement.classList.toggle("dark", dark);
  theme.setAttribute("aria-pressed", String(dark));
}
try {
  applyTheme(localStorage.getItem("work-theme") === "dark");
} catch {
  applyTheme(false);
}
theme.addEventListener("click", () => {
  const dark = !document.documentElement.classList.contains("dark");
  applyTheme(dark);
  try {
    localStorage.setItem("work-theme", dark ? "dark" : "light");
  } catch {
    // The switch still works when the browser has disabled storage.
  }
});

const tabs = [...document.querySelectorAll(".tabs button")];
function selectProject(id) {
  for (const tab of tabs) {
    const target = tab.getAttribute("aria-controls");
    const selected = target === id;
    tab.setAttribute("aria-pressed", String(selected));
    document.getElementById(target).hidden = !selected;
  }
}
function followProjectLink() {
  const id = location.hash.slice(1);
  if (tabs.some(tab => tab.getAttribute("aria-controls") === id)) {
    selectProject(id);
    document.getElementById("projects").scrollIntoView({behavior: "instant"});
  }
}

for (const tab of tabs) {
  tab.addEventListener("click", () => {
    const id = tab.getAttribute("aria-controls");
    selectProject(id);
    history.replaceState(null, "", "#" + id);
    const projects = document.getElementById("projects");
    if (projects.getBoundingClientRect().top > window.innerHeight * 0.35) {
      projects.scrollIntoView();
    }
  });
}
window.addEventListener("hashchange", followProjectLink);

const examples = {
  matched: {
    amounts: [8636, 10271],
    note: "2020 年报把 2019 年的净收入从 10,800 重列为 8,636，调减 2,164。两步计算使用相同的基数。"
  },
  latest: {
    amounts: [7429, 8894],
    note: "2021 年报再次重列了两年的收入，基数变成 7,429。这一增量对应后一次重列，无法回答首次重列后的增长额。"
  },
  missing: {
    amounts: [8636, null],
    note: "缺少 2020 年报中的当期净收入。仍可验证 2019 年重列时调减了 2,164，无法继续计算同比增量。"
  },
  vector: {
    document: "乙县 · 冷链仓库补贴",
    excerpt: "对本县新建冷链仓库给予补贴。",
    result: "语义相近，地区不符",
    note: "首条结果命中了“冷链仓库”，但它属于乙县。切换到混合精排，核对地名和项目类型。"
  },
  rank: {
    document: "甲县 · 新建冷藏设施奖补",
    excerpt: "符合条件的新建冷藏设施可申请建设奖补。",
    result: "地名与项目类型匹配",
    note: "“冷藏设施”与“冷链仓库”含义相近，县名也一致。还需回查上下文，确认哪些项目符合条件。"
  },
  parent: {
    document: "甲县冷链建设办法 · 第三条",
    excerpt: "本条适用于已完成验收的新建冷藏设施。符合条件的项目可申请建设奖补。",
    result: "限新建并验收的项目",
    note: "回取父段落后，补齐了适用范围。只有建设计划时，还无法确定能否申请。"
  },
  raw: {
    result: "4 个节点 · 2 条关系",
    note: "两条候选都带有证据。只做基础名称清洗时，中英文名称和产品简称仍会被视为不同实体。"
  },
  fused: {
    result: "2 个节点 · 1 条关系",
    note: "用别名表把 Tencent 映射到腾讯、混元映射到混元大模型，并把“发布”统一为“推出”。合并后保留 A、B 两处原文。"
  },
  reject: {
    result: "保留 A，拒收 B",
    note: "移除 B 的原文编号后，该候选得分为 0.737，高于 0.4 的阈值。因缺少证据，仍被标记为 missing_evidence，最终关系只引用 A。"
  }
};

function showFigures(panel, amounts) {
  const rows = panel.querySelectorAll(".bar-row");
  const format = n => n.toLocaleString("en-US");
  const [base, current] = amounts;
  amounts.forEach((amount, index) => {
    const row = rows[index + 1];
    row.querySelector("i").style.width = (amount || 0) / 10800 * 100 + "%";
    row.querySelector("b").textContent = amount === null ? "缺失" : format(amount);
  });
  if (current === null) return "暂停计算同比增量";
  return format(current) + " − " + format(base) + " = +" + format(current - base);
}

function showExample(panel, mode) {
  const example = examples[mode];
  panel.dataset.mode = mode;
  for (const button of panel.querySelectorAll("button")) {
    button.setAttribute("aria-pressed", String(button.dataset.mode === mode));
  }
  let result = example.result;
  if (example.amounts) {
    result = showFigures(panel, example.amounts);
  } else if (example.document) {
    panel.querySelector(".passage b").textContent = example.document;
    panel.querySelector(".passage p").textContent = example.excerpt;
  } else {
    const graph = panel.querySelector(".graph");
    graph.dataset.mode = mode;
    graph.querySelector("small").textContent = mode === "fused" ? "A+B" : "A";
    graph.querySelector(".triple:last-child").hidden = mode === "fused";
  }
  panel.querySelector(".result").textContent = result;
  panel.querySelector(".note").textContent = example.note;
}

for (const panel of document.querySelectorAll(".panel")) {
  for (const button of panel.querySelectorAll("button")) {
    button.addEventListener("click", () => showExample(panel, button.dataset.mode));
  }
  showExample(panel, panel.querySelector("button").dataset.mode);
}
followProjectLink();
