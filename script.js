// ===== 知识库数据 =====
const knowledgeBase = {
    resume: {
        title: "我的简历信息",
        content: `<p><strong>姓名：</strong>喜笑颜</p>
            <p><strong>目标岗位：</strong>AI产品助理、大模型应用产品助理、B2B项目经理实习生</p>
            <p><strong>核心能力：</strong></p>
            <ul>
                <li>熟悉 ChatGPT、Claude、Gemini、Kimi、DeepSeek、AI生图等工具</li>
                <li>能使用AI工具进行资料检索、文案生成、PPT框架搭建、网页Demo辅助设计</li>
                <li>有半导体行业内容支持经验，参与直线电机汇报材料、客户介绍材料、行业资料整理</li>
                <li>有AI视觉生图商业交付经验，半个月完成5单AI生图付费交付</li>
                <li>有山东卫视广告投放项目执行经验，参与客户需求梳理、媒体资源对接、现场执行和突发问题协调</li>
                <li>有小红书、抖音内容发布和数据跟踪经验</li>
                <li>熟悉 Word、Excel、PowerPoint，有合同整理、流程台账和商务文档能力</li>
            </ul>`
    },
    jd: {
        title: "AI产品助理岗位JD",
        content: `<p><strong>岗位职责：</strong></p>
            <ul>
                <li>独立输出原型、PRD产品文档，主导需求评审，协调研发、设计、测试推动需求落地</li>
                <li>负责AI大模型应用、AI Agent、智能助手类产品从0到1设计与版本迭代</li>
                <li>基于RAG、Prompt工程、Workflow设计AI应用方案，维护知识库与对话流程</li>
                <li>全流程项目管理，把控项目进度，拆分模块优先级，持续优化产品体验与业务效率</li>
            </ul>
            <p><strong>优先条件：</strong></p>
            <ul>
                <li>了解LLM大模型、RAG框架、Prompt工程</li>
                <li>做过AI Agent、智能助手、知识库问答相关产品设计</li>
                <li>会使用Coze、Dify等AI应用搭建平台优先</li>
            </ul>`
    },
    basics: {
        title: "AI产品基础知识",
        content: `<p><strong>LLM：</strong>大语言模型，可以理解和生成自然语言，常用于智能助手、AI写作、知识问答、客服机器人。</p>
            <p><strong>Prompt：</strong>提示词，是用户或产品设计者给模型的指令。</p>
            <p><strong>RAG：</strong>检索增强生成，让大模型先从知识库中检索相关资料，再基于资料生成回答，可以减少幻觉，提高准确性。</p>
            <p><strong>AI Agent：</strong>智能体，能够根据目标拆解任务、调用工具、执行流程。</p>
            <p><strong>Workflow：</strong>工作流，把复杂任务拆成多个步骤，例如用户输入问题→检索知识库→判断问题类型→生成回答→输出建议。</p>`
    }
};

// ===== 命中计数 =====
const sourceToKey = {
    "我的简历信息": "resume",
    "AI产品助理岗位JD": "jd",
    "AI产品基础知识": "basics"
};

const kbHits = { resume: 0, jd: 0, basics: 0 };

function updateHitCounts(hitDetails) {
    if (!hitDetails) return;
    hitDetails.forEach(h => {
        const key = sourceToKey[h.source];
        if (key) {
            kbHits[key]++;
            const el = document.getElementById("hit-" + key);
            if (el) el.textContent = "命中 " + kbHits[key] + " 次";
        }
    });
}

// ===== DOM 引用 =====
const chatMessages = document.getElementById("chatMessages");
const chatInput = document.getElementById("chatInput");
const sendBtn = document.getElementById("sendBtn");
const quickQuestions = document.getElementById("quickQuestions");
const kbDetail = document.getElementById("kbDetail");
const kbDetailTitle = document.getElementById("kbDetailTitle");
const kbDetailContent = document.getElementById("kbDetailContent");

// ===== 初始化 =====
function init() {
    showKbDetail("resume");
    bindEvents();
}

