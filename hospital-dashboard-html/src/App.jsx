import { useCallback, useLayoutEffect, useMemo, useRef, useState } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  Pulse,
  ArrowsClockwise,
  Bell,
  Buildings,
  CalendarBlank,
  CaretDown,
  CaretLeft,
  CaretRight,
  ChartLineUp,
  Check,
  CheckCircle,
  ClipboardText,
  CloudArrowUp,
  FileArrowUp,
  FileText,
  FirstAidKit,
  GearSix,
  GridFour,
  Info,
  Invoice,
  MagnifyingGlass,
  Package,
  Receipt,
  Scales,
  SealCheck,
  ShieldCheck,
  Sparkle,
  SquaresFour,
  Stack,
  Ticket,
  TrendUp,
  UploadSimple,
  UserCircle,
  UsersThree,
  Wallet,
  WarningCircle,
  X,
} from "@phosphor-icons/react";
import "./styles.css";

gsap.registerPlugin(ScrollTrigger);

const navItems = [
  { label: "综合工作台", icon: GridFour },
  { label: "收缴管理", icon: Wallet },
  { label: "数电发票", icon: Invoice },
  { label: "对账管理", icon: Scales },
  { label: "统计分析", icon: ChartLineUp },
  { label: "智能收单", icon: Stack },
  { label: "系统管理", icon: GearSix },
];

const metrics = [
  { label: "今日收款", value: "312.58", unit: "万元", change: "+12.6%", tone: "blue", icon: Wallet, trend: "up" },
  { label: "待核销", value: "26", unit: "笔", change: "−8.33%", tone: "mint", icon: ClipboardText, trend: "down" },
  { label: "开票成功", value: "98.7", unit: "%", change: "+1.32%", tone: "purple", icon: SealCheck, trend: "up" },
  { label: "凭证风险", value: "8", unit: "项", change: "+2项", tone: "red", icon: WarningCircle, trend: "up" },
];

const taskCards = [
  { id: "receivable", title: "应收导入", status: "待处理", number: "1,248", unit: "笔", progress: 72, tone: "blue", icon: CloudArrowUp, detailTitle: "应收款导入待确认", detailCode: "AR-20260807-028", fields: [["所属组织", "门诊收费中心"], ["负责人", "财务科 王琳"], ["截止时间", "今日 15:30"], ["当前状态", "待确认"], ["优先级", "中"]], suggestion: "检测到 3 条客户信息缺失，建议先补全后再提交批量核验。" },
  { id: "orders", title: "缴费订单", status: "待处理", number: "145", unit: "笔", progress: 75, tone: "blue", icon: Receipt, detailTitle: "缴费订单待核销", detailCode: "PAY-20260807-145", fields: [["所属项目", "门诊住院缴费"], ["负责人", "收缴组 刘洋"], ["截止时间", "今日 16:00"], ["当前状态", "处理中"], ["优先级", "中"]], suggestion: "当前有 26 笔订单待核销，其中 4 笔支付回单需要人工复核。" },
  { id: "confirm", title: "办理确认", status: "待确认", number: "326", unit: "笔", progress: 60, tone: "blue", icon: CheckCircle, detailTitle: "办理事项待确认", detailCode: "CONF-20260807-326", fields: [["所属组织", "河南省人民医院"], ["负责人", "业务组 赵宁"], ["截止时间", "今日 17:00"], ["当前状态", "待确认"], ["优先级", "中"]], suggestion: "有 12 笔事项已完成收款，建议批量确认并同步凭证状态。" },
  { id: "invoice", title: "数电开票", status: "进行中", number: "1,352", unit: "笔", progress: 87, tone: "mint", icon: FileText, detailTitle: "开票审核待处理", detailCode: "INV-20260807-012", fields: [["所属项目", "门诊住院缴费"], ["负责人", "财务科 李敏"], ["截止时间", "今日 16:00"], ["当前状态", "待审核"], ["优先级", "高"]], suggestion: "建议优先审核今日截止的高优先级任务，预计可降低 2 项凭证风险。" },
  { id: "archive", title: "凭证归集", status: "待归集", number: "238", unit: "笔", progress: 68, tone: "purple", icon: Package, detailTitle: "凭证归集待处理", detailCode: "VCH-20260807-238", fields: [["所属项目", "电子凭证中心"], ["负责人", "档案组 陈晨"], ["截止时间", "今日 18:00"], ["当前状态", "待归集"], ["优先级", "中"]], suggestion: "有 18 笔发票已开具但尚未完成归集，建议在今日下班前处理。" },
  { id: "risk", title: "风险核验", status: "待核验", number: "18", unit: "笔", progress: 38, tone: "amber", icon: ShieldCheck, detailTitle: "凭证风险核验", detailCode: "RISK-20260807-018", fields: [["风险类型", "重复凭证"], ["负责人", "风控组 周敏"], ["截止时间", "今日 14:00"], ["当前状态", "待核验"], ["优先级", "高"]], suggestion: "发现 8 项风险提示，其中 2 项需要关联原始订单进行人工确认。" },
  { id: "done", title: "对账完成", status: "已完成", number: "96", unit: "笔", progress: 92, tone: "purple", icon: Check, detailTitle: "昨日对账已完成", detailCode: "REC-20260806-096", fields: [["所属组织", "财务共享中心"], ["负责人", "对账组 郑凯"], ["完成时间", "昨日 18:20"], ["当前状态", "已完成"], ["优先级", "低"]], suggestion: "昨日对账已完成，差异项全部进入跟进队列。" },
];

