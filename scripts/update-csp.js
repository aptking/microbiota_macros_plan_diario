#!/usr/bin/env node
'use strict';

const crypto = require('crypto');
const fs = require('fs');
const path = require('path');

const ROOT_DIR = path.resolve(__dirname, '..');
const HTML_PATH = path.join(ROOT_DIR, 'microbiota_macros_plan_diario.html');

const CSP_META_RE = /<meta\s+http-equiv=["']Content-Security-Policy["']\s+content="[^"]*"\s*\/?>/i;
const INLINE_SCRIPT_RE = /<script(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/gi;
const INLINE_STYLE_RE = /<style[^>]*>([\s\S]*?)<\/style>/gi;

function sha256Base64(content) {
  const normalized = content.replace(/\r\n/g, '\n');
  return crypto.createHash('sha256').update(normalized, 'utf8').digest('base64');
}

function collectBlockHashes(html, regex) {
  const hashes = [];
  regex.lastIndex = 0;
  let match;
  while ((match = regex.exec(html)) !== null) {
    hashes.push(`'sha256-${sha256Base64(match[1])}'`);
  }
  return hashes;
}

function computeCspPolicy(html) {
  const scriptHashes = collectBlockHashes(html, INLINE_SCRIPT_RE);
  if (scriptHashes.length === 0) {
    throw new Error('No inline <script> blocks found in HTML file.');
  }

  const styleHashes = collectBlockHashes(html, INLINE_STYLE_RE);
  if (styleHashes.length === 0) {
    throw new Error('No inline <style> blocks found in HTML file.');
  }

  const styleSources = [...styleHashes];
  if (/https:\/\/fonts\.googleapis\.com/i.test(html)) {
    styleSources.push('https://fonts.googleapis.com');
  }

  const fontSources = ["'self'"];
  if (/https:\/\/fonts\.gstatic\.com|https:\/\/fonts\.googleapis\.com/i.test(html)) {
    fontSources.push('https://fonts.gstatic.com');
  }

  return [
    "default-src 'self'",
    `script-src ${scriptHashes.join(' ')}`,
    `style-src ${styleSources.join(' ')}`,
    `font-src ${fontSources.join(' ')}`,
    "img-src 'self' data:",
    "object-src 'none'",
    "base-uri 'self'",
    "connect-src 'none'",
  ].join('; ');
}

function injectCspMeta(html) {
  const policy = computeCspPolicy(html);
  const metaTag = `<meta http-equiv="Content-Security-Policy" content="${policy}" />`;

  if (CSP_META_RE.test(html)) {
    return html.replace(CSP_META_RE, () => metaTag);
  }

  if (/<meta\s+charset=["'][^"']*["']\s*\/?>/i.test(html)) {
    return html.replace(
      /(<meta\s+charset=["'][^"']*["']\s*\/?>)/i,
      `$1\n  ${metaTag}`
    );
  }

  throw new Error('Could not find <meta charset=...> or existing CSP meta tag in <head>.');
}

function updateCsp() {
  const html = fs.readFileSync(HTML_PATH, 'utf8');
  const updatedHtml = injectCspMeta(html);
  fs.writeFileSync(HTML_PATH, updatedHtml, 'utf8');
  console.log(`Updated Content-Security-Policy hashes in ${path.basename(HTML_PATH)}.`);
}

if (require.main === module) {
  updateCsp();
}

module.exports = {
  HTML_PATH,
  CSP_META_RE,
  sha256Base64,
  computeCspPolicy,
  injectCspMeta,
};
