import 'server-only';

import ipaddr from 'ipaddr.js';

export type ClientIp = ipaddr.IPv4 | ipaddr.IPv6;

function parseForwardedHeader(value: string): string[] {
  const results: string[] = [];

  for (const entry of value.split(',')) {
    for (const pair of entry.split(';')) {
      const trimmed = pair.trim();
      if (!trimmed.toLowerCase().startsWith('for=')) continue;
      results.push(trimmed.slice('for='.length));
    }
  }

  return results;
}

function normalizeIpCandidate(candidate: string): string | null {
  let value = candidate.trim();
  if (!value) return null;

  if (value.toLowerCase() === 'unknown') return null;

  value = value.replace(/^["']+|["']+$/g, '');

  if (value.startsWith('[')) {
    const closingBracketIndex = value.indexOf(']');
    if (closingBracketIndex !== -1) {
      value = value.slice(1, closingBracketIndex);
    }
  } else {
    const ipv4WithPortMatch = /^(\d{1,3}(?:\.\d{1,3}){3}):\d+$/.exec(value);
    if (ipv4WithPortMatch) {
      value = ipv4WithPortMatch[1];
    }
  }

  const zoneIndex = value.indexOf('%');
  if (zoneIndex !== -1) {
    value = value.slice(0, zoneIndex);
  }

  return value;
}

export function getClientIpFromHeaders(headers: Headers): ClientIp | null {
  const candidates: string[] = [];

  const xForwardedFor = headers.get('x-forwarded-for');
  if (xForwardedFor) {
    candidates.push(...xForwardedFor.split(','));
  }

  const forwarded = headers.get('forwarded');
  if (forwarded) {
    candidates.push(...parseForwardedHeader(forwarded));
  }

  const xRealIp = headers.get('x-real-ip');
  if (xRealIp) {
    candidates.push(xRealIp);
  }

  const cfConnectingIp = headers.get('cf-connecting-ip');
  if (cfConnectingIp) {
    candidates.push(cfConnectingIp);
  }

  const trueClientIp = headers.get('true-client-ip');
  if (trueClientIp) {
    candidates.push(trueClientIp);
  }

  for (const candidate of candidates) {
    const normalized = normalizeIpCandidate(candidate);
    if (!normalized) continue;
    if (!ipaddr.isValid(normalized)) continue;
    return ipaddr.process(normalized);
  }

  return null;
}
