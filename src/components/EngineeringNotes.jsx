import React, { useState } from 'react'
import { BookOpen, Copy, Check, ChevronDown, ChevronUp } from 'lucide-react'

const NOTES = [
  {
    id: 'bgp-bfd',
    tag: 'JUNOS / BGP',
    readTime: '3 min read',
    title: 'Sub-50ms BGP Failover with BFD & AS-Path Prepend',
    summary: 'How to pair Bidirectional Forwarding Detection (BFD) with eBGP transit sessions on Juniper MX to eliminate 180s BGP hold-timer blackholes during DWDM fiber cuts.',
    snippet: `set protocols bgp group UPSTREAM neighbor 103.250.64.1 bfd-liveness-detection minimum-interval 15
set protocols bgp group UPSTREAM neighbor 103.250.64.1 bfd-liveness-detection multiplier 3
set policy-options policy-statement PREPEND-BACKUP term 1 then as-path-prepend "138378 138378"`
  },
  {
    id: 'oob-syslog',
    tag: 'LINUX / NOC',
    readTime: '4 min read',
    title: 'Centralized Carrier Syslog in Isolated OOB VRF',
    summary: 'Separating management logs from customer data planes using a dedicated OOB VRF and Debian Rsyslog pipelines capable of 15,000+ events/sec with integrity rotation.',
    snippet: `set routing-instances MGMT-OOB instance-type vrf
set system syslog host 10.254.0.10 any notice
set system syslog host 10.254.0.10 routing-instance MGMT-OOB
set system syslog host 10.254.0.10 source-address 10.254.0.1`
  },
  {
    id: 'pvlan-sec',
    tag: 'L2 SECURITY',
    readTime: '2 min read',
    title: 'Stopping East-West Broadcast Storms with Private VLANs',
    summary: 'Deploying Primary, Isolated, and Community VLANs alongside DHCP Snooping to quarantine rogue tenant switches without disrupting upstream gateway reachability.',
    snippet: `vlan 101
  private-vlan isolated
vlan 100
  private-vlan primary
  private-vlan association 101`
  }
]

export default function EngineeringNotes() {
  const [openId, setOpenId] = useState('bgp-bfd')
  const [copiedId, setCopiedId] = useState(null)

  const handleCopy = (e, id, text) => {
    e.stopPropagation()
    navigator.clipboard?.writeText(text)
    setCopiedId(id)
    setTimeout(() => setCopiedId(null), 1800)
  }

  return (
    <div className="space-y-6 pt-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
        <div>
          <span className="text-xs mono tracking-widest uppercase text-[#00f0ff] flex items-center gap-1.5">
            <BookOpen className="w-3.5 h-3.5" />
            <span>ENGINEERING RUNBOOKS // FIELD NOTES</span>
          </span>
          <h3 className="text-2xl md:text-3xl font-bold text-white mt-1">
            Production CLI Notes &amp; Playbooks.
          </h3>
        </div>
        <span className="text-[11px] mono text-[#7c7c8e]">READY-TO-DEPLOY CONFIG SNIPPETS</span>
      </div>

      <div className="space-y-3">
        {NOTES.map((note) => {
          const isOpen = openId === note.id
          return (
            <div
              key={note.id}
              className={`rounded-xl border transition-all ${
                isOpen ? 'bg-[#0e0e16] border-[#d4ff3f]/40' : 'bg-[#0c0c12] border-[#1e1e28] hover:border-[#2e2e3d]'
              }`}
            >
              <button
                type="button"
                onClick={() => setOpenId(isOpen ? null : note.id)}
                className="w-full p-4 sm:p-5 flex items-center justify-between gap-4 text-left"
              >
                <div className="space-y-1 min-w-0">
                  <div className="flex items-center gap-2 text-[10px] mono">
                    <span className="px-2 py-0.5 rounded bg-[#161622] text-[#d4ff3f] border border-[#262638] font-bold">
                      {note.tag}
                    </span>
                    <span className="text-[#7c7c8e]">{note.readTime}</span>
                  </div>
                  <h4 className="text-sm sm:text-base font-bold text-white truncate sm:whitespace-normal">
                    {note.title}
                  </h4>
                </div>
                {isOpen ? (
                  <ChevronUp className="w-4 h-4 text-[#d4ff3f] flex-shrink-0" />
                ) : (
                  <ChevronDown className="w-4 h-4 text-[#7c7c8e] flex-shrink-0" />
                )}
              </button>

              {isOpen && (
                <div className="px-4 sm:px-5 pb-5 space-y-3 border-t border-[#1b1b26] pt-3">
                  <p className="text-xs sm:text-sm text-[#9e9eb0] leading-relaxed font-light">
                    {note.summary}
                  </p>
                  <div className="relative rounded-lg bg-[#07070b] border border-[#1d1d28] p-3.5 overflow-x-auto">
                    <button
                      type="button"
                      onClick={(e) => handleCopy(e, note.id, note.snippet)}
                      className="absolute top-2.5 right-2.5 px-2 py-1 rounded bg-[#14141e] border border-[#282838] text-[10px] mono text-[#b4b4c4] hover:text-[#d4ff3f] flex items-center gap-1"
                    >
                      {copiedId === note.id ? <Check className="w-3 h-3 text-[#d4ff3f]" /> : <Copy className="w-3 h-3" />}
                      <span>{copiedId === note.id ? 'Copied' : 'Copy'}</span>
                    </button>
                    <pre className="text-[11px] sm:text-xs mono text-[#d4ff3f] pr-16 leading-relaxed whitespace-pre">
                      {note.snippet}
                    </pre>
                  </div>
                </div>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}
