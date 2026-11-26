import React, { useEffect } from 'react'
import { X, ArrowRight, ShieldCheck, Activity, Server } from 'lucide-react'

const TOPOLOGY_FLOWS = {
  'CS-01': {
    nodes: [
      { title: 'Upstream Transit A', sub: 'AS58717 · 40G Primary', tone: 'lime' },
      { title: 'Amber IT Core MX960', sub: 'BGP + BFD (18ms) · AS138378', tone: 'cyan' },
      { title: 'BDIX / Secondary Transit', sub: 'AS-Path Prepend Failover', tone: 'lime' }
    ],
    details: [
      'Prefix-list strict RPKI/IRR ingress filtering preventing route leaks.',
      'Automated BFD microsecond detection triggers sub-50ms FIB reconvergence.',
      'Balanced outbound load across multi-homed transit & local IXP peers.'
    ]
  },
  'CS-02': {
    nodes: [
      { title: 'Tenant CE Router', sub: 'VRF-A / VRF-B Isolated', tone: 'lime' },
      { title: 'MPLS P/PE Core (AS100)', sub: 'OSPF + LDP + MP-BGP VPNv4', tone: 'cyan' },
      { title: 'Remote Branch PE', sub: 'Strict RD/RT Data Plane', tone: 'lime' }
    ],
    details: [
      'Underlay transport powered by OSPF Area 0 + LDP label switching.',
      'MP-BGP VPNv4 exchanges customer prefixes with unique Route Distinguishers.',
      'Zero lateral visibility between enterprise tenants over shared backbone.'
    ]
  },
  'CS-03': {
    nodes: [
      { title: 'Access Edge Ports', sub: 'Isolated VLAN 101 · DHCP Snoop', tone: 'lime' },
      { title: 'Distribution Switch', sub: 'Private VLAN Primary 100', tone: 'cyan' },
      { title: 'Default Gateway', sub: 'DAI + Port-Security Enforced', tone: 'lime' }
    ],
    details: [
      'Isolated ports can only communicate with Promiscuous uplink gateway.',
      'Blocks rogue DHCP servers, ARP poisoning, and east-west broadcast storms.',
      'Automated storm-control thresholds protect switch CPU control plane.'
    ]
  },
  'CS-04': {
    nodes: [
      { title: '200+ Carrier Routers', sub: 'Juniper · Cisco · MikroTik', tone: 'lime' },
      { title: 'OOB Mgmt VRF', sub: 'Encrypted Syslog Stream', tone: 'cyan' },
      { title: 'Debian Rsyslog + Zabbix', sub: '15k events/sec · Config Diff', tone: 'lime' }
    ],
    details: [
      'Dedicated Out-of-Band VRF prevents management traffic from impacting data plane.',
      'Automated nightly config backups with git-style diff alerts on unauthorized edits.',
      'Real-time Zabbix SNMP trap correlation with instant NOC webhook escalation.'
    ]
  }
}

export default function TopologyModal({ study, onClose }) {
  useEffect(() => {
    if (!study) return
    const handleEsc = (e) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', handleEsc)
    return () => window.removeEventListener('keydown', handleEsc)
  }, [study, onClose])

  if (!study) return null

  const code = study.id.slice(0, 5)
  const flow = TOPOLOGY_FLOWS[code] || TOPOLOGY_FLOWS['CS-01']

  return (
    <div
      className="fixed inset-0 z-[90] bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl bg-[#0c0c12] border border-[#2a2a38] shadow-[0_25px_80px_rgba(0,0,0,0.9)] p-5 sm:p-8 space-y-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <span className="text-xs mono text-[#d4ff3f] font-bold uppercase tracking-widest">{study.id}</span>
            <h3 className="text-xl sm:text-2xl font-bold text-white mt-1">{study.title}</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-lg bg-[#14141e] border border-[#252534] text-slate-300 hover:text-white hover:border-[#d4ff3f] transition-colors"
            aria-label="Close topology modal"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <p className="text-sm text-[#a0a0b0] leading-relaxed font-light">{study.desc}</p>

        {/* Responsive Packet-Flow Topology Diagram (Vertical on Mobile, Horizontal on PC) */}
        <div className="p-4 sm:p-5 rounded-xl bg-[#08080c] border border-[#1d1d28] space-y-3">
          <div className="flex items-center justify-between text-[10px] mono uppercase text-[#7a7a8e]">
            <span className="flex items-center gap-1.5 text-[#d4ff3f]">
              <Activity className="w-3.5 h-3.5" />
              <span>Architecture Data Plane Flow</span>
            </span>
            <span>LIVE TOPOLOGY</span>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 pt-2">
            {flow.nodes.map((node, idx) => (
              <React.Fragment key={idx}>
                <div
                  className={`flex-1 p-3.5 rounded-lg border text-center sm:text-left ${
                    node.tone === 'cyan'
                      ? 'bg-[#0b1820] border-[#00f0ff]/40'
                      : 'bg-[#12160c] border-[#d4ff3f]/35'
                  }`}
                >
                  <div className="flex items-center justify-center sm:justify-start gap-1.5 text-xs font-bold text-white">
                    <Server className={`w-3.5 h-3.5 ${node.tone === 'cyan' ? 'text-[#00f0ff]' : 'text-[#d4ff3f]'}`} />
                    <span>{node.title}</span>
                  </div>
                  <div className="text-[11px] mono text-[#8e8ea2] mt-1">{node.sub}</div>
                </div>
                {idx < flow.nodes.length - 1 && (
                  <div className="flex items-center justify-center text-[#d4ff3f] py-0.5 sm:py-0">
                    <ArrowRight className="w-4 h-4 rotate-90 sm:rotate-0" />
                  </div>
                )}
              </React.Fragment>
            ))}
          </div>
        </div>

        <div className="space-y-2.5">
          <div className="text-xs mono uppercase tracking-wider text-[#88889a]">Key Engineering Implementation</div>
          {flow.details.map((d, i) => (
            <div key={i} className="flex items-start gap-2.5 text-xs sm:text-sm text-[#c8c8d6]">
              <ShieldCheck className="w-4 h-4 text-[#d4ff3f] flex-shrink-0 mt-0.5" />
              <span>{d}</span>
            </div>
          ))}
        </div>

        <div className="p-3.5 rounded-lg bg-[#14141c] border-l-2 border-[#d4ff3f] text-xs mono text-[#e0e0ec]">
          Outcome: {study.metric}
        </div>
      </div>
    </div>
  )
}
