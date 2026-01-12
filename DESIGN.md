# PDF 转 Excel 智能转换器 - 技术方案设计

## 1. 项目概述
本项目旨在提供一个基于 Web 的服务，允许用户上传 PDF 银行帐单文件，利用 OpenAI 兼容接口的大语言模型（LLM）将其转换为 Excel 表格。项目将完全部署在 Cloudflare 生态系统中，确保高可用性、低延迟和低成本。

## 2. 核心架构

### 2.1 技术栈
- **前端 (Frontend)**: 
  - 框架: Vue3 (Vite)
  - 语言: TypeScript
  - 样式: TailwindCSS + shadcn/ui
  - 多语言: i18n (支持 zh-CN, zh-TW, en-US)
  - 部署: Cloudflare Pages
- **后端 (Backend)**:
  - 运行时: Cloudflare Workers
  - 框架: Hono (轻量级 Web 框架)
  - 模型交互: OpenAI SDK (兼容模式)
  - 部署: Cloudflare Workers
- **存储 (Storage)**:
  - 临时文件存储 (可选): Cloudflare R2 (如果 PDF 较大，建议先传 R2，Worker 读取 R2 处理；MVP 阶段可直接内存处理小文件)
  - 方案选择: 本次设计采用 **流式传输/直接上传** 方案，限制文件大小 (如 10MB)，避免引入 R2 增加复杂度，除非文件超大。

### 2.2 数据流
1. **用户上传**: 用户在前端选择 PDF 文件。
2. **预处理 (前端)**: 检查文件类型与大小。
3. **请求 (API)**: 前端将文件通过 `FormData` POST 到 Cloudflare Worker。
4. **处理 (Worker)**:
   - 接收 PDF 文件流。
   - 使用 pdfjs-dist (或兼容 Edge 的 JS 库) 提取文本内容发送给 LLM,文本内容填充到 Prompt 中的{TEXT_DATA}。
5. **LLM 转换**: 
   - Prompt 工程：要求 LLM 输出 JSON 格式的数据（Key-Value 或二维数组）。
6. **响应**: Worker 返回 JSON 数据。
7. **生成 Excel (前端)**: 前端接收 JSON，使用 `xlsx` (SheetJS) 库在浏览器端生成 `.xlsx` 文件并触发下载。这能极大减轻后端压力。

## 3. 功能模块详细设计

### 3.1 前端设计
- **多语言支持**: 
  - 路由或状态管理当前语言。
  - 资源文件: `locales/zh-CN.json`, `locales/zh-TW.json`, `locales/en-US.json`。
- **UI 组件**:
  - 文件上传区域 (Drag & Drop)。
  - 进度条/加载状态 (处理 PDF 可能耗时)。
  - 结果预览与下载按钮。
  - 语言切换器。

### 3.2 后端接口设计 (Worker)
- `POST /api/convert`: 
  - Body: `multipart/form-data` (file: pdf, options: JSON)
  - Logic: 
    1. 鉴权 (可选，如需限制访问)。
    2. 读取文件。
    3. 调用 LLM (OpenAI Compatible Endpoint)。
    4. 返回提取后的结构化 JSON。

### 3.3 Prompt 策略
- System Prompt: "You are a data extraction engine. Extract bank statement transactions from the text below.
    If there are multiple accounts (different account number / account name / card number), you MUST separate transactions by account.
    Output ONLY valid JSON in the following format:

    Format A (preferred, grouped):
    {
      "accounts": [
        {
          "account": "<account identifier>",
          "transactions": [
            {"date": "YYYY-MM-DD", "description": "text", "amount": 100.00, "balance": 5000.00}
          ]
        }
      ]
    }

    Rules:
    - If amount is debit, make it negative.
    - Ignore headers/footers.
    - If you cannot find an account identifier, use "unknown".
    - Output must be valid JSON only. No markdown.

    TEXT DATA:{TEXT_DATA}"

## 4. 安全与性能
- **API Key 安全**: OpenAI API Key 存储在 Cloudflare Worker Secrets 中，绝不暴露给前端。
- **Rate Limiting**: 使用 Cloudflare WAF 或 Worker Rate Limiter 防止滥用。
- **文件限制**: 限制上传文件大小为 5MB (Worker 内存限制较严，大文件需流式处理或 R2)。

## 5. 开发路线图
1. **初始化**: 搭建 Monorepo 结构 (Frontend + Backend)。
2. **后端开发**: 实现 Cloudflare Worker，集成 OpenAI SDK。
3. **前端开发**: 搭建 UI，实现文件上传与 Excel 导出。
4. **多语言**: 配置 i18n。
5. **部署**: 配置 Wrangler 与 Cloudflare Pages。

