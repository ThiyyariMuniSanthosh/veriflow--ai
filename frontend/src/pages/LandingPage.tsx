import { Link } from "react-router-dom";
import { Activity, ArrowRight, Check, CheckCircle2, Code2, FileCheck2, Lock, ShieldCheck, Target, Zap, ScanLine, Braces, Gauge } from "lucide-react";
import { useAuth } from "../context/AuthContext";

const ENGINES = [
  { name: "Code quality", detail: "Complexity, duplication and maintainability signals.", icon: Code2, code: "01" },
  { name: "Security review", detail: "Secret exposure, dependency advisories and static checks.", icon: Lock, code: "02" },
  { name: "Runtime efficiency", detail: "Bottlenecks, blocking operations and resource signals.", icon: Gauge, code: "03" },
  { name: "Test execution", detail: "Discover and run tests with explicit outcomes.", icon: CheckCircle2, code: "04" },
  { name: "Accessibility", detail: "Semantic structure, labels, contrast and keyboard checks.", icon: ScanLine, code: "05" },
  { name: "Requirement mapping", detail: "Connect intended behaviour to verifiable evidence.", icon: Target, code: "06" },
];

export function LandingPage() {
  const { user } = useAuth();
  return (
    <div className="vf-site min-h-screen">
      <header className="vf-nav">
        <div className="vf-nav-inner">
          <Link to="/" className="vf-brand"><span className="vf-brand-mark"><ShieldCheck size={19}/></span><span>VERIFLOW<span className="vf-brand-dot">.</span><small>ENGINEERING ASSURANCE</small></span></Link>
          <nav className="vf-nav-links"><a href="#platform">Platform</a><a href="#engines">Verification engines</a><a href="#evidence">Evidence</a></nav>
          <div className="vf-nav-actions">
            <Link className="vf-link" to={user ? "/dashboard" : "/auth"}>{user ? "Workspace" : "Sign in"}</Link>
            <Link className="vf-button vf-button-dark" to={user ? "/projects/new" : "/auth?mode=register"}>{user ? "New project" : "Get started"} <ArrowRight size={15}/></Link>
          </div>
        </div>
      </header>

      <main>
        <section className="vf-hero" id="platform">
          <div className="vf-hero-grid">
            <div className="vf-hero-copy">
              <div className="vf-kicker"><span className="vf-live-dot"/> SOFTWARE QUALITY, MADE TRACEABLE <span className="vf-kicker-line"/></div>
              <h1>Confidence is good.<br/><em>Evidence is better.</em></h1>
              <p className="vf-hero-lede">A practical verification workspace for teams who want to understand what their software actually does — before it reaches users.</p>
              <div className="vf-hero-actions">
                <Link className="vf-button vf-button-accent" to={user ? "/projects/new" : "/auth?mode=register"}>Start a verification <ArrowRight size={16}/></Link>
                <Link className="vf-button vf-button-quiet" to={user ? "/dashboard" : "/auth"}>Explore the workspace <span>↗</span></Link>
              </div>
              <div className="vf-proofline"><span><Check size={14}/> Six focused engines</span><span><Check size={14}/> Evidence-led reports</span><span><Check size={14}/> Project-level history</span></div>
            </div>
            <div className="vf-preview-wrap" aria-label="Illustrative VERIFLOW workspace preview">
              <div className="vf-preview-top"><div className="vf-window-dots"><i/><i/><i/></div><span>VERIFLOW / PROJECT OVERVIEW</span><span className="vf-preview-tag">PRODUCT PREVIEW</span></div>
              <div className="vf-preview">
                <aside className="vf-preview-side"><div className="vf-mini-logo"><ShieldCheck size={15}/></div><b className="active">Overview</b><b>Verification</b><b>Evidence log</b><b>Reports</b><div className="vf-side-bottom">WORKSPACE<br/><strong>Project Atlas</strong></div></aside>
                <div className="vf-preview-main">
                  <div className="vf-preview-heading"><div><small>MONDAY / PROJECT ATLAS</small><h3>Verification overview</h3></div><span className="vf-state">● DEMO VIEW</span></div>
                  <div className="vf-metric-row"><div><small>CHECKS RUN</small><strong>24</strong><span>Illustrative data</span></div><div><small>PASS RATE</small><strong>91.6%</strong><span>Illustrative data</span></div><div><small>OPEN ITEMS</small><strong>02</strong><span>Illustrative data</span></div></div>
                  <div className="vf-chart-card"><div className="vf-chart-head"><b>Verification activity</b><small>LAST 7 DAYS · SAMPLE</small></div><div className="vf-bars">{[34,58,43,74,52,88,65,96,69,78,55,90,71,100,62,82,48,73,93,60,84,69,97,76].map((v,i)=><i key={i} style={{height:v+"%"}}/>)}</div><div className="vf-chart-foot"><span>MON</span><span>WED</span><span>FRI</span><span>SUN</span></div></div>
                  <div className="vf-check-list"><div><span className="vf-check-icon"><Check size={12}/></span><b>Dependency review</b><small>COMPLETED</small></div><div><span className="vf-check-icon"><Braces size={12}/></span><b>Code quality scan</b><small>COMPLETED</small></div><div><span className="vf-pending-icon">–</span><b>Accessibility audit</b><small>IN QUEUE</small></div></div>
                </div>
              </div>
              <div className="vf-preview-caption"><span>01 / WORKSPACE PREVIEW</span><span>Illustrative interface — sample values, not live results</span></div>
            </div>
          </div>
          <div className="vf-hero-foot"><span>BUILT FOR REAL-WORLD SOFTWARE TEAMS</span><span>INSPECT <b>→</b> VERIFY <b>→</b> IMPROVE</span></div>
        </section>

        <section className="vf-engines section-pad" id="engines">
          <div className="vf-section-head"><div><div className="vf-eyebrow">THE VERIFICATION TOOLKIT / 01—06</div><h2>One workspace.<br/><em>Six ways to look closer.</em></h2></div><p>Go beyond a single pass/fail score. Inspect different dimensions of software quality and keep the results connected to the project that produced them.</p></div>
          <div className="vf-engine-grid">{ENGINES.map((item) => { const Icon=item.icon; return <article className="vf-engine-card" key={item.code}><div className="vf-engine-top"><span>{item.code} / ENGINE</span><Icon size={20}/></div><h3>{item.name}</h3><p>{item.detail}</p><div className="vf-engine-arrow">Explore capability <ArrowRight size={14}/></div></article>; })}</div>
        </section>

        <section className="vf-evidence section-pad" id="evidence">
          <div className="vf-evidence-panel"><div className="vf-evidence-copy"><div className="vf-eyebrow">THE PROOF ENGINE / TRACEABILITY</div><h2>Make every result<br/><em>worth explaining.</em></h2><p>Keep verification runs, evidence records, recommendations and reports in one connected project history. Understand what was checked, what happened, and what needs attention next.</p><Link className="vf-button vf-button-accent" to={user ? "/proof-engine" : "/auth"}>View the proof workspace <ArrowRight size={15}/></Link></div><div className="vf-record"><div className="vf-record-head"><span><FileCheck2 size={16}/> EVIDENCE RECORD</span><span>RECORD / 000184</span></div><div className="vf-record-title">Dependency audit</div><div className="vf-record-status"><i/> COMPLETED CHECK</div><div className="vf-record-line"><span>Project</span><b>Project Atlas</b></div><div className="vf-record-line"><span>Engine</span><b>Security review</b></div><div className="vf-record-line"><span>Outcome</span><b>See recorded findings</b></div><div className="vf-record-line"><span>Trace</span><b>Run → Evidence → Report</b></div><div className="vf-record-footer"><Activity size={14}/> A connected record, not a generated claim</div></div></div>
        </section>

        <section className="vf-final-cta"><div><div className="vf-eyebrow">A CLEARER WAY TO VERIFY</div><h2>Build with intent.<br/><em>Ship with evidence.</em></h2></div><Link className="vf-button vf-button-accent" to={user ? "/projects/new" : "/auth?mode=register"}>Create your workspace <ArrowRight size={16}/></Link></section>
      </main>
      <footer className="vf-footer"><Link to="/" className="vf-brand"><span className="vf-brand-mark"><ShieldCheck size={17}/></span><span>VERIFLOW<span className="vf-brand-dot">.</span><small>ENGINEERING ASSURANCE</small></span></Link><span>Software verification, made understandable.</span><span>© {new Date().getFullYear()} VERIFLOW</span></footer>
    </div>
  );
}
