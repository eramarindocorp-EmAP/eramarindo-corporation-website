import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "@/../auth";
import { canViewSection } from "@/lib/permissions";

const content: Record<string,{title:string;intro:string;items:string[];owner:string}> = {
  regulatory:{
    title:"Regulatory & Legal Intelligence",
    intro:"Track published laws, implementing instruments, legal opinions, licence-perimeter decisions and material court proceedings.",
    items:["Official regulatory instrument register","Activity-by-activity licensing and legal perimeter","PFII designation and location evidence","Legal opinions, submissions and regulator correspondence"],
    owner:"General Counsel",
  },
  risk:{
    title:"Risk & Compliance Oversight",
    intro:"Maintain the enterprise risk register, control testing, AML/CFT governance, incidents, remediation and escalation.",
    items:["Inherent and residual risk assessment","AML / CFT / CPF and beneficial ownership controls","Sanctions, PEP and source-of-funds reviews","Incident, breach and remediation register"],
    owner:"Chief Risk Officer / Chief Compliance Officer",
  },
  governance:{
    title:"Governance & Board Actions",
    intro:"Control Board decisions, reserved matters, delegated authority, committee papers, conflicts and action closure.",
    items:["Board and committee decision register","Delegation of Authority and reserved matters","Conflict-of-interest declarations","Board paper, resolution and action archive"],
    owner:"Corporate Secretary",
  },
  capital:{
    title:"Capital & Liquidity Control",
    intro:"Separate Company cash, sponsor funding, third-party commitments, restricted cash, debt and any client AUM.",
    items:["13-week and 18-month liquidity forecast","Verified sources and uses of funds","Debt, covenant and funding-gap monitoring","Strict separation of client AUM and Company cash"],
    owner:"Chief Financial Officer",
  },
  portfolio:{
    title:"Project Portfolio & Investment Gates",
    intro:"Manage opportunities through staged screening, independent due diligence, investment approval and monitored execution.",
    items:["Project origination and counterparty due diligence","Pre-feasibility and full feasibility evidence","Investment Committee and Board approval gates","Project SPV, permit, contract and ESG controls"],
    owner:"Investment Lead",
  },
  workstreams:{
    title:"Institutional Workstreams",
    intro:"Monitor deliverables, accountable owners, stage gates, dependencies, overdue actions and Board escalations.",
    items:["Legal and regulatory readiness","Corporate governance and control functions","Finance, funding and investor due diligence","Technology, security, human capital and operations"],
    owner:"Program Director / PMO",
  },
  reports:{
    title:"Executive Reporting & Assurance",
    intro:"Consolidate monthly management reporting, key indicators, audit findings, incidents and management actions.",
    items:["Monthly management report and evidence pack","KPI and control dashboard","Audit findings and remediation assurance","Versioned Board and executive reporting archive"],
    owner:"Program Director / Internal Audit",
  },
};

export async function ModulePage({ section }: {section:string}) {
  const session = await auth();
  const role = session?.user?.role;
  if (!session?.user?.email || !role || !canViewSection(role, section)) {
    redirect("/workspace?access=denied");
  }
  const data=content[section];
  if(!data) return <section className="panel"><h2>Section unavailable</h2><Link href="/workspace">Return to overview</Link></section>;
  return (
    <>
      <section className="welcome-strip">
        <div><div className="eyebrow">EIFC COMMAND MODULE</div><h2>{data.title}</h2><p>{data.intro}</p></div>
        <span className="status-chip amber">SOURCE NOT CONNECTED</span>
      </section>
      <section className="panel module-panel">
        <div className="panel-heading"><div><div className="eyebrow">CONTROL REGISTER</div><h3>Required institutional records</h3></div><span className="status-chip neutral">Design scaffold</span></div>
        <div className="module-list">
          {data.items.map((item,index)=><div className="module-row" key={item}><span className="gate-number">0{index+1}</span><b>{item}</b><span className="status-chip amber">Not connected</span></div>)}
        </div>
        <div className="module-meta"><span>Accountable function</span><b>{data.owner}</b></div>
      </section>
      <div className="notice-bar"><b>Control reminder:</b> this module contains no live records. All entries must be supplied through approved server-side data services and validated evidence workflows.</div>
    </>
  );
}
