import { Activity, ArrowRight, CheckCircle2, ClipboardList, MapPin, Package, Truck } from "lucide-react";

export default function AgentPanel() {
  return (
    <section className="page-wrap">
      <div className="page-heading">
        <div><span className="eyebrow">SWIFTPARCEL OPERATIONS</span><h1>Agent panel<span>.</span></h1><p>Your daily overview for keeping deliveries moving.</p></div>
        <span className="agent-live"><span className="live-dot" /> Agent workspace</span>
      </div>
      <div className="agent-welcome"><div><span className="eyebrow">GOOD WORK STARTS HERE</span><h2>One delivery at a time.</h2><p>Review your parcel queue and keep every status up to date.</p></div><div className="agent-illustration"><Truck size={56} strokeWidth={1.2} /></div></div>
      <div className="agent-metrics">
        <div className="agent-metric"><span className="metric-icon blue"><ClipboardList size={19} /></span><span className="eyebrow">AWAITING PICKUP</span><strong>08</strong><small>Ready for collection</small></div>
        <div className="agent-metric"><span className="metric-icon orange"><Truck size={19} /></span><span className="eyebrow">IN TRANSIT</span><strong>14</strong><small>Currently on the road</small></div>
        <div className="agent-metric"><span className="metric-icon green"><CheckCircle2 size={19} /></span><span className="eyebrow">COMPLETED TODAY</span><strong>26</strong><small>Successfully delivered</small></div>
      </div>
      <div className="placeholder-panel"><div className="placeholder-icon"><Activity size={21} /></div><div><h3>Status updates workspace</h3><p>This is the Task 1 placeholder. In Task 2, connect this panel to the agent-only parcel status API.</p></div><span className="coming-soon">TASK 2</span></div>
      <div className="agent-hint"><MapPin size={16} /> You are viewing the agent-only route. Customer accounts are redirected to My Parcels. <ArrowRight size={15} /></div>
    </section>
  );
}