// ===== 事件绑定 =====
function bindEvents() {
    sendBtn.addEventListener("click", handleSend);
    chatInput.addEventListener("keydown", (e) => {
        if (e.key === "Enter") handleSend();
    });

    quickQuestions.addEventListener("click", (e) => {
        const btn = e.target.closest(".q-btn");
        if (!btn) return;
        const key = btn.dataset.q;
        const questionText = btn.textContent;
        handleQuickQuestion(questionText, key);
    });

    document.querySelectorAll(".kb-card").forEach((card) => {
        card.addEventListener("click", () => {
            document.querySelectorAll(".kb-card").forEach((c) => c.classList.remove("active"));
            card.classList.add("active");
            showKbDetail(card.dataset.kb);
        });
    });
}

// ===== 显示知识库详情 =====
function showKbDetail(key) {
    const kb = knowledgeBase[key];
    if (!kb) return;
    kbDetailTitle.textContent = kb.title;
    kbDetailContent.innerHTML = kb.content;
}

// ===== 发送消息 =====
function handleSend() {
    const text = chatInput.value.trim();
    if (!text) return;
    chatInput.value = "";
    hideQuickQuestions();
    addMessage("user", text);

    // 模拟 RAG 检索过程
    showRetrieval(() => {
        const response = generateResponse(text);
        addMessage("ai", response.text, response.sources, response.hitDetails);
    });
}

// ===== 快捷问题 =====
function handleQuickQuestion(questionText, key) {
    hideQuickQuestions();
    addMessage("user", questionText);

    const intentMap = {
        suitable: "match",
        "key-ability": "jd",
        gap: "gap",
        "hr-talk": "hr",
        portfolio: "portfolio"
    };

    showRetrieval(() => {
        const intent = intentMap[key] || "default";
        const answer = responsePool[intent] || responsePool.default;
        addMessage("ai", answer.text, answer.sources, answer.hitDetails);
    });
}

// ===== 隐藏快捷问题 =====
function hideQuickQuestions() {
    quickQuestions.style.display = "none";
    const welcome = chatMessages.querySelector(".welcome-msg");
    if (welcome) welcome.remove();
}

// ===== 显示检索过程 =====
function showRetrieval(callback) {
    const steps = [
        "正在检索知识库...",
        "匹配到相关资料，正在生成回答..."
    ];

    let stepEl = null;
    let delay = 600;

    steps.forEach((text, i) => {
        setTimeout(() => {
            if (stepEl) stepEl.remove();
            stepEl = document.createElement("div");
            stepEl.className = "retrieval-step";
            stepEl.innerHTML = `<div class="spinner"></div>${text}`;
            chatMessages.appendChild(stepEl);
            scrollToBottom();

            if (i === steps.length - 1) {
                setTimeout(() => {
                    if (stepEl) stepEl.remove();
                    callback();
                }, delay);
            }
        }, delay * (i + 1));
    });
}

// ===== 添加消息 =====
function addMessage(role, content, sources, hitDetails) {
    const msg = document.createElement("div");
    msg.className = `msg ${role}`;

    const avatar = document.createElement("div");
    avatar.className = "msg-avatar";
    avatar.textContent = role === "user" ? "我" : "🤖";

    const bubble = document.createElement("div");
    bubble.className = "msg-bubble";

    if (role === "ai") {
        bubble.innerHTML = content;
        if (hitDetails && hitDetails.length) {
            const detail = document.createElement("div");
            detail.className = "source-detail";
            const title = document.createElement("div");
            title.className = "source-detail-title";
            title.textContent = "知识库命中来源";
            detail.appendChild(title);

            hitDetails.forEach(h => {
                const row = document.createElement("div");
                row.className = "source-detail-row";

                const name = document.createElement("span");
                name.className = "source-detail-name";
                name.textContent = h.source;

                const sep = document.createElement("span");
                sep.className = "source-detail-sep";
                sep.textContent = "｜命中：";

                const kwWrap = document.createElement("span");
                kwWrap.className = "source-detail-keywords";
                h.keywords.forEach(k => {
                    const kw = document.createElement("span");
                    kw.textContent = k;
                    kwWrap.appendChild(kw);
                });

                row.appendChild(name);
                row.appendChild(sep);
                row.appendChild(kwWrap);
                detail.appendChild(row);
            });

            bubble.appendChild(detail);
            updateHitCounts(hitDetails);
        }
    } else {
        bubble.textContent = content;
    }

    msg.appendChild(avatar);
    msg.appendChild(bubble);
    chatMessages.appendChild(msg);
    scrollToBottom();
}

