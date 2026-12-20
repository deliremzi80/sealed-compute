import net from 'node:net';

/**
 * Optional Nym Mixnet SOCKS5 Transport Guard.
 * Enforces FAIL-CLOSED privacy: when `requireNym` is true and the local Nym SOCKS5
 * client is unreachable, requests are REFUSED instead of silently falling back to direct IP.
 */

export async function probeSocks5(host = '127.0.0.1', port = 1080, timeoutMs = 1500) {
  return new Promise((resolve) => {
    const socket = net.createConnection({ host, port });
    let done = false;
    const finish = (ok, reason) => {
      if (done) return;
      done = true;
      socket.destroy();
      resolve({ ok, host, port, reason });
    };
    socket.setTimeout(timeoutMs);
    socket.on('connect', () => finish(true, 'reachable'));
    socket.on('timeout', () => finish(false, 'timeout'));
    socket.on('error', (err) => finish(false, err.code || err.message));
  });
}

export async function assertPrivacyTransport({ requireNym = true, host = '127.0.0.1', port = 1080 } = {}) {
  const status = await probeSocks5(host, port);
  if (requireNym && !status.ok) {
    throw new Error(
      `FAIL_CLOSED_NYM: Nym mixnet SOCKS5 (${host}:${port}) unreachable (${status.reason}). Refusing direct IP egress.`
    );
  }
  return {
    mode: status.ok ? 'nym-mixnet' : 'direct-allowed',
    proxy: status.ok ? `socks5h://${host}:${port}` : null,
    status,
  };
}
