import React, { useState, useEffect, useRef } from 'react'
import { Zap, RotateCcw, Radio, ShieldCheck, AlertTriangle, Activity } from 'lucide-react'

export default function BgpFailoverLab() {
  const [linkState, setLinkState] = useState('healthy') // 'healthy' | 'cutting' | 'failed_over'
  const [bfdTimer, setBfdTimer] = useState(0)
  const [logs, setLogs] = useState([
    { time: '00:00:00.000', level: 'INFO', msg: 'BGP session to AS58717 (Primary 40G DWDM) ESTABLISHED · BFD UP (15ms)' },
    { time: '00:00:00.012', level: 'INFO', msg: 'BGP session to BDIX/Backup (AS-PATH Prepend) ESTABLISHED · STANDBY' }
  ])
  const timerRef = useRef(null)

  const addLog = (level, msg) => {
    const now = new Date()
    const ts = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}:${String(now.getSeconds()).padStart(2, '0')}.${String(now.getMilliseconds()).padStart(3, '0')}`
    setLogs(prev => [...prev.slice(-6), { time: ts, level, msg }])
  }

  const triggerFiberCut = () => {
    if (linkState !== 'healthy') return
    setLinkState('cutting')
    setBfdTimer(0)
    addLog('CRIT', 'CHASSIS_OPTICAL_ALARM: et-0/0/0.0 Rx power -34.8 dBm (LOS) — Fiber Cut Detected!')

    let ms = 0
    timerRef.current = setInterval(() => {
      ms += 6
      setBfdTimer(ms)

      if (ms === 18) {
        addLog('WARN', 'RPD_BFD_STATE_CHANGE: BFD session 103.250.64.1 -> DOWN (18ms hold expired)')
      }
      if (ms === 30) {
        addLog('WARN', 'RPD_BGP_NEIGHBOR_STATE_CHANGED: AS58717 withdrawn · recalculating best path')
      }
      if (ms >= 42) {
        clearInterval(timerRef.current)
        setBfdTimer(42)
        setLinkState('failed_over')
        addLog('OK', 'JUNOS_FIB_REPROGRAMMED: 100% traffic rerouted via Secondary BDIX Core (0.00% loss)')
      }
    }, 65)
  }

  const restorePrimary = () => {
    clearInterval(timerRef.current)
    setLinkState('healthy')
    setBfdTimer(0)
    addLog('INFO', 'OPTICAL_RECOVERED: et-0/0/0.0 Rx -4.2 dBm · Primary 40G eBGP restored')
  }

  useEffect(() => {
    return () => clearInterval(timerRef.current)
  }, [])

  const isCut = linkState !== 'healthy'
  const isRerouted = linkState === 'failed_over'

  return (
    <div className="p-5 sm:p-8 rounded-2xl bg-[#0c0c12] border border-[#1f1f2b] space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xs mono tracking-widest uppercase text-[#00f0ff] flex items-center gap-1.5">
              <Activity className="w-3.5 h-3.5" />
              <span>INTERACTIVE FAILOVER SIMULATOR</span>
            </span>
            <span className="text-[10px] mono px-2 py-0.5 rounded bg-[#14141e] border border-[#262634] text-[#8e8ea4]">
              BFD + eBGP
            </span>
          </div>
          <h3 className="text-xl sm:text-2xl font-bold text-white">
            Live DWDM Fiber-Cut &amp; 42ms BGP Convergence Lab
          </h3>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={triggerFiberCut}
            disabled={linkState !== 'healthy'}
            className="px-4 py-2.5 rounded-lg bg-rose-500/90 hover:bg-rose-500 disabled:opacity-40 text-white font-bold mono text-xs flex items-center gap-2 shadow-[0_0_18px_rgba(244,63,94,0.3)] transition-all"
          >
            <Zap className="w-4 h-4" />
            <span>{linkState === 'cutting' ? `CONVERGING (${bfdTimer}ms)...` : 'SIMULATE FIBER CUT'}</span>
          </button>

          {isCut && (
            <button
              type="button"
              onClick={restorePrimary}
              className="px-4 py-2.5 rounded-lg bg-[#14141e] border border-[#2e2e3d] hover:border-[#d4ff3f] text-[#d4ff3f] font-bold mono text-xs flex items-center gap-1.5 transition-all"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>RESTORE 40G LINK</span>
            </button>
          )}
        </div>
      </div>

      {/* Responsive Interactive Topology Visualizer */}
      <div className="p-4 sm:p-6 rounded-xl bg-[#08080c] border border-[#1b1b26] space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] mono">
          <span className="flex items-center gap-2">
            <span className={`w-2 h-2 rounded-full ${isRerouted ? 'bg-amber-400 animate-pulse' : isCut ? 'bg-rose-500 animate-ping' : 'bg-[#d4ff3f] animate-pulse'}`} />
            <span className="text-white font-semibold">
              STATE: {linkState === 'healthy' ? 'PRIMARY 40G ACTIVE' : linkState === 'cutting' ? 'BFD DETECTING LOSS...' : 'FAILOVER ACTIVE (BDIX BACKUP)'}
            </span>
          </span>
          <span className="text-[#8e8ea4]">
            CONVERGENCE: <strong className="text-[#d4ff3f]">{bfdTimer}ms</strong>
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-center">
          {/* Core Router Node */}
          <div className="p-4 rounded-xl bg-[#101018] border border-[#00f0ff]/40 text-center md:text-left">
            <div className="text-[10px] mono text-[#00f0ff] uppercase">Core Router</div>
            <div className="text-sm font-bold text-white mt-0.5">Amber IT MX960</div>
            <div className="text-[11px] mono text-[#808094] mt-1">AS138378 · RE0 Active</div>
          </div>

          {/* Dual Paths */}
          <div className="space-y-3">
            {/* Primary Path */}
            <div className={`p-3 rounded-lg border transition-all ${
              isCut
                ? 'bg-rose-950/30 border-rose-500/60'
                : 'bg-[#12180c] border-[#d4ff3f]/50 shadow-[0_0_15px_rgba(212,255,63,0.12)]'
            }`}>
              <div className="flex items-center justify-between text-[11px] mono">
                <span className={isCut ? 'text-rose-400 font-bold' : 'text-[#d4ff3f] font-bold'}>
                  {isCut ? '✕ PRIMARY CUT (LOS)' : '● PRIMARY 40G DWDM'}
                </span>
                <span className="text-[#88889a]">et-0/0/0.0</span>
              </div>
              <div className="h-1.5 w-full bg-[#1a1a24] rounded-full mt-2 overflow-hidden">
                <div className={`h-full transition-all duration-300 ${
                  isCut ? 'w-0 bg-rose-500' : 'w-full bg-[#d4ff3f] animate-pulse'
                }`} />
              </div>
            </div>

            {/* Secondary Path */}
            <div className={`p-3 rounded-lg border transition-all ${
              isRerouted
                ? 'bg-[#0c1a22] border-[#00f0ff] shadow-[0_0_18px_rgba(0,240,255,0.2)]'
                : 'bg-[#101016] border-[#232330] opacity-70'
            }`}>
              <div className="flex items-center justify-between text-[11px] mono">
                <span className={isRerouted ? 'text-[#00f0ff] font-bold' : 'text-[#8e8ea2]'}>
                  {isRerouted ? '● BACKUP ACTIVE (REROUTED)' : '○ SECONDARY BDIX'}
                </span>
                <span className="text-[#88889a]">xe-0/1/0.0</span>
              </div>
              <div className="h-1.5 w-full bg-[#1a1a24] rounded-full mt-2 overflow-hidden">
                <div className={`h-full transition-all duration-300 ${
                  isRerouted ? 'w-full bg-[#00f0ff] animate-pulse' : 'w-1/6 bg-[#3b3b4e]'
                }`} />
              </div>
            </div>
          </div>

          {/* Upstream Transit */}
          <div className="p-4 rounded-xl bg-[#101018] border border-[#2a2a38] text-center md:text-right">
            <div className="text-[10px] mono text-[#d4ff3f] uppercase">Global Transit &amp; IX</div>
            <div className="text-sm font-bold text-white mt-0.5">
              {isRerouted ? 'BDIX / Secondary Peer' : 'AS58717 Upstream'}
            </div>
            <div className="text-[11px] mono text-[#808094] mt-1 flex items-center justify-center md:justify-end gap-1">
              {isRerouted ? <ShieldCheck className="w-3.5 h-3.5 text-[#00f0ff]" /> : <Radio className="w-3.5 h-3.5 text-[#d4ff3f]" />}
              <span>{isRerouted ? '0.00% Packet Loss' : '100G Ready'}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Live Junos Syslog Stream */}
      <div className="rounded-xl bg-[#06060a] border border-[#1a1a24] p-3.5 sm:p-4 space-y-1.5 font-mono text-[11px] overflow-x-auto">
        <div className="text-[10px] text-[#6d6d82] uppercase mb-2 flex items-center justify-between">
          <span>LIVE JUNOS RPD SYSLOG STREAM</span>
          <span>/var/log/messages</span>
        </div>
        {logs.map((l, idx) => (
          <div key={idx} className="flex items-start gap-2.5 whitespace-nowrap sm:whitespace-normal">
            <span className="text-[#5e5e72]">{l.time}</span>
            <span className={`font-bold ${
              l.level === 'CRIT' ? 'text-rose-400' : l.level === 'WARN' ? 'text-amber-400' : l.level === 'OK' ? 'text-[#00f0ff]' : 'text-[#d4ff3f]'
            }`}>
              [{l.level}]
            </span>
            <span className="text-[#cfcfe0]">{l.msg}</span>
          </div>
        ))}
      </div>
    </div>
  )
}