// ===== 关键词意图匹配 =====
function detectIntent(input) {
    const t = input.toLowerCase();
    // 1. 打招呼
    if (/^(hi|hello|你好|在吗|嗨|hey|哈喽)[\s!！。.]*$/.test(t) || t === "你好") return "greeting";
    // 2. 岗位匹配
    if (t.includes("适合") || t.includes("匹配") || t.includes("能不能投") || t.includes("可以投") || t.includes("能投吗") || t.includes("胜任")) return "match";
    // 3. 能力缺口
    if (t.includes("缺") || t.includes("不足") || t.includes("短板") || t.includes("补") || t.includes("差距") || t.includes("弱")) return "gap";
    // 4. HR 沟通
    if (t.includes("hr") || t.includes("沟通") || t.includes("打招呼") || t.includes("话术") || t.includes("怎么说") || t.includes("怎么聊")) return "hr";
    // 5. 作品集
    if (t.includes("作品集") || t.includes("项目") || t.includes("demo") || t.includes("案例") || t.includes("准备什么")) return "portfolio";
    // 6. PRD / 原型 / 流程图
    if (t.includes("prd") || t.includes("原型") || t.includes("流程图") || t.includes("产品文档") || t.includes("需求文档")) return "prd";
    // 7. 简历相关
    if (t.includes("简历") || t.includes("背景") || t.includes("经历") || t.includes("经验")) return "resume";
    // 8. 岗位 / 职责
    if (t.includes("岗位") || t.includes("职责") || t.includes("要求") || t.includes("jd") || t.includes("看重") || t.includes("能力")) return "jd";
    // 9. AI 基础知识
    if (t.includes("llm") || t.includes("大模型") || t.includes("rag") || t.includes("prompt") || t.includes("agent") || t.includes("workflow") || t.includes("基础")) return "basics";
    return "default";
}