const activity = [
  ["应收导入", "完成", "08:30"],
  ["缴费订单", "进行中", "09:15"],
  ["办理确认", "待确认", "09:40"],
  ["数电开票", "进行中", "10:00"],
  ["凭证归集", "待开始", "11:00"],
  ["风险核验", "待开始", "14:00"],
  ["对账完成", "待开始", "16:00"],
];

function GlassIcon({ icon: Icon, size = 20, weight = "regular" }) {
  return <Icon size={size} weight={weight} aria-hidden="true" />;
}

function App() {
  const [activeNav, setActiveNav] = useState("综合工作台");
  const [activeTab, setActiveTab] = useState("全部任务");
  const [selectedId, setSelectedId] = useState("invoice");
  const [query, setQuery] = useState("");
  const [toast, setToast] = useState("");
  const rootRef = useRef(null);
  const stageRef = useRef(null);
  const carouselRef = useRef(null);
  const touchStartRef = useRef(null);
  const selectionDirectionRef = useRef(1);

  const selectedCard = useMemo(() => taskCards.find((card) => card.id === selectedId) ?? taskCards[3], [selectedId]);
  const selectedIndex = useMemo(() => taskCards.findIndex((card) => card.id === selectedId), [selectedId]);
  const filteredCards = useMemo(() => {
    if (!query.trim()) return taskCards;
    return taskCards.filter((card) => `${card.title}${card.status}${card.number}`.includes(query.trim()));
  }, [query]);

  const notify = (message) => {
    setToast(message);
    window.setTimeout(() => setToast(""), 2200);
  };

  const selectTask = useCallback((nextId, direction = 0) => {
    if (nextId === selectedId) return;
    selectionDirectionRef.current = direction || (taskCards.findIndex((card) => card.id === nextId) > selectedIndex ? 1 : -1);
    setSelectedId(nextId);
  }, [selectedId, selectedIndex]);

  const moveSelection = useCallback((delta) => {
    const nextIndex = Math.min(taskCards.length - 1, Math.max(0, selectedIndex + delta));
    if (nextIndex !== selectedIndex) selectTask(taskCards[nextIndex].id, delta);
  }, [selectTask, selectedIndex]);

  const handleCarouselKeyDown = (event) => {
    if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
      event.preventDefault();
      moveSelection(event.key === "ArrowLeft" ? -1 : 1);
    }
  };

  const handlePointerDown = (event) => {
    touchStartRef.current = { x: event.clientX, y: event.clientY };
  };

  const handlePointerUp = (event) => {
    if (!touchStartRef.current) return;
    const distanceX = event.clientX - touchStartRef.current.x;
    const distanceY = event.clientY - touchStartRef.current.y;
    touchStartRef.current = null;
    if (Math.abs(distanceX) > 42 && Math.abs(distanceX) > Math.abs(distanceY)) {
      moveSelection(distanceX > 0 ? -1 : 1);
    }
  };

  useLayoutEffect(() => {
    const root = rootRef.current;
    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();
      mm.add({ reduceMotion: "(prefers-reduced-motion: reduce)", desktop: "(min-width: 960px)" }, ({ conditions }) => {
        const { reduceMotion, desktop } = conditions;
        if (reduceMotion) return;

        const intro = gsap.timeline({ defaults: { duration: 0.22, ease: "power2.out" } });
        intro.from(".sidebar, .topbar", { autoAlpha: 0, y: -8 })
          .from(".metric-card", { autoAlpha: 0, y: 8, stagger: 0.035 }, "-=0.08")
          .from(".board-shell, .detail-panel", { autoAlpha: 0, y: 8, stagger: 0.05 }, "-=0.1");

        gsap.utils.toArray(".scroll-reveal").forEach((element) => {
          if (element.getBoundingClientRect().top < window.innerHeight * 0.96) return;
          gsap.from(element, {
            autoAlpha: 0,
            y: 8,
            duration: 0.22,
            ease: "power2.out",
            scrollTrigger: { trigger: element, start: "clamp(top 88%)", once: true },
          });
        });

        if (desktop) {
          const carouselTween = gsap.fromTo(".carousel-track", {
            xPercent: -1.2,
          }, {
            xPercent: 1.2,
            ease: "none",
            scrollTrigger: {
              trigger: stageRef.current,
              start: "clamp(top bottom)",
              end: "clamp(bottom top)",
              scrub: 0.8,
            },
          });
          gsap.to(".timeline-progress", {
            scaleX: 1,
            transformOrigin: "left center",
            ease: "none",
            scrollTrigger: { trigger: ".timeline-panel", start: "clamp(top 88%)", end: "clamp(top 64%)", scrub: 0.35 },
          });
          return () => carouselTween.kill();
        }
        return undefined;
      });
      ScrollTrigger.refresh();
      return () => mm.revert();
    }, root);
    return () => ctx.revert();
  }, []);

  useLayoutEffect(() => {
    const root = rootRef.current;
    if (!root) return undefined;
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const desktop = window.matchMedia("(min-width: 960px)").matches;
    const direction = selectionDirectionRef.current;
    const ctx = gsap.context(() => {
      const cards = gsap.utils.toArray(".task-card");
      const selectedPosition = taskCards.findIndex((card) => card.id === selectedId);
      const ringSpacing = Math.max(108, Math.min(136, (carouselRef.current?.clientWidth ?? 900) / 6.7));

      gsap.to(cards, {
        x: (index, element) => {
          const cardIndex = Number(element.dataset.taskIndex);
          return desktop ? (cardIndex - selectedPosition) * ringSpacing : 0;
        },
        xPercent: desktop ? -50 : 0,
        y: (index, element) => desktop ? Math.abs(Number(element.dataset.taskIndex) - selectedPosition) * 9 : 0,
        scaleX: (index, element) => {
          const distance = Math.abs(Number(element.dataset.taskIndex) - selectedPosition);
          return desktop ? (distance === 0 ? 1.15 : Math.max(0.92, 1 - distance * 0.018)) : 1;
        },
        scaleY: (index, element) => {
          const distance = Math.abs(Number(element.dataset.taskIndex) - selectedPosition);
          return desktop ? (distance === 0 ? 1.08 : Math.max(0.94, 1 - distance * 0.014)) : 1;
        },
        rotationY: (index, element) => desktop ? Math.max(-22, Math.min(22, (selectedPosition - Number(element.dataset.taskIndex)) * 5.8)) : 0,
        rotationZ: 0,
        autoAlpha: (index, element) => desktop ? (Number(element.dataset.taskIndex) === selectedPosition ? 1 : Math.max(0.84, 0.98 - Math.abs(Number(element.dataset.taskIndex) - selectedPosition) * 0.035)) : 1,
        z: (index, element) => {
          const distance = Math.abs(Number(element.dataset.taskIndex) - selectedPosition);
          return desktop ? (distance === 0 ? 70 : Math.max(-16, 24 - distance * 12)) : 0;
        },
        zIndex: (index, element) => desktop ? 20 - Math.abs(Number(element.dataset.taskIndex) - selectedPosition) : 1,
        duration: reduceMotion ? 0 : 0.38,
        ease: "power2.out",
        overwrite: "auto",
        onStart: () => gsap.set(cards, { willChange: "transform,opacity" }),
        onComplete: () => gsap.set(cards, { clearProps: "willChange" }),
      });

      const detailTimeline = gsap.timeline({ defaults: { duration: reduceMotion ? 0 : 0.22, ease: "power2.out" } });
      detailTimeline.fromTo(".detail-content > *", {
        autoAlpha: reduceMotion ? 1 : 0,
        y: reduceMotion ? 0 : 8 * direction,
      }, {
        autoAlpha: 1,
        y: 0,
        stagger: reduceMotion ? 0 : 0.018,
        clearProps: "transform,opacity,visibility",
      });

      gsap.fromTo(".timeline-step.is-task-focus", {
        scale: reduceMotion ? 1 : 0.94,
        autoAlpha: reduceMotion ? 1 : 0.65,
      }, {
        scale: 1,
        autoAlpha: 1,
        duration: reduceMotion ? 0 : 0.22,
        ease: "power2.out",
      });

      gsap.to(".timeline-selection-progress", {
        scaleX: Math.max(0.08, (selectedPosition + 1) / taskCards.length),
        transformOrigin: "left center",
        duration: reduceMotion ? 0 : 0.32,
        ease: "power2.out",
        overwrite: "auto",
      });
    }, root);

    return () => ctx.revert();
  }, [query, selectedId]);

  return (
    <div className="app-root" ref={rootRef}>
      <aside className="sidebar glass-panel" aria-label="主导航">
        <div className="brand-lockup">
          <div className="brand-mark"><GlassIcon icon={FirstAidKit} size={28} weight="duotone" /></div>
          <div><strong>河南省人民医院</strong><span>综合缴费及凭证管理</span></div>
        </div>
        <nav className="nav-list">
          {navItems.map(({ label, icon }) => {
            const Icon = icon;
            const active = activeNav === label;
            return <button key={label} className={`nav-item ${active ? "is-active" : ""}`} onClick={() => { setActiveNav(label); notify(`已切换至${label}`); }} aria-current={active ? "page" : undefined}>
              <GlassIcon icon={Icon} size={20} weight={active ? "fill" : "regular"} /><span>{label}</span>{active && <span className="active-rail" />}
            </button>;
          })}
        </nav>
        <div className="sidebar-date glass-panel" aria-label="当前时间">
          <CalendarBlank size={17} weight="duotone" />
          <div><strong>2025-06-04 10:30:45</strong><span>星期三</span></div>
        </div>
        <div className="sidebar-user">
          <div className="avatar"><GlassIcon icon={UserCircle} size={26} weight="duotone" /></div>
          <div><strong>系统管理员</strong><span>财务科</span></div>
          <CaretDown size={16} />
        </div>
      </aside>

      <div className="page-content">
        <header className="topbar glass-panel">
          <div className="topbar-title"><div className="app-icon"><GlassIcon icon={SquaresFour} size={22} weight="duotone" /></div><div><h1>综合工作台</h1><p>经营与凭证状态总览 <Info size={14} /></p></div></div>
          <label className="search-field"><MagnifyingGlass size={18} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="搜索订单、凭证或业务…" aria-label="搜索订单、凭证或业务" />{query && <button onClick={() => setQuery("")} aria-label="清除搜索"><X size={15} /></button>}</label>
          <div className="topbar-actions"><button className="icon-button" aria-label="查看通知" onClick={() => notify("暂无新的系统通知")}><Bell size={20} /><i>12</i></button><button className="icon-button" aria-label="查看消息" onClick={() => notify("暂无新的消息")}><ClipboardText size={20} /><i className="red-dot">5</i></button><button className="primary-button" onClick={() => notify("新建收缴项目已打开")}><PlusIcon /><span>新建收缴项目</span></button><div className="topbar-user"><div className="avatar"><GlassIcon icon={UserCircle} size={28} weight="duotone" /></div><div><strong>财务管理员</strong><span>系统管理员</span></div><CaretDown size={15} /></div></div>
        </header>

        <main className="dashboard-main">
          <section className="metrics-grid scroll-reveal" aria-label="经营指标">
            {metrics.map(({ label, value, unit, change, tone, icon, trend }) => <article className={`metric-card glass-panel tone-${tone}`} key={label}>
              <div className="metric-icon"><GlassIcon icon={icon} size={23} weight="duotone" /></div><div className="metric-copy"><p>{label}</p><div className="metric-value"><strong>{value}</strong><span>{unit}</span></div><small>较昨日 <b className={trend === "down" ? "positive" : tone === "red" ? "negative" : "positive"}>{change}</b></small></div><MiniSpark tone={tone} />
            </article>)}
          </section>

          <section className="dashboard-stage" ref={stageRef}>
            <div className="board-shell glass-panel scroll-reveal">
              <div className="section-heading"><div><h2>业务任务看板</h2><p>集中查看各业务环节与凭证状态</p></div><div className="segmented-control">{["全部任务", "我负责的", "待处理"].map((tab) => <button key={tab} className={activeTab === tab ? "is-active" : ""} onClick={() => setActiveTab(tab)}>{tab}</button>)}</div><div className="board-tools"><button className="mini-button" aria-label="上一张任务卡" disabled={selectedIndex === 0} onClick={() => moveSelection(-1)}><CaretLeft size={18} /></button><button className="mini-button" aria-label="下一张任务卡" disabled={selectedIndex === taskCards.length - 1} onClick={() => moveSelection(1)}><CaretRight size={18} /></button></div></div>
              <div className="board-body">
                <div className="task-groups">
                  {[{ label: "收缴业务", count: 12, icon: Wallet, tone: "blue" }, { label: "发票业务", count: 6, icon: Invoice, tone: "mint" }, { label: "智能收单", count: 8, icon: Sparkle, tone: "purple" }].map(({ label, count, icon, tone }) => <button className={`group-card tone-${tone}`} key={label} onClick={() => notify(`${label}共有${count}项待处理任务`)}><div className="group-icon"><GlassIcon icon={icon} size={19} weight="duotone" /></div><div><strong>{label}</strong><span>{activeTab === "待处理" ? "待处理" : "业务任务"}</span></div><b>{count}</b><CaretRight size={16} /></button>)}
                </div>
                <div className="carousel-window" ref={carouselRef} role="listbox" aria-label={`业务任务，当前第 ${selectedIndex + 1} 项，共 ${taskCards.length} 项`} aria-activedescendant={`task-card-${selectedId}`} tabIndex={0} onKeyDown={handleCarouselKeyDown} onPointerDown={handlePointerDown} onPointerUp={handlePointerUp}>
                  <div className="carousel-track">{filteredCards.map((card) => { const cardIndex = taskCards.findIndex((item) => item.id === card.id); return <TaskCard key={card.id} card={card} index={cardIndex} offset={cardIndex - selectedIndex} total={taskCards.length} selected={card.id === selectedId} onSelect={() => selectTask(card.id)} />; })}</div>
                  <button className="carousel-arrow left" aria-label="上一张任务卡" disabled={selectedIndex === 0} onClick={() => moveSelection(-1)}><CaretLeft size={20} /></button><button className="carousel-arrow right" aria-label="下一张任务卡" disabled={selectedIndex === taskCards.length - 1} onClick={() => moveSelection(1)}><CaretRight size={20} /></button>
                  <div className="carousel-dots" aria-label="任务位置">{taskCards.map((card, index) => <button key={card.id} aria-label={`切换到第 ${index + 1} 项：${card.title}`} className={selectedId === card.id ? "is-active" : ""} onClick={() => selectTask(card.id)} />)}</div>
                </div>
              </div>
              <div className="stage-completion" aria-label={`整体进度 ${selectedCard.progress}%`}><strong>{selectedCard.progress}%</strong><span>完成率</span><div className="completion-track"><i style={{ width: `${selectedCard.progress}%` }} /></div></div>
            </div>

            <aside className="detail-panel glass-panel scroll-reveal" aria-live="polite" aria-atomic="true">
              <div className="detail-heading"><div><Sparkle size={18} weight="duotone" /><h2>智能详情</h2></div><button className="icon-button" aria-label="刷新详情" onClick={() => notify("详情已刷新")}><ArrowsClockwise size={18} /></button></div>
              <div className="detail-content"><div className="detail-task"><span className="status-pill"><Pulse size={14} /> 当前任务</span><code>{selectedCard.detailCode}</code><h3>{selectedCard.detailTitle}</h3><dl>{selectedCard.fields.map(([label, value]) => <div key={label}><dt>{label}</dt><dd className={label === "优先级" && value === "高" ? "danger-text" : label === "当前状态" ? "warning-text" : ""}>{value}</dd></div>)}</dl><div className="detail-actions"><button className="secondary-button" onClick={() => notify("详情抽屉已打开")}>查看详情</button><button className="primary-button" onClick={() => notify("已进入处理流程")}>立即处理</button></div></div><div className="ai-box"><div className="ai-title"><Sparkle size={17} weight="fill" /><strong>AI助手建议</strong><button aria-label="刷新建议" onClick={() => notify("AI 建议已更新")}><ArrowsClockwise size={15} /></button></div><p>{selectedCard.suggestion}</p></div></div>
            </aside>
          </section>

          <section className="timeline-panel glass-panel scroll-reveal" aria-label="今日业务进度"><div className="timeline-heading"><div><h2>今日业务进度</h2><p>同步各业务节点的实时处理状态</p></div><button className="date-button"><CalendarBlank size={17} />2026年08月07日<CaretDown size={15} /></button></div><div className="timeline"><div className="timeline-progress" /><div className="timeline-selection-progress" /><div className="today-marker"><span>今天 10:00</span></div>{activity.map(([label, status, time], index) => <div className={`timeline-step ${status === "进行中" ? "current" : status === "完成" ? "complete" : ""} ${label === selectedCard.title ? "is-task-focus" : ""}`} key={label} style={{ left: `${2 + index * (96 / (activity.length - 1))}%` }} aria-current={label === selectedCard.title ? "step" : undefined}><span className="timeline-dot" /><strong>{time}</strong><b>{label}</b><small>{label === selectedCard.title ? "当前焦点" : status}</small></div>)}</div></section>
          <section className="below-fold glass-panel scroll-reveal"><div><span className="eyebrow">运营观察</span><h2>把每一笔收款都沉淀为可追溯的凭证</h2><p>从应收导入到归档对账，统一看见业务状态、风险提示和待处理事项。</p></div><div className="below-stats"><div><strong>4</strong><span>外部系统已连接</span></div><div><strong>98.7%</strong><span>开票成功率</span></div><div><strong>1,352</strong><span>今日开票笔数</span></div></div></section>
        </main>
      </div>
      {toast && <div className="toast" role="status"><CheckCircle size={18} weight="fill" />{toast}</div>}
    </div>
  );
}

