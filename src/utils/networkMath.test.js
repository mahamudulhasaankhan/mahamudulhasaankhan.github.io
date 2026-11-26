import test from 'node:test'
import assert from 'node:assert/strict'
import { calculateIpv6Subnet, calculateFiberLink } from './networkMath.js'

test('calculateIpv6Subnet computes /48 carrier allocation correctly', () => {
  const res = calculateIpv6Subnet('2406:d000:1a::1', 48)
  assert.ok(res)
  assert.equal(res.network, '2406:d000:001a:0000:0000:0000:0000:0000')
  assert.equal(res.rangeEnd, '2406:d000:001a:ffff:ffff:ffff:ffff:ffff')
  assert.equal(res.slash64Count, '65,536')
})

test('calculateIpv6Subnet rejects invalid prefix or address', () => {
  assert.equal(calculateIpv6Subnet('invalid::ip::v6', 48), null)
  assert.equal(calculateIpv6Subnet('2001:db8::1', 129), null)
})

test('calculateFiberLink computes 15km 1310nm optical budget accurately', () => {
  const res = calculateFiberLink({
    distanceKm: 15,
    wavelength: '1310',
    spliceCount: 4,
    connectorPairs: 2,
    txPowerDbm: 2.0,
    rxSensDbm: -24.0
  })
  assert.equal(res.alpha, 0.35)
  assert.equal(res.totalLoss, 6.45)
  assert.equal(res.rxPower, -4.45)
  assert.equal(res.margin, 19.55)
})
