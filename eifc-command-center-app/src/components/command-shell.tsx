"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { useEffect, useMemo, useState } from "react";
import type { EifcRole } from "@/lib/access-control";
import { canViewSection } from "@/lib/access-control";
import { signOutUser } from "@/../../app/workspace/actions";

const options = [
  { code: "id", name: "Bahasa Indonesia", dir: "ltr" },
  { code: "en", name: "English", dir: "ltr" },
  { code: "zh", name: "中文", dir: "ltr" },
  { code: "ar", name: "العربية", dir: "rtl" },
  { code: "ja", name: "日本語", dir: "ltr" },
  { code: "ko", name: "한국어", dir: "ltr" },
  { code: "de", name: "Deutsch", dir: "ltr" },
  { code: "fr", name: "Français", dir: "ltr" },
  { code: "es", name: "Español", dir: "ltr" },
  { code: "pt", name: "Português", dir: "ltr" },
  { code: "hi", name: "हिन्दी", dir: "ltr" },
  { code: "he", name: "עברית", dir: "rtl" },
  { code: "ru", name: "Русский", dir: "ltr" },
] as const;

type Lang = (typeof options)[number]["code"];
type Copy = {
  title: string; subtitle: string; overview: string; regulatory: string;
  risk: string; governance: string; capital: string; portfolio: string;
  workstreams: string; reports: string; source: string; disconnected: string;
  signout: string; day: string; night: string; private: string;
};

