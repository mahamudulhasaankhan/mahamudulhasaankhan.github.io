import React, { useState } from 'react'
import { Send, CheckCircle2, AlertCircle, Loader2 } from 'lucide-react'

const WEB3FORMS_KEY = import.meta.env.VITE_WEB3FORMS_KEY || '64e06d63-0c67-4b32-9107-0b274c0c82b2'

export default function ContactForm() {
  const [form, setForm] = useState({ name: '', email: '', message: '', botcheck: '' })
  const [status, setStatus] = useState('idle') // 'idle' | 'sending' | 'sent' | 'error'
  const [errorMsg, setErrorMsg] = useState('')

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (form.botcheck) return // Honeypot trap for spam bots
    if (!form.name.trim() || !form.email.trim() || !form.message.trim()) return

    // Client-side 60s cooldown against rapid repeat submissions
    const lastSent = Number(localStorage.getItem('mahamudul_last_msg_at') || 0)
    const elapsedSec = Math.floor((Date.now() - lastSent) / 1000)
    if (lastSent && elapsedSec < 60) {
      setStatus('error')
      setErrorMsg(`Rate limit active: please wait ${60 - elapsedSec}s before sending again.`)
      return
    }

    setStatus('sending')
    setErrorMsg('')
    const controller = new AbortController()
    const timeoutId = setTimeout(() => controller.abort(), 8000)

    try {
      // 1. Prefer Web3Forms (Cloudflare-backed, <300ms global latency) if key is configured
      if (WEB3FORMS_KEY) {
        const res = await fetch('https://api.web3forms.com/submit', {
          method: 'POST',
          signal: controller.signal,
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify({
            access_key: WEB3FORMS_KEY,
            name: form.name,
            email: form.email,
            message: form.message,
            subject: `Portfolio Inquiry from ${form.name} (mahamudul.me)`
          })
        })
        clearTimeout(timeoutId)
        const data = await res.json().catch(() => ({}))
        if (res.ok && data.success) {
          localStorage.setItem('mahamudul_last_msg_at', String(Date.now()))
          setStatus('sent')
          setForm({ name: '', email: '', message: '', botcheck: '' })
          return
        }
        throw new Error(data.message || 'Web3Forms delivery failed')
      }

      // 2. Otherwise try self-hosted Cloudflare Worker endpoint (/api/contact)
      const workerRes = await fetch('/api/contact', {
        method: 'POST',
        signal: controller.signal,
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          name: form.name,
          email: form.email,
          message: form.message
        })
      })
      clearTimeout(timeoutId)
      if (workerRes.ok) {
        setStatus('sent')
        setForm({ name: '', email: '', message: '' })
        return
      }
      throw new Error('Add VITE_WEB3FORMS_KEY or deploy /api/contact Worker for instant web dispatch.')
    } catch (err) {
      clearTimeout(timeoutId)
      setStatus('error')
      setErrorMsg(err.name === 'AbortError' ? 'Network timeout.' : (err.message || 'Could not reach mail relay.'))
    }
  }

  return (
    <form onSubmit={handleSubmit} className="pt-4 border-t border-[#1e1e28] space-y-4">
      <div className="flex items-center justify-between">
        <span className="text-xs mono uppercase tracking-widest text-[#d4ff3f] font-semibold">
          Direct Dispatch // Instant Message
        </span>
        <span className="text-[10px] mono text-[#7c7c8e]">ENCRYPTED WEB RELAY</span>
      </div>

      {/* Hidden Honeypot Anti-Bot Field */}
      <input
        type="checkbox"
        name="botcheck"
        checked={Boolean(form.botcheck)}
        onChange={(e) => setForm({ ...form, botcheck: e.target.checked ? '1' : '' })}
        className="hidden"
        tabIndex={-1}
        autoComplete="off"
      />

      <div className="grid sm:grid-cols-2 gap-3">
        <input
          type="text"
          required
          value={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })}
          placeholder="Your Name / Organization"
          className="w-full px-4 py-3 rounded-lg bg-[#09090d] border border-[#242430] text-sm text-white placeholder-[#666678] focus:outline-none focus:border-[#d4ff3f] transition-colors"
        />
        <input
          type="email"
          required
          value={form.email}
          onChange={(e) => setForm({ ...form, email: e.target.value })}
          placeholder="Your Email Address"
          className="w-full px-4 py-3 rounded-lg bg-[#09090d] border border-[#242430] text-sm text-white placeholder-[#666678] focus:outline-none focus:border-[#d4ff3f] transition-colors"
        />
      </div>

      <textarea
        rows={3}
        required
        value={form.message}
        onChange={(e) => setForm({ ...form, message: e.target.value })}
        placeholder="Describe your network architecture, peering, or engineering inquiry..."
        className="w-full px-4 py-3 rounded-lg bg-[#09090d] border border-[#242430] text-sm text-white placeholder-[#666678] focus:outline-none focus:border-[#d4ff3f] transition-colors resize-none"
      />

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <button
          type="submit"
          disabled={status === 'sending'}
          className="w-full sm:w-auto justify-center px-6 py-3 rounded-lg bg-[#00f0ff] text-[#08080a] font-bold mono text-xs hover:bg-[#33f3ff] transition-all flex items-center gap-2 disabled:opacity-60 shadow-[0_0_20px_rgba(0,240,255,0.25)]"
        >
          {status === 'sending' ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>TRANSMITTING PACKET...</span>
            </>
          ) : (
            <>
              <Send className="w-4 h-4" />
              <span>SEND DIRECT MESSAGE</span>
            </>
          )}
        </button>

        {status === 'sent' && (
          <div className="flex items-center gap-2 text-xs mono text-[#d4ff3f]">
            <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
            <span>Packet delivered! I will reply shortly.</span>
          </div>
        )}

        {status === 'error' && (
          <div className="flex flex-wrap items-center gap-2 text-xs mono text-rose-400">
            <AlertCircle className="w-4 h-4 flex-shrink-0" />
            <span>{errorMsg}</span>
            <a
              href={`mailto:contact@mahamudul.me?subject=${encodeURIComponent(`Portfolio Inquiry from ${form.name || 'Visitor'}`)}&body=${encodeURIComponent(form.message || '')}`}
              className="underline text-[#d4ff3f] hover:text-white"
            >
              Send via Mail App ↗
            </a>
          </div>
        )}
      </div>
    </form>
  )
}
