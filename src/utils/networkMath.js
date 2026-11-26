/**
 * Pure IPv6 CIDR & Fiber Link Budget math helpers (shared by UI & unit tests).
 */

export function expandIpv6(ip) {
  const clean = ip.trim().toLowerCase()
  const parts = clean.split('::')
  if (parts.length > 2) return null

  const left = parts[0] ? parts[0].split(':').filter(Boolean) : []
  const right = parts[1] ? parts[1].split(':').filter(Boolean) : []
  const missing = 8 - (left.length + right.length)
  if (parts.length === 1 && left.length !== 8) return null
  if (missing < 0) return null

  const full = [
    ...left,
    ...(parts.length === 2 ? Array(missing).fill('0') : []),
    ...right
  ]
  if (full.length !== 8) return null
  if (!full.every(g => /^[0-9a-f]{1,4}$/.test(g))) return null

  return full.map(g => g.padStart(4, '0'))
}

export function ipv6GroupsToBigInt(groups) {
  return groups.reduce((acc, g) => (acc << 16n) + BigInt(parseInt(g, 16)), 0n)
}

export function bigIntToIpv6(val) {
  const groups = []
  for (let i = 7; i >= 0; i--) {
    const part = Number((val >> BigInt(i * 16)) & 0xffffn)
    groups.push(part.toString(16).padStart(4, '0'))
  }
  return groups.join(':')
}

export function calculateIpv6Subnet(ipStr, prefix) {
  const groups = expandIpv6(ipStr)
  if (!groups || prefix < 1 || prefix > 128) return null

  const addr = ipv6GroupsToBigInt(groups)
  const hostBits = BigInt(128 - prefix)
  const mask = prefix === 0 ? 0n : ((1n << 128n) - 1n) ^ ((1n << hostBits) - 1n)
  const network = addr & mask
  const last = network | ((1n << hostBits) - 1n)
  const slash64Count = prefix <= 64 ? (1n << BigInt(64 - prefix)).toLocaleString() : '0 (< /64)'

  return {
    expanded: groups.join(':'),
    network: bigIntToIpv6(network),
    rangeStart: bigIntToIpv6(network),
    rangeEnd: bigIntToIpv6(last),
    slash64Count,
    prefix
  }
}

export function calculateFiberLink({ distanceKm, wavelength, spliceCount, connectorPairs, txPowerDbm, rxSensDbm }) {
  const alpha = String(wavelength) === '1310' ? 0.35 : 0.22
  const fiberLoss = distanceKm * alpha
  const spliceLoss = spliceCount * 0.05
  const connLoss = connectorPairs * 0.5
  const totalLoss = fiberLoss + spliceLoss + connLoss
  const rxPower = txPowerDbm - totalLoss
  const margin = rxPower - rxSensDbm

  return {
    alpha,
    totalLoss: Number(totalLoss.toFixed(2)),
    rxPower: Number(rxPower.toFixed(2)),
    margin: Number(margin.toFixed(2))
  }
}
