import React, { useState, useEffect, useRef } from 'react'
import { Search, X, Terminal, Wrench, Compass, FileText, Mail, ArrowRight, Layers } from 'lucide-react'

const COMMAND_ITEMS = [
  { id: 'sec-about', group: 'Sections', label: '01 // About & Philosophy', keywords: 'about profile intro', type: 'section', target: 'about' },
  { id: 'sec-skills', group: 'Sections', label: '02 // Core Technical Stack', keywords: 'skills bgp junos linux', type: 'section', target: 'skills' },
  { id: 'sec-exp', group: 'Sections', label: '03 // Engineering Experience', keywords: 'experience amber it nokia', type: 'section', target: 'experience' },
  { id: 'sec-work', group: 'Sections', label: '04 // Case Studies & NOC War Room', keywords: 'work labs case studies war room', type: 'section', target: 'work' },
  { id: 'sec-cli', group: 'Sections', label: '05 // Junos OS Diagnostic CLI', keywords: 'terminal cli junos console', type: 'section', target: 'terminal' },
  { id: 'sec-contact', group: 'Sections', label: '07 // Contact & Inquiries', keywords: 'contact email linkedin github', type: 'section', target: 'contact' },

  { id: 'tool-dns', group: 'NOC Toolbox (10 Engines)', label: 'Live DNS & Security Resolver', keywords: 'dns doh dig mx txt spf', type: 'tool', target: 'dns' },
  { id: 'tool-latency', group: 'NOC Toolbox (10 Engines)', label: 'Global PoP Latency Profiler', keywords: 'latency ping rtt pop edge', type: 'tool', target: 'latency' },
  { id: 'tool-bgp', group: 'NOC Toolbox (10 Engines)', label: 'BGP & ASN Route Inspector', keywords: 'bgp asn route prefix peering', type: 'tool', target: 'bgp' },
  { id: 'tool-fiber', group: 'NOC Toolbox (10 Engines)', label: 'Fiber Optical dBm Budget Calc', keywords: 'fiber optical dbm attenuation sfp', type: 'tool', target: 'fiber' },
  { id: 'tool-otdr', group: 'NOC Toolbox (10 Engines)', label: 'Optical OTDR Trace & Fault Locator', keywords: 'otdr rayleigh fiber cut trace', type: 'tool', target: 'otdr' },
  { id: 'tool-mac', group: 'NOC Toolbox (10 Engines)', label: 'MAC OUI Hardware Vendor Lookup', keywords: 'mac oui vendor hardware', type: 'tool', target: 'mac' },
  { id: 'tool-superlogout', group: 'NOC Toolbox (10 Engines)', label: 'Emergency Session Kill & Cache Purge', keywords: 'logout kill switch cache purge', type: 'tool', target: 'superlogout' },
  { id: 'tool-subnet', group: 'NOC Toolbox (10 Engines)', label: 'IPv4 CIDR Subnet Calculator', keywords: 'subnet cidr ipv4 mask host', type: 'tool', target: 'subnet' },
  { id: 'tool-breach', group: 'NOC Toolbox (10 Engines)', label: 'Zero-Leak Privacy & Breach Audit', keywords: 'breach privacy password audit', type: 'tool', target: 'breach' },
  { id: 'tool-bandwidth', group: 'NOC Toolbox (11 Engines)', label: 'Wire Transfer & Link Saturation Calc', keywords: 'bandwidth throughput mtu 10g 100g', type: 'tool', target: 'bandwidth' },
  { id: 'tool-config', group: 'NOC Toolbox (11 Engines)', label: 'Multi-Vendor Router Config Generator', keywords: 'config junos cisco mikrotik bgp vlan bfd', type: 'tool', target: 'config' },

  { id: 'act-junos', group: 'Quick Actions', label: 'Export Junos Resume (.CONF)', keywords: 'resume cv download junos conf', type: 'action', target: 'download_junos' },
  { id: 'act-email', group: 'Quick Actions', label: 'Copy Email (contact@mahamudul.me)', keywords: 'email mail copy contact', type: 'action', target: 'copy_email' }
]