const copy: Record<Lang, Copy> = {
  id: {title:"Pusat Komando Eksekutif EIFC",subtitle:"Kesiapan kelembagaan · regulasi · risiko · portofolio",overview:"Ikhtisar",regulatory:"Regulasi & Legal",risk:"Risiko & Kepatuhan",governance:"Tata Kelola & Aksi",capital:"Modal & Likuiditas",portfolio:"Portofolio Proyek",workstreams:"Program Kerja",reports:"Laporan",source:"Sumber data",disconnected:"Belum tersambung",signout:"Keluar",day:"Mode siang",night:"Mode malam",private:"Workspace internal"},
  en: {title:"EIFC Executive Command Center",subtitle:"Institutional readiness · regulation · risk · portfolio",overview:"Overview",regulatory:"Regulatory & Legal",risk:"Risk & Compliance",governance:"Governance & Actions",capital:"Capital & Liquidity",portfolio:"Project Portfolio",workstreams:"Workstreams",reports:"Reports",source:"Data source",disconnected:"Not connected",signout:"Sign out",day:"Day mode",night:"Night mode",private:"Private workspace"},
  zh: {title:"EIFC 执行指挥中心",subtitle:"机构准备 · 监管 · 风险 · 项目组合",overview:"总览",regulatory:"法规与法律",risk:"风险与合规",governance:"治理与行动",capital:"资本与流动性",portfolio:"项目组合",workstreams:"工作流",reports:"报告",source:"数据源",disconnected:"尚未连接",signout:"退出",day:"日间模式",night:"夜间模式",private:"内部工作区"},
  ar: {title:"مركز القيادة التنفيذي EIFC",subtitle:"الجاهزية المؤسسية · التنظيم · المخاطر · المحفظة",overview:"نظرة عامة",regulatory:"التنظيم والقانون",risk:"المخاطر والامتثال",governance:"الحوكمة والإجراءات",capital:"رأس المال والسيولة",portfolio:"محفظة المشاريع",workstreams:"مسارات العمل",reports:"التقارير",source:"مصدر البيانات",disconnected:"غير متصل",signout:"تسجيل الخروج",day:"الوضع النهاري",night:"الوضع الليلي",private:"مساحة عمل داخلية"},
  ja: {title:"EIFC エグゼクティブ・コマンドセンター",subtitle:"組織準備 · 規制 · リスク · ポートフォリオ",overview:"概要",regulatory:"規制・法務",risk:"リスク・コンプライアンス",governance:"ガバナンス・アクション",capital:"資本・流動性",portfolio:"プロジェクト一覧",workstreams:"作業計画",reports:"レポート",source:"データソース",disconnected:"未接続",signout:"サインアウト",day:"ライトモード",night:"ダークモード",private:"内部ワークスペース"},
  ko: {title:"EIFC 경영 커맨드 센터",subtitle:"기관 준비 · 규제 · 리스크 · 포트폴리오",overview:"개요",regulatory:"규제 및 법무",risk:"리스크 및 컴플라이언스",governance:"거버넌스 및 조치",capital:"자본 및 유동성",portfolio:"프로젝트 포트폴리오",workstreams:"업무 흐름",reports:"보고서",source:"데이터 소스",disconnected:"연결되지 않음",signout:"로그아웃",day:"라이트 모드",night:"다크 모드",private:"내부 작업 공간"},
  de: {title:"EIFC Executive Command Center",subtitle:"Institutionelle Bereitschaft · Regulierung · Risiko · Portfolio",overview:"Übersicht",regulatory:"Regulierung & Recht",risk:"Risiko & Compliance",governance:"Governance & Maßnahmen",capital:"Kapital & Liquidität",portfolio:"Projektportfolio",workstreams:"Arbeitsstränge",reports:"Berichte",source:"Datenquelle",disconnected:"Nicht verbunden",signout:"Abmelden",day:"Hellmodus",night:"Dunkelmodus",private:"Interner Arbeitsbereich"},
  fr: {title:"Centre de commande exécutif EIFC",subtitle:"Préparation institutionnelle · réglementation · risques · portefeuille",overview:"Vue d’ensemble",regulatory:"Réglementation & juridique",risk:"Risques & conformité",governance:"Gouvernance & actions",capital:"Capital & liquidité",portfolio:"Portefeuille de projets",workstreams:"Chantiers",reports:"Rapports",source:"Source de données",disconnected:"Non connecté",signout:"Déconnexion",day:"Mode clair",night:"Mode sombre",private:"Espace interne"},
  es: {title:"Centro de Mando Ejecutivo EIFC",subtitle:"Preparación institucional · regulación · riesgos · cartera",overview:"Resumen",regulatory:"Regulación y legal",risk:"Riesgo y cumplimiento",governance:"Gobernanza y acciones",capital:"Capital y liquidez",portfolio:"Cartera de proyectos",workstreams:"Líneas de trabajo",reports:"Informes",source:"Fuente de datos",disconnected:"Sin conexión",signout:"Cerrar sesión",day:"Modo claro",night:"Modo oscuro",private:"Espacio interno"},
  pt: {title:"Centro de Comando Executivo EIFC",subtitle:"Prontidão institucional · regulação · risco · portfólio",overview:"Visão geral",regulatory:"Regulatório e jurídico",risk:"Risco e conformidade",governance:"Governança e ações",capital:"Capital e liquidez",portfolio:"Portfólio de projetos",workstreams:"Frentes de trabalho",reports:"Relatórios",source:"Fonte de dados",disconnected:"Desconectado",signout:"Sair",day:"Modo claro",night:"Modo escuro",private:"Espaço interno"},
  hi: {title:"EIFC कार्यकारी कमांड सेंटर",subtitle:"संस्थागत तैयारी · विनियमन · जोखिम · पोर्टफोलियो",overview:"अवलोकन",regulatory:"नियामक और कानूनी",risk:"जोखिम और अनुपालन",governance:"शासन और कार्रवाई",capital:"पूंजी और तरलता",portfolio:"परियोजना पोर्टफोलियो",workstreams:"कार्य धाराएँ",reports:"रिपोर्ट",source:"डेटा स्रोत",disconnected:"कनेक्ट नहीं",signout:"साइन आउट",day:"दिन मोड",night:"रात मोड",private:"आंतरिक कार्यक्षेत्र"},
  he: {title:"מרכז הפיקוד הניהולי של EIFC",subtitle:"מוכנות מוסדית · רגולציה · סיכונים · תיק פרויקטים",overview:"סקירה כללית",regulatory:"רגולציה ומשפט",risk:"סיכונים וציות",governance:"ממשל ופעולות",capital:"הון ונזילות",portfolio:"תיק פרויקטים",workstreams:"זרמי עבודה",reports:"דוחות",source:"מקור נתונים",disconnected:"לא מחובר",signout:"התנתקות",day:"מצב יום",night:"מצב לילה",private:"סביבת עבודה פנימית"},
  ru: {title:"Исполнительный командный центр EIFC",subtitle:"Институциональная готовность · регулирование · риски · портфель",overview:"Обзор",regulatory:"Регулирование и право",risk:"Риски и соответствие",governance:"Управление и действия",capital:"Капитал и ликвидность",portfolio:"Портфель проектов",workstreams:"Рабочие направления",reports:"Отчёты",source:"Источник данных",disconnected:"Не подключено",signout:"Выйти",day:"Дневной режим",night:"Ночной режим",private:"Внутреннее пространство"},
};

