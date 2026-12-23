export const site = {
  brand: '根技术与智能安全协会',
  school: '广东技术师范大学',
  slogan: '根技术筑基，智能安全向远',
  nav: [
    {
      label: '关于我们',
      href: '/about/',
      teaser: '学术科技社团，深耕信创与智能安全',
      image: '/media/about-lecture.jpg',
      cta: '认识协会',
    },
    {
      label: '技术方向',
      href: '/tech/',
      teaser: '欧拉 · 麒麟 · 鸿蒙 · Agent · AI 安全',
      image: '/media/activity-share.jpg',
      cta: '看技术线',
    },
    {
      label: '荣誉成果',
      href: '/awards/',
      teaser: '挑战杯一等奖、ISCC、国创赛等代表成绩',
      image: '/media/award-challenge-cup.jpg',
      cta: '浏览荣誉',
    },
    {
      label: '活动动态',
      href: '/activities/',
      teaser: '竞赛实践、鲲鹏讲座与社区科普',
      image: '/media/activity-lecture.jpg',
      cta: '看活动',
    },
    {
      label: '组织架构',
      href: '/team/',
      teaser: '会长团、AIGC 部、竞赛部与宣传部',
      image: '/media/join-group.jpg',
      cta: '认识骨干',
    },
    {
      label: '友情链接',
      href: '/links/',
      teaser: '学校、开源社区与产教伙伴入口',
      image: '/media/activity-contest.jpg',
      cta: '查看友链',
    },
  ],
  hero: {
    brand: '根技术与智能安全协会',
    headline: '国产根技术、智能体与 AI 安全',
    primaryCta: { label: '了解协会', href: '/about/' },
    secondaryCta: { label: '技术方向', href: '/tech/' },
  },
  home: {
    featuredVideoId: 'association-intro',
    footerMark: {
      trigger: '协会徽标，连续按三次打开彩蛋',
      instruction:
        '轻点徽标发短脉冲，按住再松开发长脉冲。键盘用回车发短脉冲，Shift 加回车发长脉冲。',
      short: '短脉冲',
      long: '长脉冲',
      confirm: '回声收到。根系已同步。',
      retry: '信号没对上，正在重播。',
    },
    stories: [
      {
        kicker: '01 · 竞赛',
        title: '「一云多芯」云运维平台',
        body: '不同芯片的设备，能不能用同一套平台管理？我们在麒麟操作系统上做了一个云运维平台，拿到了第十九届「挑战杯」揭榜挂帅擂台赛全国一等奖。',
        image: '/media/award-challenge-cup.jpg',
        to: '/awards/#challenge-cup',
        cta: '查看荣誉成果',
      },
      {
        kicker: '02 · 讲座',
        title: '鲲鹏适配与 AI 迁移',
        body: '在科创楼 205 的公开讲座上，同学们一起学习怎样把应用迁移到鲲鹏平台。',
        image: '/media/activity-lecture.jpg',
        to: '/activities/#kunpeng-ai-migration',
        cta: '查看活动动态',
      },
      {
        kicker: '03 · 实践',
        title: '广东技术师范大学百度飞桨领航团',
        body: '协会成员参与飞桨开发者团队的日常运营，和指导老师一起组织校内 AI 学习与实践活动。',
        image: '/media/west-lab.webp',
        to: '/activities/#paddle',
        cta: '了解飞桨活动',
      },
    ],
    spotlightTitle: '我们在做什么',
    spotlightLead:
      '在西校区的信创适配中心，我们给国产系统装软件、测兼容性，也和队友一起做智能体、备战比赛。',
    projectsTitle: '学生科研项目',
    projectsIntro:
      '从数据安全到生成式 AI，看看同学们在大学生创新训练项目中研究了什么。',
    storiesTitle: '协会大事记',
    awardsTitle: '竞赛荣誉',
    awardsLead: '按年份和级别浏览竞赛成绩，点击查看详情。',
    ctaTitle: '加入协会',
    ctaBody: '欢迎对国产系统、智能体和 AI 安全感兴趣的广师大同学。',
  },
  about: {
    title: '关于我们',
    lead: '广东技术师范大学网络空间安全学院 · 学术科技类学生社团',
    intro:
      '根技术与智能安全协会成立于 2024 年 9 月，是广东技术师范大学网络空间安全学院的学术科技类学生社团。',
    body: '我们在西校区的广东省教育行业信创适配中心调试国产设备、测试软件兼容性，也用大模型做课程资料检索。协会参与广东技术师范大学百度飞桨领航团的运营，承接过校内 AI 学习与实践活动。',
    advisor: '阮剑亮（博士、讲师、硕士生导师，2024 年 9 月起）',
    advisorUrl: 'https://scs.gpnu.edu.cn/info/1046/2024.htm',
    advisorResearch:
      '信息技术应用创新与网络安全关键核心技术、新一代信息技术学科交叉研究、职业技术教育研究',
    image: '/media/about-lecture.jpg',
    supportPlan: {
      title: '科研与竞赛支持',
      program: '2026 年青少年科技社团支持计划',
      description:
        '在项目实施方案中，协会拟将经费用于租用云服务器、搭建测试环境和购置实训耗材。参加外地竞赛的报名费、交通费和食宿费，以及科普活动的材料、场地和交通费用，也列入了方案。',
      note: '具体资助范围和额度以学校审批结果及当期通知为准。',
      image: '/media/lab-monitor.jpg',
    },
    videosTitle: '协会影像',
    videosLead: '通过两支短片，快速了解协会风貌与国产信创产教融合实践。',
    videos: [
      {
        id: 'association-intro',
        tag: '协会风采 · 01:37',
        title: '根技术与智能安全协会风采短片',
        summary:
          '呈现国产芯片、主流国产操作系统、人工智能实验室研发与广师大校园风貌。',
        src: '/media/video-association.mp4',
        poster: '/media/video-association-poster.jpg',
      },
      {
        id: 'xinchuang-intro',
        tag: '信创基地 · 01:13',
        title: '广师大信创适配中心与产教融合',
        summary:
          '走进广东省教育行业信创适配中心与广师大西校区实验室，了解华为、麒麟与中科海光生态实践。',
        src: '/media/video-xinchuang.mp4',
        poster: '/media/video-xinchuang-poster.jpg',
      },
    ],
    timelineTitle: '发展脉络',
    timelineLead: '从西校区的第一次组队，到校外竞赛和社区课堂。',
    timeline: [
      {
        period: '2024.09',
        title: '协会正式成立（创始届）',
        detail:
          '协会在广东技术师范大学网络空间安全学院成立。阮剑亮老师担任指导老师，陈昊任首任会长，钟佳威、陈郑宇任副会长。',
      },
      {
        period: '2025',
        title: '首次换届与国家级竞赛突破',
        detail:
          '完成 2025 届组织架构交接（设会长团、AIGC 部、鸿蒙部、宣传部）；获第十九届「挑战杯」揭榜挂帅擂台赛国家级一等奖、「大湾区杯」粤港澳 AI for Science 省级二等奖。',
      },
      {
        period: '2025.09',
        title: '参与百度飞桨领航团运营',
        detail:
          '2025 年 9 月，陈昊、钟佳威、陈郑宇获聘为广东技术师范大学飞桨领航团团长，参与飞桨开发者团队运营，组织 AI 学习与实践活动。',
      },
      {
        period: '2026.03',
        title: 'AI 安全专题研讨',
        detail:
          '举办提示词漏洞挖掘与 Agent 安全社内技术分享会，沉淀合法合规的智能体安全交流机制。',
      },
      {
        period: '2026.08',
        title: '完成换届与架构升级',
        detail:
          '新一届会长团负责统筹，AIGC 部、竞赛部和宣传部分别开展技术研发、赛事组织和科普传播。',
      },
      {
        period: '2026.10',
        title: '校内技术讲座与校外科普',
        detail:
          '联合开展华为鲲鹏适配与 AI 迁移技术讲座，推进穗园社区防诈科普及河源、德庆县域中学基层走访。',
      },
    ],
    quickLinks: [
      {
        kicker: 'CHARTER',
        title: '阅读协会章程',
        description: '了解会员权利与义务、协会分工和经费管理原则。',
        href: '/charter/',
        cta: '查阅章程',
      },
      {
        kicker: 'JOIN US',
        title: '了解加入流程',
        description:
          '查看招新对象、三条技术线入门建议与参与竞赛项目的基本步骤。',
        href: '/join/',
        cta: '进入招新指南',
      },
    ],
    faqTitle: '常见问题',
    faqLead: '关于入会、日常活动和项目组队。',
    faq: [
      {
        question: '没参加过比赛，可以加入吗？',
        answer:
          '可以。协会面向广技师在校生招新。你可以先参加一次技术分享，或试着在虚拟机里装好一套国产操作系统。',
      },
      {
        question: '平时在哪里做项目？',
        answer:
          '我们在西校区的信创适配中心做硬件调试和软件兼容性测试。这里有国产终端、服务器和会议研讨区，方便大家一起讨论和演示项目。',
      },
      {
        question: '怎样找到队友？',
        answer:
          '留意协会的项目和竞赛组队通知。技术分享结束后，也可以找主讲人聊聊你想做的题目、会用的工具和每周能投入的时间。',
      },
      {
        question: '协会有实习推荐吗？',
        answer:
          '2025 年招新材料记录了两位成员通过协会推荐获得实习机会的经历。岗位和要求随用人单位的招聘安排变化。',
      },
    ],
  },
  tech: {
    title: '技术方向',
    lead: '围绕国产操作系统、智能体开发和 AI 安全，开展技术分享与项目实践。',
    items: [
      {
        id: 'systems',
        title: '国产根技术',
        body: 'openEuler / 银河麒麟部署运维，鸿蒙生态开发应用',
        topics: [
          { label: 'openEuler', detail: '系统部署与运维' },
          { label: '银河麒麟', detail: '系统部署与运维' },
          { label: '鸿蒙生态', detail: '应用开发' },
        ],
      },
      {
        id: 'agents',
        title: '智能体与 AIGC',
        body: 'Agent 工作流、RAG 与工程化落地',
        topics: [
          { label: 'Agent 工作流', detail: '任务拆解与编排' },
          { label: 'RAG', detail: '检索增强生成' },
          { label: '工程化落地', detail: '智能体应用集成' },
        ],
      },
      {
        id: 'security',
        title: 'AI 安全',
        body: '提示词注入、Agent 安全等专题研讨与合法技术交流',
        topics: [
          { label: '提示词注入', detail: '专题研讨' },
          { label: 'Agent 安全', detail: '智能体安全研讨' },
          { label: '技术交流', detail: '在合法范围内开展' },
        ],
      },
    ],
  },
  awards: {
    title: '荣誉成果',
    lead: '按年份和级别浏览竞赛成绩，查看大学生创新训练项目的结项成果。',
    items: [
      {
        title:
          '第十九届「挑战杯」中国青年科技创新「揭榜挂帅」擂台赛 · 国家级一等奖',
        level: '国家级',
        id: 'challenge-cup',
        year: 2025,
        image: '/media/award-challenge-cup.jpg',
      },
      {
        title: 'ISCC2026 总决赛 · 国家级一等奖',
        level: '国家级',
        id: 'iscc-2026',
        visual: '比赛现场',
        year: 2026,
        image: '/media/award-iscc-fallback.jpg',
      },
      {
        title: '第 21 届全国大学生智能汽车竞赛智慧医疗赛道 · 国家级二等奖',
        level: '国家级',
        id: 'smart-car',
        year: 2026,
        image: '/media/award-smartcar.jpg',
      },
      {
        title: '中国国际大学生创新大赛（2026）省赛「智域云戍」· 省级铜奖',
        level: '省级',
        id: 'zhiyu-yunshu',
        visual: '比赛现场',
        year: 2026,
        image: '/media/award-guochuang.jpg',
      },
      {
        title: '「大湾区杯」粤港澳 AI for Science · 省级二等奖',
        level: '省级',
        id: 'greater-bay-area-cup',
        year: 2025,
        image: '/media/award-gba.png',
      },
      {
        title:
          '第十九届全国大学生信息安全竞赛（作品赛）暨第三届「长城杯」网数智安全大赛 · 国家级三等奖',
        level: '国家级',
        id: 'ciscn-2026',
        year: 2026,
        image: '/media/award-ciscn-2026.jpg',
      },
      {
        title: '全国大学生数学建模竞赛（广东赛区）· 省级一等奖',
        level: '省级',
        id: 'cumcm-2024',
        year: 2024,
        image: '/media/award-cumcm-2024.jpg',
      },
      {
        title:
          '「大湾区杯」粤港澳 AI for Science 科技竞赛 · 省级一等奖（银奖）',
        level: '省级',
        id: 'gba-2024',
        year: 2024,
        image: '/media/award-gba-2024.jpg',
      },
      {
        title: '中国国际大学生创新大赛（2024）广东省分赛 · 省级铜奖',
        level: '省级',
        id: 'guochuang-2024',
        year: 2024,
        image: '/media/award-guochuang-2024.jpg',
      },
      {
        title: '第二十一届五一数学建模竞赛 · 省级一等奖',
        level: '省级',
        id: '51mcm-2024',
        year: 2024,
        image: '/media/award-51mcm-2024.jpg',
      },
      {
        title: '华数杯国际大学生数学建模竞赛 · 国家级二等奖',
        level: '国家级',
        id: 'huashubei-2024',
        year: 2024,
        image: '/media/award-huashubei-2024.jpg',
      },
      {
        title: '百度「大模型应用创新挑战赛」· 国家级优秀作品奖',
        level: '国家级',
        id: 'baidu-llm-2023',
        year: 2023,
        image: '/media/award-baidu-llm-2023.jpg',
      },
      {
        title: '第十三届 APMCM 亚太地区大学生数学建模竞赛 · 国际级二等奖',
        level: '国际级',
        id: 'apmcm-2023',
        year: 2023,
        image: '/media/award-apmcm-2023.jpg',
      },
      {
        title: '华数杯国际大学生数学建模竞赛 · 国家级二等奖',
        level: '国家级',
        id: 'huashubei-2023',
        year: 2023,
        image: '/media/award-huashubei-2023.jpg',
      },
      {
        title: '第二十届五一数学建模竞赛 · 省级二等奖',
        level: '省级',
        id: '51mcm-2023',
        year: 2023,
        image: '/media/award-51mcm-2023.jpg',
      },
      {
        id: 'science-communication-2024',
        visual: '赛事海报',
        title: '全国大学生科技传播大赛 · 国家级一等奖',
        year: 2024,
        level: '国家级',
        image: '/media/science-communication-2024.png',
      },
      {
        id: 'lanqiao-python',
        visual: '赛事官网截图',
        title: '蓝桥杯 Python 组 · 省级二等奖',
        year: null,
        level: '省级',
        image: '/media/lanqiao-software.png',
      },
      {
        id: 'huashubei-2025',
        title: '第三届「华数杯」国际大学生数学建模竞赛 · 全国一等奖',
        year: 2025,
        level: '国家级',
        image: '/media/award-huashubei-2025.jpg',
      },
    ],
    researchTitle: '大创科研结项成果',
    researchLead:
      '协会骨干深度参与大学生创新创业训练计划项目，围绕云加密、AI 安全运维与 AIGC 方向完成多项国家级与省级结项。',
    researchProjects: [
      {
        id: 'dachuang-2024-national',
        title: '云环境下多方加密域可逆信息隐藏技术研究',
        level: '2024 年国家级',
        grade: '结项鉴定：优秀',
        year: 2026,
        image: '/media/research-dachuang-2024-national.jpg',
      },
      {
        id: 'dachuang-2025-provincial',
        title: 'AI 赋能自主可控安全运维关键技术研发与应用',
        level: '2025 年省级',
        grade: '结项鉴定：合格',
        year: 2026,
        image: '/media/research-dachuang-2025-provincial.jpg',
      },
      {
        id: 'dachuang-2023-provincial',
        title: '「中国故事」AI 共创链：AIGC 驱动的文化创意众创模式',
        level: '2023 年省级',
        grade: '结项鉴定：合格',
        year: 2026,
        image: '/media/research-dachuang-2023-provincial.jpg',
      },
    ],
  },
  activities: {
    title: '活动动态',
    lead: '从西校区的实验室到全国赛场，看看同学们最近在忙什么。',
    items: [
      {
        id: 'challenge-cup-news',
        title: '「一云多芯」获第十九届「挑战杯」全国一等奖',
        body: '怎样让搭载不同国产芯片的设备在同一朵云上协同工作？在阮剑亮等老师的指导下，团队基于麒麟操作系统开发了「一云多芯」自主可控区域化智能云运维平台。2025 年 11 月，作品在「揭榜挂帅」擂台赛中获得一等奖。',
        date: null,
        endDate: null,
        image: '/media/challenge-cup-ceremony.jpg',
        alt: '第十九届「挑战杯」揭榜挂帅擂台赛现场公布一等奖名单',
        link: { href: '/awards/#challenge-cup', label: '查看获奖证书' },
      },
      {
        id: 'competitions',
        title: '「智域云戍」获国创赛广东省铜奖',
        date: null,
        endDate: null,
        body: '在国创赛上，同学们带来了安全项目「智域云戍」。团队在 2026 年中国国际大学生创新大赛广东省赛中获得铜奖。',
        image: '/media/award-guochuang.jpg',
        alt: '「智域云戍」团队在中国国际大学生创新大赛广师大校决赛现场合影',
      },
      {
        id: 'ciscn-2026-final',
        title: '信息安全国赛总决赛',
        date: '2026-08-19',
        endDate: '2026-08-22',
        body: '在哈尔滨举行的全国总决赛上，队员们展示了用于识别 AI 伪造内容的检测与防御平台，获得全国三等奖。',
        image: '/media/activity-ciscn-2026.jpg',
      },
      {
        id: 'actic-2024-final',
        title: '先进计算国赛总决赛',
        date: '2024-12-01',
        endDate: null,
        body: '代表网络空间安全学院赴四川达州参加第二届全国先进计算技术创新大赛（ACTIC）总决赛，交流算力与人工智能生态实践。',
        image: '/media/activity-actic-2024.jpg',
      },
      {
        id: 'kunpeng-ai-migration',
        title: '技术讲座',
        date: '2026-10-29',
        endDate: null,
        body: '把 AI 应用迁到鲲鹏平台，需要调整哪些环节？我们在科创楼 205 举办了一场面向全校的技术讲座，和同学们一起梳理适配与迁移的过程。',
        image: '/media/activity-lecture.jpg',
      },
      {
        id: 'ai-security-sharing',
        title: '社内分享',
        date: '2026-03-28',
        endDate: null,
        body: '智能体读到一段带有指令的资料时，会把它当成用户的要求吗？这次社内分享围绕提示词注入和智能体安全展开。',
        image: '/media/activity-share.jpg',
      },
      {
        id: 'huawei-harmonyos',
        title: '广师大华为鸿蒙认证专班在深圳结业',
        date: '2026-01-12',
        endDate: null,
        body: '在第三届广东省教育行业信创生态大会上，广师大华为 HCIP-HarmonyOS 认证专班的学员走上台，领取结业证书。典礼在深圳罗湖的鸿蒙生态大厦举行。',
        image: '/media/huawei-harmonyos.jpg',
        alt: '广师大华为认证专班学员手持结业证书与嘉宾在台上合影',
        link: {
          href: 'https://gpnu.edu.cn/info/1037/64434.htm',
          label: '阅读学校报道',
        },
      },
      {
        id: 'paddle',
        logo: {
          src: '/brand/baidu-paddle.png',
          alt: '百度飞桨',
          width: 1175,
          height: 627,
        },
        letters: [
          { name: '陈昊', image: '/media/paddle-chen-hao.png' },
          { name: '钟佳威', image: '/media/paddle-zhong-jiawei.png' },
          { name: '陈郑宇', image: '/media/paddle-chen-zhengyu.png' },
        ],
        title: '百度飞桨领航团',
        body: '2025 年 9 月，陈昊、钟佳威和陈郑宇获聘为广东技术师范大学飞桨领航团团长。三位同学和指导老师一起对接百度飞桨，运营校内开发者团队，组织 AI 学习与实践活动。',
        date: null,
        endDate: null,
        image: null,
      },
      {
        id: 'suiyuan-outreach',
        title: '科普志愿',
        date: '2026-10-13',
        endDate: null,
        body: '在穗园小区的「星火·银龄双护课堂」，同学们和居民聊免疫健康，也讲解如何识别日常生活中的诈骗。',
        image: null,
      },
      {
        id: 'school-visits',
        title: '基层调研',
        date: '2026-10-24',
        endDate: '2026-10-25',
        body: '河源维嘉学校、德庆官圩中学走访，与当地中学交流信息技术科普活动。',
        image: '/media/activity-field.jpg',
      },
    ],
  },
  team: {
    title: '组织架构',
    lead: '认识指导老师、各部门负责人和历届团队。',
    note: '报名时间以学校和协会当期招新通知为准。',
    advisorTitle: '指导老师',
    advisorName: '阮剑亮',
    advisorPortrait: '/media/advisor-ruan.png',
    advisorRole: '博士 · 讲师 · 硕士生导师（2024 年 9 月起）',
    advisorResearch:
      '研究方向包括人工智能算法应用、信息技术应用创新与网络安全。阮老师负责广东省教育行业信创适配中心教育工作组。',
    advisorTags: ['信创与网络安全', '学科交叉研究', '产教融合育人'],
    advisorUrl: 'https://scs.gpnu.edu.cn/info/1046/2024.htm',
    currentTermLabel: '2026 届',
    rosterTitle: '历届骨干',
    rosterNote: '会长团与部门负责人',
    members: [
      { dept: '会长团', role: '会长', name: '谢立人' },
      { dept: '会长团', role: '副会长', name: '陈耀龙' },
      { dept: 'AIGC 部', role: '部长', name: '赵佳仪' },
      { dept: '竞赛部', role: '部长', name: '沈翔' },
      { dept: '宣传部', role: '部长', name: '黄尉淇' },
    ],
    historyTitle: '历届骨干沿革',
    historyLead:
      '从 2024 年创始启航到 2025 届交接成长，记录每一届接棒前行的核心骨干。',
    history: [
      {
        term: '2025 届',
        badge: '第二届',
        summary:
          '设会长团、AIGC 部、鸿蒙部、宣传部，持续拓展国产根技术与智能体实践。',
        members: [
          { dept: '会长团', role: '会长', name: '陈郑宇' },
          { dept: '会长团', role: '副会长', name: '钟佳威' },
          { dept: 'AIGC 部', role: '部长', name: '赵佳仪' },
          { dept: '鸿蒙部', role: '部长', name: '谢立人' },
          { dept: '宣传部', role: '部长', name: '黄尉淇' },
        ],
      },
      {
        term: '2024 届',
        badge: '第一届 · 创始届',
        summary: '创始团队完成社团筹建和章程制定。',
        members: [
          { dept: '会长团', role: '创始会长', name: '陈昊' },
          { dept: '会长团', role: '副会长', name: '钟佳威' },
          { dept: '会长团', role: '副会长', name: '陈郑宇' },
        ],
      },
    ],
    departmentsTitle: '部门职能',
    departmentsLead: '会长团统筹日常工作，AIGC 部、竞赛部和宣传部各有分工。',
    departments: [
      {
        name: '会长团',
        tag: '统筹与协调',
        summary:
          '负责协会整体发展规划、年度工作计划制定与跨部门协作，统筹支持计划申报与校内外产教合作。',
        focus: ['年度规划与目标管理', '产教融合与对外交流', '专项支持计划统筹'],
      },
      {
        name: 'AIGC 部',
        tag: '研发与工程',
        summary:
          '围绕国产根技术（openEuler / 银河麒麟 / 鸿蒙）、大模型智能体工作流与 RAG 开展项目研发与技术沉淀。',
        focus: [
          'Agent / RAG 工程落地',
          'Unix 与国产系统实训',
          '飞书 / ima 研发日志库',
        ],
      },
      {
        name: '竞赛部',
        tag: '赛事与攻坚',
        summary:
          '统筹「挑战杯」「国创赛」「ISCC」「全国大学生信息安全竞赛」「MathorCup」等重点赛事的组队、培训与备赛攻坚。',
        focus: [
          '重点赛事梯队组队',
          '赛前特训与作品打磨',
          '软考中级等资格认证推动',
        ],
      },
      {
        name: '宣传部',
        tag: '品牌与科普',
        summary:
          '负责协会品牌视觉、活动纪实报道、新媒体内容运营以及信创与网络安全科普志愿活动的传播落地。',
        focus: [
          '活动摄影与纪实报道',
          '社团视觉与公众号运营',
          '科普志愿与招新宣发',
        ],
      },
    ],
    charterCallout: {
      text: '了解会员的权利、义务和协会的运作方式。',
      cta: '阅读协会章程',
      href: '/charter/',
    },
  },
  charter: {
    title: '协会章程',
    heading: '我们在协会做什么？',
    intro:
      '我们是广东技术师范大学根技术与智能安全协会。在西校区，同学们围着同一台机器调试软件，也会带着各自的想法组队做项目。',
    practice: [
      {
        title: '在国产电脑上跑通软件',
        body: '换成国产芯片和操作系统，原来的程序还能正常运行吗？在信创适配中心，我们用鲲鹏服务器和国产终端搭环境，在 openEuler、银河麒麟上安装软件，找出不兼容的地方，再一起调试。',
      },
      {
        title: '让智能体查到课程资料',
        body: '我们把课程资料整理成知识库，让智能体先找出相关内容，再回答同学的问题。在 AI 安全分享会上，大家还会讨论，资料里夹带的指令会怎样影响回答。',
      },
      {
        title: '从校内分享走到赛场',
        body: '我们参与广东技术师范大学百度飞桨领航团的运营，组织 AI 学习与实践活动。想把作品带到赛场的同学，可以找队友一起做原型、准备答辩。协会成员曾凭基于麒麟操作系统的云运维平台获得「挑战杯」全国一等奖。',
      },
    ],
    summaryTitle: '会员与协会事务',
    governanceNote: '以下为章程摘要，具体条款以学校备案文本为准。',
    topics: [
      {
        chapters: [1],
        title: '协会宗旨',
        body: '根技术与智能安全协会是广东技术师范大学的学术科技类学生社团。同学们在这里一起研究国产操作系统、人工智能和网络安全，通过技术分享和项目实践互相学习。',
        link: { label: '了解协会', href: '/about/' },
      },
      {
        chapters: [2],
        title: '成为会员',
        body: '广技师在校生认同协会宗旨、愿意遵守章程，均可申请入会。审核通过后，会员可以参加活动和竞赛，享有选举权和被选举权，也应遵守协会决议，按分工完成任务。',
        link: { label: '入会指南', href: '/join/' },
      },
      {
        chapters: [3, 4, 5],
        title: '分工与决策',
        body: '会长团协调各部门工作。会员可以提出建议，在全体成员大会上讨论重要事务、选举负责人。',
        link: { label: '组织架构', href: '/team/' },
      },
      {
        chapters: [6, 7],
        title: '学习与实践',
        body: '会员可参加信创讲座和编程实训，也可以组队参加数学建模竞赛、开发大模型应用。',
        link: { label: '活动动态', href: '/activities/' },
      },
      {
        chapters: [8],
        title: '经费管理',
        body: '经费用于协会日常运作、培训和活动。收支定期向会员公开，重大支出按规定审批。',
      },
      {
        chapters: [9, 10, 11],
        title: '章程修订与解散',
        body: '全体成员大会负责解释章程，并讨论和表决章程修订提案。若协会解散，按规定办理备案和财产清算。',
      },
    ],
  },
  join: {
    title: '加入我们',
    lead: '欢迎广东技术师范大学在读同学。选一个感兴趣的方向，从第一次动手实践开始。',
    funding:
      '项目方案拟支持科研训练、外地参赛和科普活动。经费安排以学校审批结果及当期通知为准。',
    audienceTitle: '学习方向',
    audienceLead:
      '不需要一开始全都会，先选一个最感兴趣的方向切入，在讲座、分享会与实战项目中逐步成长。',
    tracks: [
      {
        id: 'systems',
        title: '国产根技术',
        fit: '适合对 Linux、操作系统底层、信创生态与鸿蒙开发感兴趣的同学',
        starter: '从 openEuler / 银河麒麟虚拟机部署或 HarmonyOS 入门 Demo 开始',
        href: '/tech/#systems',
      },
      {
        id: 'agents',
        title: '智能体与 AIGC',
        fit: '适合想把大模型做成真实产品、探索 Agent 工作流与 RAG 工程落地的同学',
        starter: '从提示词工程、知识库检索与轻量级 Web/工作流应用练手',
        href: '/tech/#agents',
      },
      {
        id: 'security',
        title: 'AI 安全',
        fit: '适合关注网络空间安全、大模型提示词注入防护与智能体安全边界的同学',
        starter: '从安全基础、合法合规的提示词攻防研讨与 CTF/ISCC 备赛起步',
        href: '/tech/#security',
      },
    ],
    processTitle: '加入流程',
    processLead:
      '协会按学期集中招新。平时也可以来听公开讲座，课后和各方向的同学交流。',
    steps: [
      {
        step: '01',
        title: '了解技术方向与章程',
        detail: '先了解各方向在做的项目，阅读章程中的会员权利与义务。',
      },
      {
        step: '02',
        title: '关注当期招新通知',
        detail:
          '留意开学季社团招新百团大战、学院通知与当期招新海报公布的官方报名入口。',
      },
      {
        step: '03',
        title: '参加技术分享',
        detail:
          '参加面向全校开放的鲲鹏/信创讲座或社内技术分享会，和各部门骨干面对面交流。',
      },
      {
        step: '04',
        title: '加入项目或竞赛队伍',
        detail:
          '和感兴趣的同学组队，准备「挑战杯」、国创赛、ISCC，或参与科普活动。',
      },
    ],
    noticeTitle: '招新与报名',
    noticeBody:
      '报名表、面试安排和交流群入口会随当期招新海报发布。请留意学院通知和学校社团管理平台。',
    rightsTitle: '会员权益',
    rights: [
      '参加协会组织的各类技术讲座、专题研讨、工作坊与竞赛辅导',
      '优先获取社团沉淀的学习资料、竞赛经验与产教融合实践机会',
      '参与「挑战杯」「国创赛」「ISCC」等赛事组队与项目孵化',
      '依据《社团章程》享有选举权、被选举权及对协会工作的建议权',
    ],
  },
  footerExtraLinks: [
    { label: '协会章程', href: '/charter/' },
    { label: '加入我们', href: '/join/' },
  ],
  links: {
    title: '友情链接',
    headline: '学校、开发者社区与技术博客',
    body: '查阅系统文档、下载开发工具，也可以读读同学们的技术笔记。',
    items: [
      {
        id: 'school',
        icon: '/brand/links/school.png',
        name: '广东技术师范大学',
        blurb: '协会所在学校官网',
        href: 'https://www.gpnu.edu.cn/',
        tag: '学校',
      },
      {
        id: 'openeuler',
        icon: '/brand/links/openeuler.ico',
        name: 'openEuler',
        blurb: '开放原子开源欧拉社区',
        href: 'https://www.openeuler.org/',
        tag: '开源',
      },
      {
        id: 'kylin',
        icon: '/brand/links/kylin.png',
        name: '银河麒麟',
        blurb: '国产操作系统与信创生态',
        href: 'https://www.kylinos.cn/',
        tag: '开源',
      },
      {
        id: 'harmonyos',
        icon: '/brand/links/harmonyos.ico',
        name: 'HarmonyOS',
        blurb: '鸿蒙操作系统开发者入口',
        href: 'https://developer.huawei.com/consumer/cn/harmonyos/',
        tag: '开源',
      },
      {
        id: 'kunpeng',
        icon: '/brand/links/kunpeng.png',
        name: '鲲鹏社区',
        blurb: '鲲鹏计算产业与开发者资源',
        href: 'https://www.hikunpeng.com/',
        tag: '产教',
      },
      {
        id: 'openatom',
        icon: '/brand/links/openatom.png',
        name: '开放原子开源基金会',
        blurb: 'openEuler 等开源项目孵化平台',
        href: 'https://www.openatom.org/',
        tag: '开源',
      },
      {
        id: 'expl0rer-ct',
        icon: '/brand/links/expl0rer-ct.ico',
        name: 'Expl0rer.Ct',
        blurb: '网络安全与 CTF 技术博客',
        href: 'https://expl0rer.top/',
        tag: '技术',
      },
      {
        id: 'moyuan',
        icon: 'https://moyuan10086.github.io/images/newnewlogo.png',
        name: "Moyuan's website",
        href: 'https://moyuan10086.github.io/',
        blurb: '保持好奇，认真构建。网络安全 · 密码学 · AI Agent 工程',
        tag: '技术',
      },
    ],
  },
} as const
