#!/usr/bin/env node
'use strict';

const fs = require('fs');
const {
  HTML_PATH,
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

  const headMatch = html.match(/<head>([\s\S]*?)<\/head>/i);
  if (!headMatch) {
    fail('Could not locate <head>...</head> in HTML.');
    return;
  }
  const head = headMatch[1];

  const compiledMatch = head.match(
    /<style id="tailwind-compiled">([\s\S]*?)<\/style>/
  );
  if (!compiledMatch) {
    fail('Missing <style id="tailwind-compiled"> block in <head>.');
    return;
  }

  const inlinedCss = compiledMatch[1].trim();
  const inlinedBytes = Buffer.byteLength(inlinedCss, 'utf8');
  if (inlinedBytes === 0) {
    fail('<style id="tailwind-compiled"> block is empty.');
  }
  if (inlinedBytes >= MAX_CSS_BYTES) {
    fail(
      `Inlined Tailwind CSS is ${inlinedBytes} bytes, exceeding the ${MAX_CSS_BYTES}-byte limit.`
    );
  }

  const compiledIdx = head.indexOf('<style id="tailwind-compiled">');
  const customStyleIdx = head.indexOf('<style>');
  if (customStyleIdx === -1) {
    fail('Existing custom <style> block is missing from <head>.');
  } else if (compiledIdx > customStyleIdx) {
    fail(
      '<style id="tailwind-compiled"> must appear before the custom <style> block in <head>.'
    );
  }

  const customStyleMatch = head.match(/<style>([\s\S]*?)<\/style>/);
  const customCss = customStyleMatch ? customStyleMatch[1] : '';
  for (const expectedRule of ['safe-area-inset-top', '.no-scrollbar', 'input[type="number"]']) {
    if (!customCss.includes(expectedRule)) {
      fail(`Custom <style> block is missing expected rule: ${expectedRule}`);
    }
  }

  const freshCss = compileTailwindCss(html);
  if (inlinedCss !== freshCss) {
    fail(
      'Inlined <style id="tailwind-compiled"> is out of date with HTML classes. Run "npm run build:css".'
    );
  }

  if (!process.exitCode) {
    console.log(
      `PASS: Precompiled Tailwind CSS verified (${inlinedBytes} bytes, no CDN references, cascade order preserved, up to date).`
    );
  }
}

main();