// ===== 回答内容库 =====
const responsePool = {
    greeting: {
        sources: [],
        hitDetails: [],
        text: `<div class="answer-section"><strong>👋 你好！</strong>
我是 AI 求职知识库问答助手。你可以问我：</div>
<div class="answer-section">
• 我适合 AI 产品助理吗？<br>
• 这个岗位看重哪些能力？<br>
• 我还缺什么能力？<br>
• 帮我生成 HR 沟通话术<br>
• 我应该准备什么作品集？<br>
• 怎么准备 PRD 和原型？</div>`
    },

    match: {
        sources: ["我的简历信息", "AI产品助理岗位JD"],
        hitDetails: [
            { source: "我的简历信息", keywords: ["AI工具使用", "项目执行", "资料结构化", "内容运营"] },
            { source: "AI产品助理岗位JD", keywords: ["PRD", "原型设计", "RAG", "AI Agent", "Coze/Dify"] }
        ],
        text: `<div class="answer-section"><strong>📊 岗位匹配分析</strong>
基于简历与岗位 JD 的交叉检索，结论：<span class="highlight">可以投递，但需要用作品集补强 PRD、原型、RAG/Agent 实操。</span></div>

<div class="answer-section"><strong>✅ 已匹配的能力点</strong>
• <b>AI 工具使用</b>：熟悉 ChatGPT、Claude、Gemini、Kimi、DeepSeek 等，直接对应 JD 中"了解 LLM 大模型"的要求
• <b>资料结构化能力</b>：PPT 框架搭建、汇报材料撰写、合同台账整理，对应产品文档的底层能力
• <b>半导体 / 制造业内容支持</b>：直线电机汇报材料、客户介绍材料、行业资料整理，体现信息组织和表达力
• <b>项目执行协调</b>：山东卫视广告投放项目中的客户需求梳理、媒体资源对接、现场执行和突发问题协调
• <b>内容运营与数据跟踪</b>：小红书、抖音内容发布和数据跟踪经验，体现数据敏感度</div>

<div class="answer-section"><strong>⚠️ 需要补强的缺口</strong>
• <b>PRD / 原型设计经验</b>：JD 核心要求"独立输出原型、PRD 产品文档"，简历暂无直接体现
• <b>AI Agent 产品设计实操</b>：缺少 AI Agent 或智能助手类产品设计的案例
• <b>Coze / Dify 平台实操</b>：JD 明确提到"会使用优先"，需尽快上手
• <b>需求评审经验</b>：缺少主导需求评审、跨团队推动需求落地的经历</div>

<div class="answer-section"><strong>💡 行动建议</strong>
① 准备 AI 知识库问答助手 Demo（你正在用的这个就是！）
② 写一份一页式 PRD，展示你的产品文档能力
③ 用 Coze 或 Dify 搭建一个 AI Agent Demo</div>`
    },

    gap: {
        sources: ["我的简历信息", "AI产品助理岗位JD", "AI产品基础知识"],
        hitDetails: [
            { source: "我的简历信息", keywords: ["AI工具使用", "项目执行", "需求梳理"] },
            { source: "AI产品助理岗位JD", keywords: ["PRD", "原型设计", "AI Agent", "需求评审"] },
            { source: "AI产品基础知识", keywords: ["RAG", "Prompt工程", "Workflow"] }
        ],
        text: `<div class="answer-section"><strong>🔍 能力缺口分析</strong>
对比简历和岗位 JD，按优先级排列如下：</div>

<div class="answer-section"><strong>🔴 高优先级缺口</strong>
• <b>PRD / 原型设计经验</b>：JD 核心要求。建议找 1-2 个 AI 产品案例，练习写 PRD 和画原型（Figma、墨刀）
• <b>AI Agent 产品设计实操</b>：需要展示你理解 AI Agent 的工作流程。建议用 Coze/Dify 搭建一个 Agent Demo 并输出设计文档</div>

<div class="answer-section"><strong>🟡 中优先级缺口</strong>
• <b>RAG / Prompt 工程实践</b>：有工具使用经验但缺"工程化"展示。建议整理一份 Prompt 优化案例（V1→V3 迭代过程）
• <b>Coze / Dify 平台实操</b>：JD 明确"会使用优先"。建议花 1-2 天搭建一个知识库问答 Bot</div>

<div class="answer-section"><strong>🟢 低优先级（已有基础）</strong>
• <b>需求评审与跨团队协调</b>：项目执行经验可迁移，面试中用产品语言重新讲述即可
• <b>AI 工具使用</b>：这是你的强项，继续深化</div>

<div class="answer-section"><strong>💡 补强计划</strong>
面试前完成：① 1 个 AI Agent Demo ② 1 份 PRD 文档 ③ 1 份 Prompt 优化案例</div>`
    },

    hr: {
        sources: ["我的简历信息", "AI产品助理岗位JD"],
        hitDetails: [
            { source: "我的简历信息", keywords: ["AI工具使用", "AI生图交付", "项目执行"] },
            { source: "AI产品助理岗位JD", keywords: ["岗位要求", "LLM", "RAG"] }
        ],
        text: `<div class="answer-section"><strong>💬 HR 沟通话术</strong>
以下是可以直接使用的求职话术：</div>

<div class="answer-section"><strong>📧 Boss 直聘 / 拉勾打招呼</strong>
"您好！我是喜笑颜，对贵司 AI 产品助理岗位非常感兴趣。我有丰富的 AI 工具使用经验（ChatGPT、Claude、Gemini、DeepSeek），并有 AI 生图商业交付经验（半个月 5 单付费项目）。同时正在做 AI 知识库问答 Demo 来实践 RAG 和 Prompt 工程。希望能有机会进一步沟通，谢谢！"</div>

<div class="answer-section"><strong>🗣️ 面试自我介绍（精简版）</strong>
"面试官好，我是喜笑颜。我一直在深入使用各类 AI 大模型工具，并有 AI 生图的商业交付经验。在半导体行业和广告投放项目中，我积累了需求梳理、项目协调和文档处理的经验。为了匹配 AI 产品助理的要求，我正在搭建 AI Agent Demo、撰写 PRD 文档。这个知识库问答助手就是我实践 RAG 流程的作品。"</div>

<div class="answer-section"><strong>🙋 反问环节建议</strong>
• "团队目前在做的 AI 产品主要面向什么场景？"
• "产品助理日常会用到 Coze 或 Dify 这些平台吗？"
• "团队对 AI Agent 的设计流程是怎样的？"</div>`
    },

    portfolio: {
        sources: ["我的简历信息", "AI产品助理岗位JD", "AI产品基础知识"],
        hitDetails: [
            { source: "我的简历信息", keywords: ["AI工具使用", "Demo设计"] },
            { source: "AI产品助理岗位JD", keywords: ["PRD", "原型", "AI Agent"] },
            { source: "AI产品基础知识", keywords: ["RAG", "Prompt", "Workflow"] }
        ],
        text: `<div class="answer-section"><strong>📁 作品集建议</strong>
针对 AI 产品助理岗位，建议准备以下 5 件作品：</div>

<div class="answer-section"><strong>01. AI 知识库问答 Demo</strong>
展示你理解 RAG 流程：用户提问 → 检索知识库 → 生成回答 → 输出建议。重点说明为什么设计这个产品、用了什么技术、解决了什么问题。✅ 已完成</div>

<div class="answer-section"><strong>02. PRD 文档</strong>
选一个 AI 产品功能（如知识库问答、智能客服），写一份完整的 PRD：需求背景、用户场景、功能列表、交互流程、验收标准。展示你的产品文档能力。</div>

<div class="answer-section"><strong>03. 用户流程图</strong>
用流程图展示一个 AI 产品的完整用户旅程，如"用户打开知识库问答 → 输入问题 → 系统检索 → 展示来源 → 生成回答 → 用户追问"。可用流程图工具或手绘。</div>

<div class="answer-section"><strong>04. 原型页面</strong>
用 Figma 或墨刀做一个 AI 产品的页面原型（3-5 个核心页面），展示你的交互设计能力。可以是知识库问答、AI 助手等场景。</div>

<div class="answer-section"><strong>05. 测试问答截图</strong>
把你在 Coze/Dify 上搭建的 AI Agent 进行实际测试，截图记录：提问 → 回答效果 → 优化后的对比。展示你对 AI 产品迭代优化的理解。</div>`
    },

    prd: {
        sources: ["AI产品助理岗位JD", "AI产品基础知识"],
        hitDetails: [
            { source: "AI产品助理岗位JD", keywords: ["PRD", "原型", "需求评审"] },
            { source: "AI产品基础知识", keywords: ["RAG", "Workflow"] }
        ],
        text: `<div class="answer-section"><strong>📝 PRD / 原型准备建议</strong>
岗位 JD 明确要求"独立输出原型、PRD 产品文档"，以下是准备指南：</div>

<div class="answer-section"><strong>一、PRD 文档怎么写</strong>
选一个 AI 产品功能场景（推荐：知识库问答助手），按以下结构撰写：
• <b>需求背景</b>：为什么做这个功能？解决了什么问题？
• <b>目标用户</b>：谁会用？典型用户画像
• <b>用户场景</b>：用户在什么情况下使用？期望达到什么效果？
• <b>功能列表</b>：核心功能拆解，按优先级排列（P0/P1/P2）
• <b>交互流程</b>：用户操作的每一步，配合流程图说明
• <b>验收标准</b>：什么情况下算"做完了"
• <b>数据指标</b>：怎么衡量这个功能是否有效</div>

<div class="answer-section"><strong>二、原型页面怎么画</strong>
用 Figma 或墨刀，做 3-5 个核心页面：
• 首页 / 对话页（核心交互）
• 知识库管理页（展示信息架构能力）
• 设置页 / 结果页（展示完整流程设计）
重点不是好看，而是<b>交互逻辑清晰、功能完整</b>。</div>

<div class="answer-section"><strong>三、流程图怎么画</strong>
用流程图工具或手绘，展示一个完整的 AI 产品工作流：
• 用户输入问题 → 系统判断问题类型 → 检索知识库 → 匹配相关资料 → 调用 LLM 生成回答 → 展示来源和回答 → 用户追问 → 循环
体现你对 <span class="highlight">RAG</span>、<span class="highlight">Workflow</span> 的理解。</div>

<div class="answer-section"><strong>💡 建议</strong>
把 PRD + 原型 + 流程图打包成一个"AI 知识库问答产品设计方案"，作为你作品集的核心作品。</div>`
    },

    resume: {
        sources: ["我的简历信息"],
        hitDetails: [
            { source: "我的简历信息", keywords: ["AI工具使用", "项目执行", "内容生产"] }
        ],
        text: `<div class="answer-section"><strong>📋 简历分析</strong>
根据知识库中的简历信息，你的核心优势：</div>

<div class="answer-section">
• <b>AI 工具深度使用者</b>：熟悉 ChatGPT、Claude、Gemini、Kimi、DeepSeek 等多款主流大模型，有商业交付经验
• <b>跨行业执行经验</b>：半导体行业内容支持 + 广告投放项目执行
• <b>内容生产能力</b>：PPT 框架搭建、文案、数据跟踪均有实操
• <b>AI 生图商业交付</b>：半个月完成 5 单付费项目，有真实的商业闭环经验</div>

<div class="answer-section"><strong>💡 优化建议</strong>
将现有经验用"产品语言"重新包装：把"客户需求梳理"说成"需求分析"，把"项目执行"说成"项目管理和跨团队协调"，突出数据成果。</div>`
    },

    jd: {
        sources: ["AI产品助理岗位JD", "AI产品基础知识"],
        hitDetails: [
            { source: "AI产品助理岗位JD", keywords: ["岗位职责", "PRD", "AI Agent", "RAG"] },
            { source: "AI产品基础知识", keywords: ["LLM", "Prompt", "Workflow"] }
        ],
        text: `<div class="answer-section"><strong>🎯 岗位要求解读</strong>
该岗位的核心要求分为五大能力模块：</div>

<div class="answer-section">
• <b>产品设计</b>：原型、PRD、需求评审（核心竞争力）
• <b>AI 应用</b>：LLM、RAG、Prompt、AI Agent 设计（技术理解力）
• <b>AI 搭建工具</b>：Coze、Dify 等低代码平台（加分项）
• <b>项目管理</b>：进度把控、优先级拆分、跨团队协调（执行力）
• <b>持续优化</b>：产品体验与业务效率的迭代思维（成长性）</div>

<div class="answer-section"><strong>💡 建议</strong>
逐项对照你的经验，找到可直接映射和需要补强的部分。你可以在聊天中问我"我适合这个岗位吗？"获取详细匹配分析。</div>`
    },

    basics: {
        sources: ["AI产品基础知识"],
        hitDetails: [
            { source: "AI产品基础知识", keywords: ["LLM", "Prompt", "RAG", "AI Agent", "Workflow"] }
        ],
        text: `<div class="answer-section"><strong>📚 AI 产品基础知识</strong>
以下是 AI 产品助理必须掌握的核心概念：</div>

<div class="answer-section">
• <b>LLM（大语言模型）</b>：理解和生成自然语言，是 AI 产品的技术基础，常用于智能助手、AI 写作、知识问答、客服机器人
• <b>Prompt（提示词）</b>：给模型的指令，是产品设计者最直接的控制手段
• <b>RAG（检索增强生成）</b>：先从知识库检索相关资料，再基于资料生成回答，减少幻觉，提高准确性
• <b>AI Agent（智能体）</b>：能根据目标拆解任务、调用工具、执行流程
• <b>Workflow（工作流）</b>：把复杂任务拆成多个步骤，是 AI 产品设计的关键方法论</div>

<div class="answer-section">理解这些概念及其相互关系，是 AI 产品助理的基础能力。本页面的问答流程本身就是 RAG + Workflow 的实践案例。</div>`
    },

    default: {
        sources: ["我的简历信息", "AI产品助理岗位JD", "AI产品基础知识"],
        hitDetails: [
            { source: "我的简历信息", keywords: ["核心能力"] },
            { source: "AI产品助理岗位JD", keywords: ["岗位要求"] },
            { source: "AI产品基础知识", keywords: ["LLM", "RAG"] }
        ],
        text: `<div class="answer-section"><strong>💡 提示</strong>
我目前主要基于简历、岗位 JD 和 AI 产品基础知识进行求职分析。建议你可以问：</div>

<div class="answer-section">
• 我适合这个岗位吗？<br>
• 这个岗位看重哪些能力？<br>
• 我还缺哪些能力？<br>
• 帮我生成 HR 沟通话术<br>
• 我应该准备什么作品集？<br>
• 怎么准备 PRD 和原型？</div>`
    }
};

// ===== 统一的回答生成入口 =====
function generateResponse(input) {
    const intent = detectIntent(input);
    return responsePool[intent] || responsePool.default;
}

// ===== 滚动到底部 =====
function scrollToBottom() {
    chatMessages.scrollTop = chatMessages.scrollHeight;
}

// ===== 启动 =====
init();
