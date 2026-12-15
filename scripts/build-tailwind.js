#!/usr/bin/env node
'use strict';

const fs = require('fs');
const os = require('os');
const path = require('path');
const { execFileSync } = require('child_process');
const { CSP_META_RE, injectCspMeta } = require('./update-csp');

const ROOT_DIR = path.resolve(__dirname, '..');
const HTML_PATH = path.join(ROOT_DIR, 'microbiota_macros_plan_diario.html');
const CONFIG_PATH = path.join(ROOT_DIR, 'tailwind.config.js');
const INPUT_CSS_PATH = path.join(ROOT_DIR, 'src', 'tailwind.css');
const MAX_CSS_BYTES = 25 * 1024;

const COMPILED_STYLE_RE = /<style id="tailwind-compiled">[\s\S]*?<\/style>/;
const CDN_SCRIPT_RE = /^[ \t]*<script\s+src=["']https?:\/\/cdn\.tailwindcss\.com(?:\/[^"']*)?["'][^>]*><\/script>[ \t]*\r?\n?/gm;

function stripCompiledStyle(html) {
  return html
    .replace(COMPILED_STYLE_RE, '')
    .replace(CDN_SCRIPT_RE, '')
    .replace(CSP_META_RE, '');
}

function getTailwindBinary() {
  const binName = process.platform === 'win32' ? 'tailwindcss.cmd' : 'tailwindcss';
  const binPath = path.join(ROOT_DIR, 'node_modules', '.bin', binName);
  if (!fs.existsSync(binPath)) {
    throw new Error(
      `Local tailwindcss binary not found at ${binPath}. Run "npm install" first.`
    );
  }
  return binPath;
}

function compileTailwindCss(html) {
  const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'tailwind-scan-'));
  const tempHtmlPath = path.join(tempDir, 'source.html');

  try {
    fs.writeFileSync(tempHtmlPath, stripCompiledStyle(html), 'utf8');
    const output = execFileSync(
      getTailwindBinary(),
      [
        '-c',
        CONFIG_PATH,
        '-i',
        INPUT_CSS_PATH,
        '--content',
        tempHtmlPath,
        '--minify',
      ],
      {
        cwd: ROOT_DIR,
        encoding: 'utf8',
        maxBuffer: 10 * 1024 * 1024,
      }
    );
    return output.trim();
  } finally {
    fs.rmSync(tempDir, { recursive: true, force: true });
  }
}

function injectCompiledCss(html, css) {
  const headMatch = html.match(/<head>([\s\S]*?)<\/head>/i);
  if (!headMatch) {
    throw new Error('Could not find <head>...</head> in HTML file.');
  }

  let headInner = headMatch[1].replace(CDN_SCRIPT_RE, '');
  const styleTag = `<style id="tailwind-compiled">${css}</style>`;

  if (COMPILED_STYLE_RE.test(headInner)) {
    headInner = headInner.replace(COMPILED_STYLE_RE, () => styleTag);
  } else {
    const customStyleMatch = headInner.match(/([ \t]*)<style>/i);
    if (!customStyleMatch) {
      throw new Error('Could not find existing custom <style> block in <head>.');
    }
    const indent = customStyleMatch[1] || '  ';
    headInner = headInner.replace(
      /([ \t]*)<style>/i,
      () => `${indent}${styleTag}\n${indent}<style>`
    );
  }

  return html.replace(/<head>[\s\S]*?<\/head>/i, () => `<head>${headInner}</head>`);
}

function build() {
  const html = fs.readFileSync(HTML_PATH, 'utf8');
  const css = compileTailwindCss(html);
  const cssBytes = Buffer.byteLength(css, 'utf8');

  if (!css) {
    throw new Error('Compiled Tailwind CSS is empty.');
  }
  if (cssBytes >= MAX_CSS_BYTES) {
    throw new Error(
      `Compiled Tailwind CSS (${cssBytes} bytes) exceeds the ${MAX_CSS_BYTES}-byte budget.`
    );
  }

  const updatedHtml = injectCspMeta(injectCompiledCss(html, css));
  fs.writeFileSync(HTML_PATH, updatedHtml, 'utf8');
  console.log(
    `Compiled and inlined Tailwind CSS (${cssBytes} bytes) into ${path.basename(HTML_PATH)}.`
  );
}

if (require.main === module) {
  build();
}

module.exports = {
  HTML_PATH,
  MAX_CSS_BYTES,
  COMPILED_STYLE_RE,
  compileTailwindCss,
  injectCompiledCss,
  stripCompiledStyle,
};
