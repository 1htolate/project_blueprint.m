import { isIP } from 'node:net';

export function clientIp(header) {
  const ip = header?.split(',')[0].trim() ?? '';
  return isIP(ip) ? ip : null;
}

// Ohne gültige IP gibt es keinen gemeinsamen Sammel-Eimer: Join zählt dann je Code, Login je Codename.
export function buckets(ip, target, code) {
  if (ip) return [[`ip|${ip}`, 20], [`t|${ip}|${target}`, 5]];
  return [[target === 'join' ? `code|${code}` : `name|${target}`, 5]];
}

export async function isOver(hit, list) {
  const rows = await hit(list.map(([key]) => key));
  const count = new Map(rows.map((r) => [r.key, r.n]));
  return list.some(([key, limit]) => count.get(key) > limit);
}
