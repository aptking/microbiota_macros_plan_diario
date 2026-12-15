#!/usr/bin/env node
'use strict';

const fs = require('fs');
const {
  HTML_PATH,
  CSP_META_RE,
  computeCspPolicy,
} = require('./update-csp');

function fail(message) {
  console.error(`FAIL: ${message}`);
  process.exitCode = 1;
}

function main() {
  const html = fs.readFileSync(HTML_PATH, 'utf8');

  const headMatch = html.match(/<head>([\s\S]*?)<\/head>/i);
  if (!headMatch) {
    fail('Could not locate <head>...</head> in HTML.');
    return;
  }
  const head = headMatch[1];

  const metaMatch = head.match(
    /<meta\s+http-equiv=["']Content-Security-Policy["']\s+content="([^"]*)"\s*\/?>/i
  );
  if (!metaMatch) {
    fail('Missing <meta http-equiv="Content-Security-Policy"> tag in <head>.');
    return;
  }

  const actualPolicy = metaMatch[1].trim();
  const expectedPolicy = computeCspPolicy(html);

  if (/['"]unsafe-inline['"]/i.test(actualPolicy)) {
    fail("CSP policy must not contain 'unsafe-inline'.");
  }
  if (/['"]unsafe-hashes['"]/i.test(actualPolicy)) {
    fail("CSP policy must not contain 'unsafe-hashes'.");
  }
  if (!/script-src\s+[^;]*'sha256-[A-Za-z0-9+/=]+'/.test(actualPolicy)) {
    fail("CSP script-src must authorize the inline script using a 'sha256-...' hash.");
  }
  if (actualPolicy !== expectedPolicy) {
    fail(
      'CSP meta tag is out of date with inline <script>/<style> hashes. Run "npm run build:csp".'
    );
  }

  const inlineHandlers = html.match(
    /\bon(?:click|input|change|submit|focus|blur|keydown|keyup|mouseover)\s*=/gi
  );
  if (inlineHandlers && inlineHandlers.length > 0) {
    fail(`Found ${inlineHandlers.length} inline event handler attribute(s) in HTML.`);
  }

  const inlineStyles = html.match(/\sstyle\s*=\s*["']/gi);
  if (inlineStyles && inlineStyles.length > 0) {
    fail(`Found ${inlineStyles.length} inline style="..." attribute(s) in HTML.`);
  }

  if (!process.exitCode) {
    console.log(
      'PASS: Hashed CSP verified (no unsafe-inline/unsafe-hashes, hashes up to date, 0 inline handlers, 0 inline styles).'
    );
  }
}

main();
