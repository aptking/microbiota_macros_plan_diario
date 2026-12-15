#!/usr/bin/env node
'use strict';

const fs = require('fs');
const {
  HTML_PATH,
  STYLES_PATH,
  MAX_CSS_BYTES,
  compileTailwindCss,
} = require('./build-tailwind');

function fail(message) {
  console.error(`FAIL: ${message}`);
  process.exitCode = 1;
}

function main() {
  const html = fs.readFileSync(HTML_PATH, 'utf8');

  if (/cdn\.tailwindcss\.com/i.test(html)) {
    fail('HTML still contains a reference to cdn.tailwindcss.com.');
  }

  if (/<style\b/i.test(html)) {
    fail('HTML must not contain inline <style> blocks under strict CSP.');
  }

  const headMatch = html.match(/<head>([\s\S]*?)<\/head>/i);
  if (!headMatch) {
    fail('Could not locate <head>...</head> in HTML.');
    return;
  }
  const head = headMatch[1];

  if (!/<link\s+rel=["']stylesheet["']\s+href=["']\.\/styles\.css["']\s*\/?>/i.test(head)) {
    fail('Missing <link rel="stylesheet" href="./styles.css" /> in <head>.');
  }

  if (!fs.existsSync(STYLES_PATH)) {
    fail('Missing compiled styles.css file.');
    return;
  }

  const compiledCss = fs.readFileSync(STYLES_PATH, 'utf8').trim();
  const compiledBytes = Buffer.byteLength(compiledCss, 'utf8');
  if (compiledBytes === 0) {
    fail('Compiled styles.css is empty.');
  }
  if (compiledBytes >= MAX_CSS_BYTES) {
    fail(
      `Compiled styles.css is ${compiledBytes} bytes, exceeding the ${MAX_CSS_BYTES}-byte limit.`
    );
  }

  for (const expectedRule of ['safe-area-inset-top', '.no-scrollbar', 'inner-spin-button']) {
    if (!compiledCss.includes(expectedRule)) {
      fail(`Compiled styles.css is missing expected custom rule: ${expectedRule}`);
    }
  }

  const freshCss = compileTailwindCss();
  if (compiledCss !== freshCss) {
    fail(
      'Compiled styles.css is out of date with HTML/JS classes. Run "npm run build:css".'
    );
  }

  if (!process.exitCode) {
    console.log(
      `PASS: Precompiled external Tailwind CSS verified (${compiledBytes} bytes, no CDN references, no inline <style>, up to date).`
    );
  }
}

main();