function TaskCard({ card, index, offset, total, selected, onSelect }) {
  const Icon = card.icon;
  return <button id={`task-card-${card.id}`} data-task-index={index} style={{ "--card-offset": offset }} className={`task-card tone-${card.tone} ${selected ? "is-selected" : ""}`} onClick={onSelect} role="option" aria-selected={selected} aria-label={`第 ${index + 1} 项，共 ${total} 项，${card.title}，${card.status}，进度 ${card.progress}%`} tabIndex={selected ? 0 : -1}><div className="task-card-head"><span>{card.title}</span>{selected && <CheckCircle size={18} weight="fill" />}</div><div className="task-card-icon"><GlassIcon icon={Icon} size={40} weight="duotone" /></div><div className="task-card-meta"><span>{card.status}</span><strong>{card.number}<small>{card.unit}</small></strong></div><div className="progress-track"><span style={{ width: `${card.progress}%` }} /></div><small className="progress-label">{card.progress}%</small></button>;
}

function MiniSpark({ tone }) {
  const Icon = tone === "red" ? WarningCircle : tone === "purple" ? TrendUp : Pulse;
  return <div className={`mini-spark spark-${tone}`}><GlassIcon icon={Icon} size={20} weight="duotone" /><span /><span /><span /><span /><span /></div>;
}

function PlusIcon() { return <span className="plus-icon">+</span>; }

export { App };
