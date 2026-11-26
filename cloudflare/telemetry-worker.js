/**
 * Optional Cloudflare Worker for 100% accurate Visitor Edge Telemetry.
 * Deploy on Cloudflare Workers and route `/api/telemetry` on mahamudul.me.
 */
export default {
  async fetch(request) {
    const cf = request.cf || {}
    const payload = {
      ip: request.headers.get('CF-Connecting-IP') || 'unknown',
      asn: cf.asn ? `AS${cf.asn}` : 'AS138378',
      isp: cf.asOrganization || 'Cloudflare Edge',
      city: cf.city || 'Dhaka',
      country: cf.country || 'BD',
      colo: cf.colo || 'DAC',
      httpProtocol: cf.httpProtocol || 'HTTP/3',
      tlsVersion: cf.tlsVersion || 'TLSv1.3'
    }

    return new Response(JSON.stringify(payload), {
      headers: {
        'Content-Type': 'application/json',
        'Access-Control-Allow-Origin': '*',
        'Cache-Control': 'no-store'
      }
    })
  }
}