const nav = [
  ["overview","/workspace"],["regulatory","/workspace/regulatory"],["risk","/workspace/risk"],
  ["governance","/workspace/governance"],["capital","/workspace/capital"],["portfolio","/workspace/portfolio"],
  ["workstreams","/workspace/workstreams"],["reports","/workspace/reports"],
] as const;

export function CommandShell({
  email, role, children,
}: {email:string; role:EifcRole; children:ReactNode}) {
  const [lang,setLang] = useState<Lang>("id");
  const [theme,setTheme] = useState<"dark"|"light">("dark");
  const text = copy[lang];
  const visibleNav = useMemo(()=>nav.filter(([key])=>canViewSection(role,key)),[role]);

  useEffect(()=>{
    const saved=window.localStorage.getItem("eifc-command-theme");
    const initial=saved==="light"?"light":"dark";
    setTheme(initial);
  },[]);
  useEffect(()=>{
    document.documentElement.dataset.theme=theme;
    document.documentElement.dir=options.find(x=>x.code===lang)?.dir ?? "ltr";
    window.localStorage.setItem("eifc-command-theme",theme);
  },[theme,lang]);

  const labelFor=(key:string)=>text[key as keyof Copy] ?? key;
  const section=typeof window!=="undefined"?window.location.pathname:"/workspace";

  return (
    <div className="app-frame" dir={options.find(x=>x.code===lang)?.dir ?? "ltr"}>
      <aside className="sidebar">
        <Link href="/workspace" className="brand">
          <img src="https://eramarindocorp-emap.github.io/eramarindo-corporation-website/assets/emap-official-logo.jpg" alt="Eramarindo Corporation"/>
          <span><b>ERAMARINDO</b><small>INTERNATIONAL FINANCIAL CENTER</small></span>
        </Link>
        <div className="sidebar-label">{text.private}</div>
        <nav className="side-nav">
          {visibleNav.map(([key,href])=>(
            <Link key={key} href={href} className={section===href?"nav-link active":"nav-link"}>
              <span className="nav-dot"/>{labelFor(key)}
            </Link>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <span className="secure-pill"><i/> SERVER AUTHENTICATED</span>
          <span className="user-email">{email}</span>
          <span className="user-role">{role.toUpperCase()}</span>
          <form action={signOutUser}><button className="signout" type="submit">↗ {text.signout}</button></form>
        </div>
      </aside>
      <main className="main-area">
        <header className="topbar">
          <div>
            <div className="eyebrow">ERAMARINDO CORPORATION / EIFC</div>
            <h1>{text.title}</h1>
            <p>{text.subtitle}</p>
          </div>
          <div className="top-actions">
            <label className="sr-only" htmlFor="eifc-language">Language</label>
            <select id="eifc-language" value={lang} onChange={e=>setLang(e.target.value as Lang)} aria-label="Select language">
              {options.map(o=><option key={o.code} value={o.code}>{o.name}</option>)}
            </select>
            <button className="theme-button" type="button" onClick={()=>setTheme(v=>v==="dark"?"light":"dark")}>
              {theme==="dark"?"☀ "+text.day:"☾ "+text.night}
            </button>
          </div>
        </header>
        <div className="workspace-content">{children}</div>
        <footer className="app-footer">
          <span>EIFC · INSTITUTIONAL READINESS WORKSPACE</span>
          <span>NO LIVE DATA CONNECTED · ACCESS CONTROLLED BY SERVER</span>
        </footer>
      </main>
    </div>
  );
}
