(function () {
"use strict";
var T = "`";
var views = {
overview:{title:"Executive Overview",eyebrow:"EXECUTIVE CONTROL",description:"A consolidated view of EIFC institutional readiness domains and the evidence required before operational activation.",html:T+
'<section class="cc-panel"><div class="cc-panel-head"><div><span class="cc-overline">INSTITUTIONAL CONTROL MAP</span><h3>Readiness before scale</h3></div><span class="cc-tag">FRAMEWORK VIEW</span></div><p class="cc-lead">Eight linked domains. No execution percentage or institutional approval is inferred.</p><div class="cc-card-grid">'+
card("01 / LEGAL","Regulatory perimeter","evidence","Evidence required")+card("02 / CONTROL","Risk &amp; compliance","evidence","Evidence required")+card("03 / BOARD","Governance","template","Template only")+card("04 / FINANCE","Capital &amp; liquidity","offline","Not connected")+card("05 / INVESTMENT","Project portfolio","template","Template only")+card("06 / DELIVERY","Institutional workstreams","evidence","Evidence required")+
'</div><div class="cc-callout"><b>Data integrity notice</b><span>These are framework categories, not proof of any license, capital commitment, regulatory approval, investor mandate or project milestone.</span></div></section>'+
panel("PROPOSED CONTROL SEQUENCE","Institutional stage gates",steps([["GATE 01","Mandate & scope","Board authority, strategic boundary and governance sponsor."],["GATE 02","Legal perimeter","Activity mapping, legal advice and regulatory engagement plan."],["GATE 03","Control framework","Risk appetite, compliance policy, controls and assurance."],["GATE 04","Capital readiness","Verified source, segregation, liquidity and funding evidence."]]))+
table("INITIAL MANAGEMENT REGISTER",["Control activity","Required evidence","Accountable owner","Public view"],[
["Confirm mandate and decision rights","Approved Board resolution and delegation matrix","To be designated","Template only","template"],
["Validate regulated activity perimeter","Qualified legal opinion and regulatory map","To be designated","Evidence required","evidence"],
["Approve risk and compliance architecture","Risk appetite, policies and control register","To be designated","Evidence required","evidence"],
["Verify capital source and liquidity controls","Bank evidence, segregation and reconciliation protocol","To be designated","Not connected","offline"]]),""),
regulatory:{title:"Regulatory & Legal",eyebrow:"LEGAL PERIMETER CONTROL",description:"Map proposed financial activities to the applicable legal perimeter before any product, service, solicitation or transaction is launched.",html:T+
panel("REGULATORY READINESS","Activity-perimeter assessment",'<p class="cc-lead">Issue-spotting framework only. Applicable Indonesian and cross-border requirements must be determined by qualified counsel and relevant authorities. No license or regulatory approval is represented here.</p>'+cards([
["REG / 01","Banking, deposit & payment activity","Determine whether proposed activity falls within reserved banking, payment-system, money transmission or deposit-taking activity.","evidence"],
["REG / 02","Securities & capital markets","Review dealing, arranging, investment advice, underwriting, custody, trading venue and distribution boundaries.","evidence"],
["REG / 03","Asset & fund management","Define fund manager, investment manager, trustee, custodian and investor eligibility responsibilities.","evidence"],
["REG / 04","Insurance & risk transfer","Determine whether underwriting, brokerage, distribution or other regulated activity is contemplated.","evidence"],
["REG / 05","Fintech & market infrastructure","Assess technology-enabled financial services, digital assets, payment interfaces and market infrastructure permissions.","evidence"],
["REG / 06","SPV, escrow & fiduciary structures","Document legal ownership, account control, insolvency treatment, client asset protection and fiduciary duties.","template"]
]))+
table("LEGAL EVIDENCE REGISTER",["Record","Purpose","Control gate","Status"],[
["Activity and product inventory","Identify actual services and parties","Before product design","Evidence required","evidence"],
["Indonesian legal perimeter memorandum","Confirm licensing and responsible entity","Before external launch","Evidence required","evidence"],
["Cross-border jurisdiction analysis","Identify marketing and offering restrictions","Before cross-border activity","Evidence required","evidence"],
["Regulatory engagement log","Record approved contacts, submissions and responses","Continuous","Template only","template"]])+
callout("STOP CONDITION","No regulated service should be offered, marketed or executed on the strength of this framework page.")},
risk:{title:"Risk & Compliance",eyebrow:"CONTROL ENVIRONMENT",description:"Establish an integrated risk taxonomy, compliance obligations, ownership model, escalation paths and independently testable controls.",html:T+
panel("ENTERPRISE CONTROL FRAMEWORK","Risk and compliance domains",cards([
["RISK / 01","Governance & conduct","Board oversight, fit-and-proper assessments, conflicts, related parties and conduct standards.","template"],
["RISK / 02","AML, CFT & sanctions","Risk-based due diligence, beneficial ownership, screening, monitoring and escalation.","evidence"],
["RISK / 03","Operational & technology risk","Access control, cyber resilience, change management, vendors, incident and continuity.","evidence"],
["RISK / 04","Market, credit & liquidity risk","Risk limits, counterparty exposures, concentration, valuation and stress scenarios.","template"],
["RISK / 05","Data, privacy & model risk","Data classification, processing authority, retention, model validation and auditability.","evidence"],
["RISK / 06","Third-party & outsourcing risk","Vendor due diligence, critical-service mapping, subcontractor and exit controls.","template"]
]))+
panel("MINIMUM CONTROL DESIGN","Control ownership cycle",steps([["01 / IDENTIFY","Obligation & risk","Maintain current obligation and risk inventories."],["02 / ASSIGN","Owner & limit","Assign accountability, tolerance and escalation trigger."],["03 / EVIDENCE","Control & record","Retain approvals, reconciliations, logs and exceptions."],["04 / ASSURE","Test & remediate","Independent testing, issue ownership and closure evidence."]]))+
callout("CONTROL STANDARD","Policy publication is not proof of effectiveness. Every control needs an owner, operating evidence, review frequency and remediation trail.")},
governance:{title:"Governance & Board Actions",eyebrow:"AUTHORITY & ACCOUNTABILITY",description:"A governance architecture for Board oversight, committee terms of reference, delegated authority, decisions and action tracking.",html:T+
panel("BOARD GOVERNANCE","Decision architecture",cards([
["BOARD / 01","Board of Directors","Mandate, strategy and reserved matters.","template"],
["BOARD / 02","Risk & Compliance Committee","Control oversight and escalation.","template"],
["BOARD / 03","Audit & Assurance Committee","Reporting integrity and assurance.","template"],
["BOARD / 04","Investment Committee","Investment gates and delegated limits.","template"],
["BOARD / 05","Executive Management","Execution and operating accountability.","template"],
["BOARD / 06","Corporate Secretary","Minutes, resolutions and statutory records.","evidence"]
]))+
table("DECISION & ACTION REGISTER",["Register field","Minimum content","Control evidence"],[
["Decision reference","Unique resolution or minute identifier","Approved and signed record","template"],
["Authority basis","Board mandate, committee remit or delegation","Current authority matrix","template"],
["Action owner","Accountable role and responsible function","Acceptance and assignment evidence","template"],
["Due date & status","Approved deadline, dependencies and exception state","Dated progress and closure records","template"],
["Closure validation","Independent reviewer and completion determination","Evidence link and reviewer sign-off","template"]])+
callout("PUBLIC-VIEW RESTRICTION","No Board minutes, resolutions, voting records, confidential owners or internal decision papers are published here.")},
capital:{title:"Capital & Liquidity",eyebrow:"FINANCIAL CONTROL & SEGREGATION",description:"A financial control model separating corporate funds, third-party assets, restricted accounts, escrow and project-specific capital.",html:T+
panel("CAPITAL INTEGRITY","Keep financial domains separate",'<p class="cc-lead">This public interface intentionally displays no balances, AUM, cash positions, forecasts, valuations, commitments, investor names or account identifiers.</p>'+cards([
["FIN / 01","Corporate capital & operating cash","Company-owned funding, working capital, expenses, approved investments and corporate treasury.","offline"],
["FIN / 02","Third-party AUM & client assets","Assets under management or custody, client mandates, beneficial ownership and fiduciary restrictions.","offline"],
["FIN / 03","Escrow & restricted funds","Segregated accounts, release conditions, maker-checker approval and beneficial entitlement.","offline"],
["FIN / 04","Project SPV capital","Project-specific equity, debt, shareholder loans, use-of-proceeds and ring-fenced liabilities.","offline"]
]))+
table("CONTROL CHECKLIST",["Control","Required evidence","Prohibited shortcut"],[
["Source-of-funds verification","Origin, ownership, lawful purpose, bank confirmation and approvals","Treating an expression of interest as available cash","evidence"],
["Asset segregation","Account ownership, mandate, reconciliation and legal restrictions","Combining corporate cash, AUM and restricted funds","evidence"],
["Liquidity planning","Maturity ladder, stress assumptions and contingency funding","Presenting illustrative forecasts as actual liquidity","template"],
["Payment and release controls","Dual approval, beneficiary checks and auditable trail","Single-person initiation and release","evidence"]])},
portfolio:{title:"Project Portfolio",eyebrow:"INVESTMENT STAGE-GATE CONTROL",description:"A repeatable investment governance process from opportunity screening through approval, execution, monitoring and exit.",html:T+
panel("PROJECT DEVELOPMENT LIFECYCLE","Stage gates and decision evidence",steps([
["GATE 00","Opportunity","Strategic fit, sponsor, scope and initial screening."],
["GATE 01","Pre-feasibility","Demand, site, constraints and fatal-flaw review."],
["GATE 02","Feasibility","Technical, market, finance, legal, ESG and execution case."],
["GATE 03","Due diligence","Independent verification, terms and risk allocation."],
["GATE 04","Investment approval","Committee recommendation and authorised Board decision."],
["GATE 05","Financial close","Executed documents and verified funding conditions."],
["GATE 06","Execution","Milestones, change control, cost and delivery assurance."],
["GATE 07","Operate & exit","Performance, compliance, value protection and exit readiness."]
]))+
panel("PORTFOLIO GOVERNANCE","Minimum investment-file contents",cards([
["FILE / A","Business case","Strategic alignment, demand evidence, alternatives and outcomes.","evidence"],
["FILE / B","Independent feasibility","Technical, commercial, legal, environmental, social and financial review.","evidence"],
["FILE / C","Financing and risk case","Sources and uses, capital structure, sensitivities and risk allocation.","template"],
["FILE / D","Approval and assurance","Decision papers, authority, conditions precedent and monitoring plan.","template"]
]))+
callout("PORTFOLIO DISCIPLINE","A project announcement, land candidate, feasibility study or funding discussion is not financial close, disbursement or approved investment.")},
workstreams:{title:"Institutional Workstreams",eyebrow:"READINESS OWNERSHIP MAP",description:"An integrated workstream structure for assigning accountable owners, delivery milestones, dependencies and evidence requirements.",html:T+
panel("INSTITUTIONAL BUILD MATRIX","Eight connected workstreams",cards([
["WS / 01","Governance & Board","Mandate, committee charters, authority limits, decision protocol and accountability.","evidence"],
["WS / 02","Legal & Regulatory","Entity design, regulatory mapping, licensing analysis, contracts and legal opinions.","evidence"],
["WS / 03","Risk & Compliance","Risk appetite, AML/CFT, KYC, sanctions, monitoring and control testing.","evidence"],
["WS / 04","Finance & Treasury","Capital verification, liquidity, accounting, tax, reporting and asset segregation.","offline"],
["WS / 05","Technology & Cyber","Architecture, identity, access governance, cyber resilience and audit trails.","template"],
["WS / 06","Human Capital","Role design, fit-and-proper, competence, training and succession.","template"],
["WS / 07","Market & Stakeholders","Market validation, partner due diligence, disclosure and engagement.","evidence"],
["WS / 08","Operations & Reporting","Operating procedures, service controls, reconciliations, reporting and assurance.","template"]
]))+
table("WORKSTREAM CONTROL FIELDS",["Field","Definition","Control rule"],[
["Accountable executive","One role with final delivery accountability","One accountable owner per workstream","template"],
["Responsible lead","Named role coordinating daily delivery","Authority and capacity confirmed","template"],
["Milestone and dependency","Measurable outcome, prerequisite and target date","Changes logged with approval","template"],
["Evidence and acceptance","Documented output and authorised acceptance","Independent review for critical controls","evidence"]])},
reports:{title:"Reports & Assurance",eyebrow:"EXECUTIVE INFORMATION & ASSURANCE",description:"A reporting architecture for Board visibility, risk escalation, evidence integrity, exceptions and controlled release decisions.",html:T+
panel("EXECUTIVE REPORTING CATALOGUE","Proposed reporting pack",cards([
["RPT / 01","Institutional Readiness Report","Gate status, accountable owner, evidence coverage, dependencies and decisions required.","template"],
["RPT / 02","Regulatory & Compliance Report","Obligations, submissions, exceptions, remediation and correspondence.","template"],
["RPT / 03","Capital & Liquidity Report","Verified balances, liquidity, exposures, reconciliations and funding conditions.","offline"],
["RPT / 04","Project Portfolio Report","Stage gates, project risk, approved commitments, milestones and value tracking.","template"]
]))+
table("PUBLICATION & RELEASE CONTROL",["Release condition","Evidence needed","Publication rule"],[
["Content classification","Owner approval and public disclosure review","Confidential records excluded","evidence"],
["Financial data validation","Source reconciliation and authorised sign-off","No unverified figures displayed","evidence"],
["Regulatory status review","Qualified legal review of claims and disclaimers","No implication of license or endorsement","template"],
["Version and change history","Approved commit, pull request and CI evidence","GitHub remains source of truth","template"]])+
callout("ASSURANCE PRINCIPLE","Reports must distinguish verified actuals, estimates, scenarios, commitments, approvals and proposals.") }
};
function card(code,title,status,label){return '<article class="cc-data-card" data-status="'+status+'"><small>'+code+'</small><b>'+title+'</b><span>'+label+'</span></article>';}
function cards(items){return '<div class="cc-card-grid">'+items.map(function(x){return '<article class="cc-data-card" data-status="'+x[3]+'"><small>'+x[0]+'</small><b>'+x[1]+'</b><p>'+x[2]+'</p><span>'+({evidence:"Evidence required",template:"Template only",offline:"Not connected"}[x[3]])+'</span></article>';}).join("")+'</div>';}
function panel(kicker,title,content){return '<section class="cc-panel"><div class="cc-panel-head"><div><span class="cc-overline">'+kicker+'</span><h3>'+title+'</h3></div><span class="cc-tag">FRAMEWORK VIEW</span></div>'+content+'</section>';}
function steps(items){return '<div class="cc-step-grid">'+items.map(function(x,i){return '<article class="cc-step" data-status="template"><small>'+x[0]+'</small><b>'+x[1]+'</b><p>'+x[2]+'</p></article>';}).join("")+'</div>';}
function table(kicker,heads,rows){return '<section class="cc-panel"><div class="cc-panel-head"><div><span class="cc-overline">'+kicker+'</span><h3>Control register</h3></div><span class="cc-tag">REGISTER TEMPLATE</span></div><div class="cc-table-wrap"><table class="cc-table"><thead><tr>'+heads.map(function(h){return '<th>'+h+'</th>';}).join("")+'</tr></thead><tbody>'+rows.map(function(row){var st=row[row.length-1]||"template";return '<tr data-status="'+st+'">'+row.slice(0,-1).map(function(cell){return '<td>'+cell+'</td>';}).join("")+'</tr>';}).join("")+'</tbody></table></div></section>';}
function callout(label,text){return '<div class="cc-callout"><b>'+label+'</b><span>'+text+'</span></div>';}
var nav=document.getElementById("moduleNavigation"), content=document.getElementById("moduleContent"), search=document.getElementById("registerSearch"), status=document.getElementById("statusFilter");
function filter(){var q=(search&&search.value||"").trim().toLowerCase(),s=status?status.value:"all",count=0;content.querySelectorAll("[data-status]").forEach(function(node){var okText=!q||(node.textContent||"").toLowerCase().indexOf(q)>=0;var okStatus=s==="all"||node.dataset.status===s;node.hidden=!(okText&&okStatus);if(!node.hidden)count++;});var empty=content.querySelector(".cc-empty");if(!empty){empty=document.createElement("div");empty.className="cc-empty";empty.textContent="No matching register items in this module.";empty.setAttribute("role","status");content.appendChild(empty);}empty.hidden=count!==0;var fs=document.getElementById("filterStatus");if(fs)fs.textContent=q||s!=="all"?count+" matching item(s)":"Showing the complete module";}
function activate(key,hash){if(!views[key])return;var v=views[key];document.getElementById("moduleTitle").textContent=v.title;document.getElementById("moduleDescription").textContent=v.description;document.getElementById("moduleEyebrow").textContent=v.eyebrow;document.getElementById("breadcrumbCurrent").textContent=v.title;content.innerHTML=v.html;nav.querySelectorAll("[data-view]").forEach(function(b){var a=b.dataset.view===key;b.classList.toggle("is-active",a);if(a)b.setAttribute("aria-current","page");else b.removeAttribute("aria-current");});if(search)search.value="";if(status)status.value="all";if(hash&&history.replaceState)history.replaceState(null,"","#"+key);filter();}
nav.querySelectorAll("[data-view]").forEach(function(b){b.addEventListener("click",function(){activate(b.dataset.view,true);});});
if(search)search.addEventListener("input",filter);if(status)status.addEventListener("change",filter);
var print=document.getElementById("printView");if(print)print.addEventListener("click",function(){window.print();});
var date=document.getElementById("viewDate");if(date)date.textContent=new Date().toLocaleDateString("id-ID",{day:"2-digit",month:"short",year:"numeric"});
var year=document.getElementById("footerYear");if(year)year.textContent=String(new Date().getFullYear());
var initial=(location.hash||"").slice(1);activate(views[initial]?initial:"overview",false);
})();