const metrics = [
  ["Regulatory readiness","Not assessed","Legal source register not connected"],
  ["Risk exposure","Not assessed","Risk scoring and owners not connected"],
  ["Capital & liquidity","Not reported","Finance source not connected"],
  ["Project portfolio","Not connected","Project register not connected"],
];

const controls = [
  ["Legal perimeter","Activity-by-activity legal opinion required","Pending"],
  ["Governance approval","Board instruments and authority register","Pending"],
  ["AML / CFT / UBO","Policy, customer controls and escalation","Pending"],
  ["Funding evidence","Verified source, availability and restrictions","Pending"],
  ["Technology assurance","Access, cyber and continuity evidence","Pending"],
];

export function OverviewPage() {
  return (
    <>
      <section className="welcome-strip">
        <div>
          <div className="eyebrow">EXECUTIVE SNAPSHOT · INTERNAL WORKSPACE</div>
          <h2>Institutional readiness before physical development.</h2>
          <p>
            A controlled decision environment for legal eligibility, corporate
            governance, compliance, liquidity discipline and project stage gates.
          </p>
        </div>
        <span className="status-chip amber">PRE-OPERATIONAL</span>
      </section>

      <div className="metric-grid">
        {metrics.map(([label,value,detail])=>(
          <article className="metric-card" key={label}>
            <div className="metric-head"><span>{label}</span><i className="status-dot amber-dot"/></div>
            <strong>{value}</strong>
            <small>{detail}</small>
          </article>
        ))}
      </div>

      <div className="content-grid">
        <section className="panel">
          <div className="panel-heading">
            <div><div className="eyebrow">STAGE GATE CONTROL</div><h3>Institutional readiness gates</h3></div>
            <span className="status-chip neutral">Awaiting evidence</span>
          </div>
          <div className="gate-list">
            {controls.map(([label,detail,status],i)=>(
              <div className="gate-item" key={label}>
                <span className="gate-number">0{i+1}</span>
                <div className="gate-copy"><b>{label}</b><small>{detail}</small></div>
                <span className="status-chip amber">{status}</span>
              </div>
            ))}
          </div>
        </section>

        <section className="panel">
          <div className="panel-heading">
            <div><div className="eyebrow">SOURCE CONNECTIVITY</div><h3>Data integrity status</h3></div>
            <span className="status-chip amber">Not connected</span>
          </div>
          <div className="source-empty">
            <div className="source-orbit">EIFC</div>
            <b>No operational data sources connected</b>
            <p>
              No financial actuals, investor records, live risk scores, project
              figures or regulator feeds are loaded into this workspace.
            </p>
          </div>
          <div className="source-row"><span>Finance / Treasury</span><b>Not connected</b></div>
          <div className="source-row"><span>Legal / Regulatory</span><b>Manual verification</b></div>
          <div className="source-row"><span>Risk / Compliance</span><b>Not connected</b></div>
          <div className="source-row"><span>Project portfolio</span><b>Not connected</b></div>
        </section>
      </div>

      <section className="panel chart-panel">
        <div className="panel-heading">
          <div><div className="eyebrow">EXECUTIVE PERFORMANCE</div><h3>Readiness and control trend</h3></div>
          <span className="status-chip neutral">No verified time series</span>
        </div>
        <div className="chart-empty">
          <div className="chart-grid">
            <span/><span/><span/><span/>
          </div>
          <div className="chart-placeholder">
            <div className="chart-lines"><i/><i/><i/></div>
            <b>Awaiting approved monthly reporting records</b>
            <p>Charts will populate only after source records are reconciled and approved.</p>
          </div>
        </div>
      </section>

      <div className="notice-bar">
        <b>Data classification:</b> this workspace is a functional scaffold. Live Company financial, investor,
        client and project information must not be entered until data sources, roles, retention and
        approval controls are signed off.
      </div>
    </>
  );
}
