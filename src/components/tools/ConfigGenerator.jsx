import React, { useState } from 'react'
import { Terminal, Copy, Check } from 'lucide-react'

export default function ConfigGenerator() {
  const [vendor, setVendor] = useState('junos') // 'junos' | 'cisco' | 'mikrotik'
  const [localAsn, setLocalAsn] = useState('138378')
  const [peerAsn, setPeerAsn] = useState('58717')
  const [localIp, setLocalIp] = useState('103.250.64.2/30')
  const [peerIp, setPeerIp] = useState('103.250.64.1')
  const [iface, setIface] = useState('et-0/0/0')
  const [vlanId, setVlanId] = useState('100')
  const [enableBfd, setEnableBfd] = useState(true)
  const [copied, setCopied] = useState(false)

  const buildConfig = () => {
    if (vendor === 'junos') {
      return `# Juniper Junos OS — eBGP Peering & Tagged Interface
set interfaces ${iface} vlan-tagging
set interfaces ${iface} unit ${vlanId} vlan-id ${vlanId}
set interfaces ${iface} unit ${vlanId} family inet address ${localIp}
set routing-options autonomous-system ${localAsn}
set protocols bgp group EBGP-TRANSIT type external
set protocols bgp group EBGP-TRANSIT peer-as ${peerAsn}
set protocols bgp group EBGP-TRANSIT neighbor ${peerIp} description "UPSTREAM-AS${peerAsn}"${
        enableBfd
          ? `\nset protocols bgp group EBGP-TRANSIT neighbor ${peerIp} bfd-liveness-detection minimum-interval 15\nset protocols bgp group EBGP-TRANSIT neighbor ${peerIp} bfd-liveness-detection multiplier 3`
          : ''
      }`
    }

    if (vendor === 'cisco') {
      const [ipOnly, prefix = '30'] = localIp.split('/')
      const mask = prefix === '30' ? '255.255.255.252' : prefix === '29' ? '255.255.255.248' : '255.255.255.0'
      const ciscoIf = iface.startsWith('et-') ? 'TenGigabitEthernet0/0/0' : iface
      return `! Cisco IOS-XE / IOS-XR — eBGP Peering & Subinterface
interface ${ciscoIf}.${vlanId}
 encapsulation dot1Q ${vlanId}
 ip address ${ipOnly} ${mask}${enableBfd ? '\n bfd interval 50 min_rx 50 multiplier 3' : ''}
!
router bgp ${localAsn}
 bgp log-neighbor-changes
 neighbor ${peerIp} remote-as ${peerAsn}
 neighbor ${peerIp} description UPSTREAM-AS${peerAsn}${
        enableBfd ? `\n neighbor ${peerIp} fall-over bfd` : ''
      }`
    }

    return `# MikroTik RouterOS v7 — eBGP Peering & VLAN
/interface vlan
add interface=${iface} name=vlan${vlanId}-transit vlan-id=${vlanId}
/ip address
add address=${localIp} interface=vlan${vlanId}-transit
/routing bgp template
add as=${localAsn} name=ebgp-transit
/routing bgp connection
add address-families=ip as=${localAsn} connect=yes listen=yes local.role=ebgp name=peer-as${peerAsn} remote.address=${peerIp}/32 remote.as=${peerAsn} templates=ebgp-transit${
      enableBfd ? ' use-bfd=yes' : ''
    }`
  }

  const output = buildConfig()

  const handleCopy = () => {
    navigator.clipboard?.writeText(output)
    setCopied(true)
    setTimeout(() => setCopied(false), 1800)
  }

  return (
    <div className="p-6 md:p-8 rounded-xl bg-[#0c0c12] border border-[#21212c] space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <span className="p-2.5 rounded bg-[#d4ff3f]/10 text-[#d4ff3f] border border-[#d4ff3f]/25">
            <Terminal className="w-5 h-5" />
          </span>
          <div>
            <h3 className="text-lg font-bold text-white flex items-center gap-2">
              <span>Multi-Vendor Router Config Generator</span>
              <span className="text-[10px] mono px-2 py-0.5 rounded bg-[#161622] text-[#d4ff3f] border border-[#2b2b3a] font-semibold">
                JUNOS · CISCO · MIKROTIK
              </span>
            </h3>
            <p className="text-xs text-[#8f8f9e] mono">
              Generate production-ready eBGP, VLAN, and BFD configurations across carrier platforms.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1 p-1 rounded-lg bg-[#09090d] border border-[#1f1f2c] self-start sm:self-auto">
          {[
            { id: 'junos', label: 'Juniper Junos' },
            { id: 'cisco', label: 'Cisco IOS-XE' },
            { id: 'mikrotik', label: 'MikroTik v7' }
          ].map((v) => (
            <button
              key={v.id}
              type="button"
              onClick={() => setVendor(v.id)}
              className={`px-3 py-1.5 rounded text-xs mono transition-all ${
                vendor === v.id
                  ? 'bg-[#d4ff3f] text-[#08080a] font-bold'
                  : 'text-[#88889a] hover:text-white'
              }`}
            >
              {v.label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <div>
          <label className="block text-[10px] mono uppercase text-[#7c7c8e] mb-1">Local ASN</label>
          <input
            type="text"
            value={localAsn}
            onChange={(e) => setLocalAsn(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded bg-[#13131c] border border-[#262634] text-sm text-white mono focus:border-[#d4ff3f] outline-none"
          />
        </div>
        <div>
          <label className="block text-[10px] mono uppercase text-[#7c7c8e] mb-1">Peer ASN</label>
          <input
            type="text"
            value={peerAsn}
            onChange={(e) => setPeerAsn(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded bg-[#13131c] border border-[#262634] text-sm text-white mono focus:border-[#d4ff3f] outline-none"
          />
        </div>
        <div>
          <label className="block text-[10px] mono uppercase text-[#7c7c8e] mb-1">Local IP / CIDR</label>
          <input
            type="text"
            value={localIp}
            onChange={(e) => setLocalIp(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded bg-[#13131c] border border-[#262634] text-sm text-white mono focus:border-[#d4ff3f] outline-none"
          />
        </div>
        <div>
          <label className="block text-[10px] mono uppercase text-[#7c7c8e] mb-1">Peer Neighbor IP</label>
          <input
            type="text"
            value={peerIp}
            onChange={(e) => setPeerIp(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded bg-[#13131c] border border-[#262634] text-sm text-white mono focus:border-[#d4ff3f] outline-none"
          />
        </div>
        <div>
          <label className="block text-[10px] mono uppercase text-[#7c7c8e] mb-1">Physical Interface</label>
          <input
            type="text"
            value={iface}
            onChange={(e) => setIface(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded bg-[#13131c] border border-[#262634] text-sm text-white mono focus:border-[#d4ff3f] outline-none"
          />
        </div>
        <div className="flex items-end gap-3">
          <div className="flex-1">
            <label className="block text-[10px] mono uppercase text-[#7c7c8e] mb-1">VLAN ID</label>
            <input
              type="text"
              value={vlanId}
              onChange={(e) => setVlanId(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded bg-[#13131c] border border-[#262634] text-sm text-white mono focus:border-[#d4ff3f] outline-none"
            />
          </div>
          <label className="flex items-center gap-2 px-3 py-2.5 rounded bg-[#13131c] border border-[#262634] text-xs mono text-white cursor-pointer select-none">
            <input
              type="checkbox"
              checked={enableBfd}
              onChange={(e) => setEnableBfd(e.target.checked)}
              className="accent-[#d4ff3f]"
            />
            <span>BFD</span>
          </label>
        </div>
      </div>

      <div className="relative rounded-xl bg-[#07070b] border border-[#1d1d28] p-4 overflow-x-auto">
        <button
          type="button"
          onClick={handleCopy}
          className="absolute top-3 right-3 px-2.5 py-1 rounded bg-[#14141e] border border-[#282838] text-[11px] mono text-[#c8c8d8] hover:text-[#d4ff3f] flex items-center gap-1.5"
        >
          {copied ? <Check className="w-3.5 h-3.5 text-[#d4ff3f]" /> : <Copy className="w-3.5 h-3.5" />}
          <span>{copied ? 'Copied!' : 'Copy Config'}</span>
        </button>
        <pre className="text-xs mono text-[#d4ff3f] leading-relaxed pr-24 whitespace-pre">
          {output}
        </pre>
      </div>
    </div>
  )
}
