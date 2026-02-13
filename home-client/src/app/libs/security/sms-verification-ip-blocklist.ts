import 'server-only';

import ipaddr from 'ipaddr.js';

import { getClientIpFromHeaders } from '@/app/libs/security/ip';

const BLOCKED_IP_RANGES: readonly string[] = [
  // 3xK Tech GmbH
  '45.3.32.0/19',
  '45.206.72.0/23',
  '65.111.0.0/19',
  '95.141.242.0/24',
  '104.167.19.0/24',
  '104.167.25.0/24',
  '104.207.32.0/19',
  '154.82.150.0/24',
  '154.82.168.0/22',
  '154.86.112.0/24',
  '154.86.113.0/24',
  '154.86.114.0/24',
  '154.193.152.0/22',
  '154.193.158.0/23',
  '154.199.14.0/23',
  '154.199.68.0/23',
  '154.213.160.0/24',
  '154.213.161.0/24',
  '154.213.162.0/24',
  '154.213.163.0/24',
  '154.213.164.0/24',
  '154.213.165.0/24',
  '154.213.166.0/24',
  '154.222.132.0/24',
  '156.239.156.0/23',
  '156.239.192.0/20',
  '156.239.208.0/20',
  '156.242.51.0/24',
  '156.249.124.0/22',
  '193.56.28.0/24',
  '209.50.160.0/19',
  '216.26.224.0/19',
];

type ParsedCidr = [ipaddr.IPv4 | ipaddr.IPv6, number];

function parseCidrOrSingleIp(value: string): ParsedCidr | null {
  const trimmed = value.trim();
  if (!trimmed) return null;

  try {
    if (trimmed.includes('/')) {
      return ipaddr.parseCIDR(trimmed);
    }

    const address = ipaddr.parse(trimmed);
    const bits = address.kind() === 'ipv4' ? 32 : 128;
    return [address, bits];
  } catch {
    return null;
  }
}

const BLOCKED_CIDRS: readonly ParsedCidr[] = BLOCKED_IP_RANGES.map(parseCidrOrSingleIp).filter((value): value is ParsedCidr => value !== null);

function formatCidrForLog(cidr: ParsedCidr): string {
  return `${cidr[0].toString()}/${cidr[1]}`;
}

export function getSmsVerificationIpBlockMatch(
  requestHeaders: Headers,
): { cidr: string; ip: string } | null {
  const clientIp = getClientIpFromHeaders(requestHeaders);
  if (!clientIp) return null;

  if (BLOCKED_CIDRS.length === 0) return null;

  for (const cidr of BLOCKED_CIDRS) {
    if (clientIp.kind() !== cidr[0].kind()) continue;
    if (clientIp.match(cidr)) {
      return { cidr: formatCidrForLog(cidr), ip: clientIp.toString() };
    }
  }

  return null;
}
