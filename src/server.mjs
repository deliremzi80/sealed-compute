import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildConfidentialQuoteRequest } from './intent-router.mjs';
import { commitQuote, clearSealedAuction } from './auction.mjs';
import { probeSocks5 } from './nym-transport.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const WEB_DIR = path.join(__dirname, '..', 'docs');
const PORT = Number(process.env.PORT || 4183);

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
};

function readJson(req) {
  return new Promise((resolve, reject) => {
    let data = '';
    req.on('data', (c) => (data += c));
    req.on('end', () => {
      try {
        resolve(JSON.parse(data || '{}'));
      } catch (e) {
        reject(e);
      }
    });
  });
}

http
  .createServer(async (req, res) => {
    const url = (req.url || '/').split('?')[0];

    if (req.method === 'GET' && url === '/api/nym-status') {
      const s = await probeSocks5('127.0.0.1', 1080, 800);
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify(s));
      return;
    }

    if (req.method === 'POST' && url === '/api/simulate') {
      try {
        const body = await readJson(req);
        const maxBudgetUnits = String(body.maxBudgetUnits || '5000000');
        const maxLatencyMs = Number(body.maxLatencyMs || 2500);
        const modelClass = String(body.modelClass || 'qwen/qwen3-14b');

        const reveals = [
          { providerId: 'gpu-eu-alpha', modelClass, priceUnits: '4200000', latencyMs: 1100, salt: 'salt_alpha_991' },
          { providerId: 'gpu-sg-beta', modelClass, priceUnits: '3400000', latencyMs: 1650, salt: 'salt_beta_228' },
          { providerId: 'gpu-us-gamma', modelClass, priceUnits: '6100000', latencyMs: 900, salt: 'salt_gamma_771' },
        ];
        const commitments = new Map();
        for (const r of reveals) {
          const c = commitQuote(r.providerId, r.priceUnits, r.latencyMs, r.salt);
          commitments.set(c.providerId, c.commitment);
        }

        const auction = clearSealedAuction({ maxBudgetUnits, maxLatencyMs, modelClass, reveals, commitments });
        const quote = buildConfidentialQuoteRequest({
          dry: true,
          originAsset: 'nep141:bsc-usdc.omft.near',
          destinationAsset: 'nep141:wrap.near',
          amount: auction.matched ? auction.winner.clearingPriceUnits : '1000000',
          confidentiality: 'advanced',
          embeddedConfidentialAccount: Boolean(body.embedded),
          refundTo: 'agent.seal.near',
          recipient: auction.matched ? `${auction.winner.providerId}.near` : 'agent.seal.near',
          prompt: body.leakedPrompt || 'CONFIDENTIAL_STRATEGY_PROMPT',
          hostIp: '203.0.113.42',
          treasuryBalance: '999999999',
          localPath: '/home/agent/keys.json',
        });

        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ auction, quote }));
      } catch (e) {
        res.writeHead(400, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: e.message }));
      }
      return;
    }

    const file = path.join(WEB_DIR, url === '/' ? 'index.html' : path.basename(url));
    if (!fs.existsSync(file) || !fs.statSync(file).isFile()) {
      res.writeHead(404);
      res.end('Not found');
      return;
    }
    res.writeHead(200, { 'Content-Type': MIME[path.extname(file)] || 'application/octet-stream' });
    fs.createReadStream(file).pipe(res);
  })
  .listen(PORT, '127.0.0.1', () => {
    console.log(`SealedCompute cockpit listening on http://127.0.0.1:${PORT}`);
  });
