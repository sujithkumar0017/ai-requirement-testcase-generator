export interface UrlValidationResult {
  isValid: boolean;
  normalizedUrl?: string;
  error?: string;
  isBlockedBySecurity?: boolean;
}

export function validateAndSanitizeUrl(rawUrl: string): UrlValidationResult {
  if (!rawUrl || typeof rawUrl !== "string") {
    return { isValid: false, error: "Website URL is required" };
  }

  const trimmed = rawUrl.trim();
  if (!trimmed) {
    return { isValid: false, error: "Website URL cannot be blank" };
  }

  // Reject explicit unsupported protocols immediately
  if (/^([a-z0-9+.-]+):/i.test(trimmed)) {
    const protocolMatch = trimmed.match(/^([a-z0-9+.-]+):/i);
    const proto = protocolMatch ? protocolMatch[1].toLowerCase() : "";
    if (proto !== "http" && proto !== "https") {
      return {
        isValid: false,
        error: `Protocol '${proto}:' is forbidden. Only HTTP and HTTPS are allowed.`,
        isBlockedBySecurity: true,
      };
    }
  }

  let parsed: URL;
  try {
    const withProtocol = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
    parsed = new URL(withProtocol);
  } catch {
    return { isValid: false, error: "Invalid URL format" };
  }

  if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
    return {
      isValid: false,
      error: "Only HTTP and HTTPS protocols are supported",
      isBlockedBySecurity: true,
    };
  }

  const hostname = parsed.hostname.toLowerCase();

  // Check for SSRF & Security blocklist
  if (
    !hostname ||
    hostname === "localhost" ||
    hostname.endsWith(".localhost") ||
    hostname === "127.0.0.1" ||
    hostname === "0.0.0.0" ||
    hostname === "::1" ||
    hostname === "[::1]" ||
    hostname === "169.254.169.254" || // AWS / GCP / Azure metadata
    hostname === "metadata.google.internal" ||
    hostname.endsWith(".internal") ||
    hostname.endsWith(".local") ||
    hostname.endsWith(".lan") ||
    hostname.endsWith(".corp") ||
    hostname.endsWith(".home")
  ) {
    return {
      isValid: false,
      error: `Access to internal host '${hostname}' is blocked for security (SSRF protection).`,
      isBlockedBySecurity: true,
    };
  }

  // IPv4 Private Range Check
  const ipv4Regex = /^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/;
  const match = hostname.match(ipv4Regex);
  if (match) {
    const octet1 = parseInt(match[1], 10);
    const octet2 = parseInt(match[2], 10);

    // 10.0.0.0/8
    if (octet1 === 10) {
      return {
        isValid: false,
        error: "Private network IP range (10.0.0.0/8) is prohibited.",
        isBlockedBySecurity: true,
      };
    }
    // 127.0.0.0/8
    if (octet1 === 127 || octet1 === 0) {
      return {
        isValid: false,
        error: "Loopback IP range is prohibited.",
        isBlockedBySecurity: true,
      };
    }
    // 172.16.0.0/12 (172.16 - 172.31)
    if (octet1 === 172 && octet2 >= 16 && octet2 <= 31) {
      return {
        isValid: false,
        error: "Private network IP range (172.16.0.0/12) is prohibited.",
        isBlockedBySecurity: true,
      };
    }
    // 192.168.0.0/16
    if (octet1 === 192 && octet2 === 168) {
      return {
        isValid: false,
        error: "Private network IP range (192.168.0.0/16) is prohibited.",
        isBlockedBySecurity: true,
      };
    }
    // 169.254.0.0/16 (Link Local)
    if (octet1 === 169 && octet2 === 254) {
      return {
        isValid: false,
        error: "Link-local / cloud metadata range is prohibited.",
        isBlockedBySecurity: true,
      };
    }
  }

  return {
    isValid: true,
    normalizedUrl: parsed.href,
  };
}