export default function CommandPalette({ isOpen, onClose, onNavigateSection, onNavigateTool, onAction }) {
  const [query, setQuery] = useState('')
  const [selectedIndex, setSelectedIndex] = useState(0)
  const inputRef = useRef(null)

  const filtered = COMMAND_ITEMS.filter(item => {
    const q = query.trim().toLowerCase()
    if (!q) return true
    return (
      item.label.toLowerCase().includes(q) ||
      item.group.toLowerCase().includes(q) ||
      item.keywords.toLowerCase().includes(q)
    )
  })

  useEffect(() => {
    if (isOpen) {
      setQuery('')
      setSelectedIndex(0)
      setTimeout(() => inputRef.current?.focus(), 30)
    }
  }, [isOpen])

  useEffect(() => {
    setSelectedIndex(0)
  }, [query])

  useEffect(() => {
    if (!isOpen) return
    const handleKey = (e) => {
      if (e.key === 'Escape') {
        onClose()
      } else if (e.key === 'ArrowDown') {
        e.preventDefault()
        setSelectedIndex(prev => (filtered.length ? (prev + 1) % filtered.length : 0))
      } else if (e.key === 'ArrowUp') {
        e.preventDefault()
        setSelectedIndex(prev => (filtered.length ? (prev - 1 + filtered.length) % filtered.length : 0))
      } else if (e.key === 'Enter' && filtered[selectedIndex]) {
        e.preventDefault()
        executeItem(filtered[selectedIndex])
      }
    }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [isOpen, filtered, selectedIndex])

  const executeItem = (item) => {
    onClose()
    if (item.type === 'section') {
      onNavigateSection(item.target)
    } else if (item.type === 'tool') {
      onNavigateTool(item.target)
    } else if (item.type === 'action') {
      onAction(item.target)
    }
  }

  if (!isOpen) return null

  const getIcon = (item) => {
    if (item.type === 'tool') return <Wrench className="w-4 h-4 text-[#00f0ff]" />
    if (item.target === 'terminal') return <Terminal className="w-4 h-4 text-[#d4ff3f]" />
    if (item.target === 'download_junos') return <FileText className="w-4 h-4 text-[#d4ff3f]" />
    if (item.target === 'copy_email') return <Mail className="w-4 h-4 text-[#d4ff3f]" />
    return <Compass className="w-4 h-4 text-[#d4ff3f]" />
  }

  return (
    <div
      className="fixed inset-0 z-[90] bg-black/75 backdrop-blur-sm flex items-start justify-center pt-16 sm:pt-24 px-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-xl rounded-xl bg-[#0c0c12] border border-[#2a2a38] shadow-[0_25px_70px_rgba(0,0,0,0.85)] overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 px-4 py-3.5 border-b border-[#1c1c26] bg-[#101018]">
          <Search className="w-4 h-4 text-[#d4ff3f] flex-shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Jump to section, NOC tool (OTDR, BGP, Subnet), or action..."
            className="w-full bg-transparent text-sm text-white placeholder-[#6b6b7e] focus:outline-none mono"
          />
          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded text-[#7c7c8e] hover:text-white hover:bg-[#1c1c28]"
            aria-label="Close command palette"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="max-h-[60vh] overflow-y-auto p-2 space-y-1">
          {filtered.length === 0 ? (
            <div className="py-10 text-center text-xs mono text-[#7c7c8e]">
              No matching routes or engines found for "{query}".
            </div>
          ) : (
            filtered.map((item, idx) => (
              <button
                key={item.id}
                type="button"
                onClick={() => executeItem(item)}
                onMouseEnter={() => setSelectedIndex(idx)}
                className={`w-full flex items-center justify-between gap-3 px-3 py-2.5 rounded-lg text-left transition-all ${
                  idx === selectedIndex
                    ? 'bg-[#d4ff3f]/15 border border-[#d4ff3f]/40 text-white'
                    : 'border border-transparent text-[#b4b4c4] hover:bg-[#14141e]'
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="p-1.5 rounded bg-[#14141e] border border-[#222230] flex-shrink-0">
                    {getIcon(item)}
                  </div>
                  <div className="min-w-0">
                    <div className="text-xs sm:text-sm font-semibold truncate">{item.label}</div>
                    <div className="text-[10px] mono text-[#707084] uppercase">{item.group}</div>
                  </div>
                </div>
                <ArrowRight className={`w-3.5 h-3.5 flex-shrink-0 ${idx === selectedIndex ? 'text-[#d4ff3f]' : 'text-[#4e4e5e]'}`} />
              </button>
            ))
          )}
        </div>

        <div className="px-4 py-2 border-t border-[#1a1a24] bg-[#0a0a0f] flex items-center justify-between text-[10px] mono text-[#6a6a7d]">
          <span className="flex items-center gap-1.5">
            <Layers className="w-3 h-3 text-[#d4ff3f]" />
            <span>CORE-NOC QUICK ROUTER</span>
          </span>
          <span className="hidden sm:inline">↑↓ Navigate · ↵ Execute · ESC Close</span>
        </div>
      </div>
    </div>
  )
}
