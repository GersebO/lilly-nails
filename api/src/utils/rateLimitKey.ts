// src/utils/rateLimitKey.ts
import { isIPv6 } from "net";

/**
 * Identificador de visitante para el límite de envíos. En IPv6 cada equipo dispone
 * de una subred /64 completa, así que se agrupa por ella.
 */
export function rateLimitKey(ip: string = ""): string {
  const address = ip.split("%")[0];

  const mapped = /^::ffff:(\d+\.\d+\.\d+\.\d+)$/i.exec(address);
  if (mapped) return mapped[1];
  if (!isIPv6(address)) return address;

  const [head, tail] = address.split("::");
  const left = head ? head.split(":") : [];
  const right = tail ? tail.split(":") : [];
  const groups =
    tail === undefined
      ? left
      : [...left, ...Array<string>(Math.max(0, 8 - left.length - right.length)).fill("0"), ...right];

  const prefix = groups.slice(0, 4).map((group) => parseInt(group, 16).toString(16));
  return `${prefix.join(":")}::/64`;
}
