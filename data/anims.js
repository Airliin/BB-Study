/* =========================================================
 * data/anims.js —— 动画演示登记（契约：window.DSH_ANIMS）
 * 字段：{id,title,desc,topics,file,cards}
 * file 为相对 app\ 的路径；动画页在 iframe sandbox 内运行并 postMessage 回报高度
 * ========================================================= */
window.DSH_ANIMS = [
  { id: "anim-demo-bbt",
    title: "基础体温曲线演示",
    desc: "可拖动日期标记查看当日体温与阶段说明。演示占位 · 内容将按教材校准。",
    note: "演示占位 · 内容将按教材校准",
    topics: ["排卵与受孕"],
    file: "anims/demo-bbt/index.html",
    cards: ["seed-xiehe-p138"] },

  { id: "anim-bbt-curve",
    title: "基础体温曲线：双相怎么读",
    desc: "教材第137页示例曲线逐值再现：拖动标记逐日查看温度与阶段，可播放全周期，可开关排卵日/高温期/易孕期标注。双相≠一定排卵（误导比例13%~44%），单相≠没排卵。",
    note: "教材校准版：数据逐点取自《协和专家教你完美备孕》第137页示例曲线",
    topics: ["排卵与受孕"],
    file: "anims/bbt-curve/index.html",
    cards: ["seed-xiehe-p138", "c-xiehe-p136"] },

  { id: "anim-cycle-stages",
    title: "月经周期与排卵：28天四阶段",
    desc: "28天周期轮盘可拖动/播放：月经期(1~7天)、卵泡期(8~13天)、黄体前期/排卵期(14~21天)、黄体后期(22~28天)，逐阶段显示教材小档案（身体状况/受孕可能性/调养重点，逐字取自协和 p28-31）；易孕窗口并列标注主干书 p34（第11~15天）与 p35 日程表法（第10~17天）。",
    note: "教材校准版：四阶段起止与全部字段文字逐字取自 xiehe_p028~031_text.md；易孕窗口 beiyun_p034（排卵前3天到排卵后1天→28天例第11~15天）为主、beiyun_p035 日程表法（最短-18/最长-11→28天规律第10~17天）并列；xiehe p30「第14~15天这两天最容易受孕」注明。周期25~35天口径 xiehe p031。",
    topics: ["排卵与受孕"],
    file: "anims/anim-cycle-stages/index.html",
    cards: ["c-xiehe-p028", "c-shouce-p018"] },

  { id: "anim-fertilization",
    title: "受精与着床：生命的第一周",
    desc: "卵子排出→精子生成→受精卵形成→分裂与运送→着床→形成胚胎，六段可步进/自动播放演示，每段标注教材出处页码；时间与形态数据逐条取自底稿。",
    note: "教材校准版：六段文字取自 beiyun_p024「受孕的经过」（主干书，逐字）、yunqian_p028、suishou_p010~013；着床时间线 beiyun_p109「胎宝宝大事记」第14天排卵受精/第21天植入子宫内膜。口径差异留痕：卵子寿命 yunqian p28（12~24小时）vs suishou p12（约48小时）；一次射精精子数 beiyun p24（6000万~2亿，主干书为主）vs yunqian p28（2.5亿~5亿）。",
    topics: ["排卵与受孕"],
    file: "anims/anim-fertilization/index.html",
    cards: ["c-yunqian-p028"] },

  { id: "anim-fertile-window",
    title: "易孕窗口日历",
    desc: "输入周期长度（25~35天）与最短/最长周期，月历按天高亮两套教材口径的易孕窗口：窗口A=排卵前3天到排卵后1天（主干书 p34，排卵日按 p35 向前推14天推算），窗口B=日程表法（最短-18/最长-11，p35）。点任意一天查看说明。",
    note: "教材校准版：公式全部照录 beiyun_p034/p035 原文（无教材外推算）；周期天数输入范围25~35据 xiehe_p031「正常的月经周期在25~35天」；月经期第1~7天据 xiehe_p028。28天默认值下窗口A=第11~15天、窗口B=第10~17天，与底稿示例一致；两窗口口径并列，以 p34 为主。",
    topics: ["排卵与受孕"],
    file: "anims/anim-fertile-window/index.html",
    cards: ["c-shouce-p020", "c-beiyun-p034"] },

  { id: "anim-edd-280d",
    title: "预产期与280天孕程月历",
    desc: "选择末次月经第一天，显示预产期（日历法280天为主，公式法月份±3/9、日期+7并列）与10孕月×280天孕程月历，逐周/逐月高亮，逐日点看教材「胎宝宝大事记」发育里程碑。",
    note: "教材校准版：预产期公式照录 xiehe_p157/yunqian_p244（月份减3或加9、日期加7大于30减30），周期修正（35天推迟7天/25天提前3天）同页；280天/40周据 beiyun_p110「第280天·第40周·临产」；孕月划分（孕N月=第4N-3~4N周）据 beiyun p41/p61/p81 等孕月章标题与 p109-110 表内标注；逐周里程碑逐字取自 beiyun_p109~110「胎宝宝大事记」（第84天底稿OCR残缺，按「拿不准宁可省略」不收录）。两法相差1~2天已注明（xiehe p159 注）。",
    topics: ["胎儿发育", "排卵与受孕"],
    file: "anims/anim-edd-280d/index.html",
    cards: ["c-xiehe-p157"] }
];