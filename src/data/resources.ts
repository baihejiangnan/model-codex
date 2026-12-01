export interface UsefulResource {
  id: string;
  name: string;
  subtitle: string;
  url: string;
  domain: string;
  category: string;
  accentHex: string;
  description: string;
  featured: boolean;
  caution?: string;
}

/**
 * 精选 AI 实用网站导航（经 pi MCP 实测核验）
 */
export const USEFUL_RESOURCES: UsefulResource[] = [
  {
    id: 'aihot',
    name: 'AI HOT 热点日报',
    subtitle: '每日精选 AI 资讯',
    url: 'https://aihot.news/',
    domain: 'aihot.news',
    category: '资讯日报',
    accentHex: '#E0282E',
    description:
      '按日/月精选国内外大模型与 AI 圈核心动态，涵盖 Google、Anthropic、OpenAI 及中文深度源，每条均附推荐理由。',
    featured: true,
  },
  {
    id: 'aicheap',
    name: 'AiCheap 价格比价',
    subtitle: 'AI 会员与渠道比价工具',
    url: 'https://aicheap.pro/',
    domain: 'aicheap.pro',
    category: '价格比价',
    accentHex: '#0D9488',
    description:
      '独立中立的 AI 订阅价格检索站，汇总各类 AI 会员、学生认证与支付渠道的公开报价快照，方便下单前货比三家。',
    featured: true,
    caution: '纯比价信息站，不卖货也不提供担保，消费请自行核验风险。',
  },
  {
    id: 'uber-ai',
    name: 'AI使用指南 · 从入门到精通',
    subtitle: '新手上手与开卡实战图文教程',
    url: 'https://uber-ai.online/',
    domain: 'uber-ai.online',
    category: '入门教程',
    accentHex: '#1D7BFF',
    description:
      '社区共创的系统化 AI 入门与进阶图文指南，覆盖网络与账号准备、主流 AI 订阅配置图解与日常高效使用技巧。',
    featured: true,
  },
  {
    id: 'artificial-analysis',
    name: 'Artificial Analysis',
    subtitle: '独立智能指数与速度/价格实测',
    url: 'https://artificialanalysis.ai/',
    domain: 'artificialanalysis.ai',
    category: '权威评测',
    accentHex: '#1356C8',
    description: '追踪各代模型 Intelligence Index、生成速度、首字延迟与 API 报价趋势。',
    featured: false,
  },
  {
    id: 'lmarena',
    name: 'LMArena (Arena)',
    subtitle: '全球盲测与 WebDev 编程榜',
    url: 'https://lmarena.ai/',
    domain: 'lmarena.ai',
    category: '盲测竞技',
    accentHex: '#B45309',
    description: '覆盖通用文本、WebDev 前端代码与视觉生成的大规模人类盲测 Elo 排行榜。',
    featured: false,
  },
  {
    id: 'design-arena',
    name: 'Design Arena',
    subtitle: '前端界面与设计审美盲测榜',
    url: 'https://www.designarena.ai/',
    domain: 'designarena.ai',
    category: '设计审美',
    accentHex: '#E0282E',
    description: '专注网页视觉构图、交互质感与前端 Agent 交付能力的众包对战榜。',
    featured: false,
  },
  {
    id: 'openrouter',
    name: 'OpenRouter',
    subtitle: '多模型统一 API 网关与调用热度榜',
    url: 'https://openrouter.ai/',
    domain: 'openrouter.ai',
    category: 'API 网关',
    accentHex: '#4F46E5',
    description: '一站式对比与调用全球主流闭源/开源模型 API，可查真实调用量排行。',
    featured: false,
  },
];
