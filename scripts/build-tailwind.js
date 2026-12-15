#!/usr/bin/env node
'use strict';

const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

const ROOT_DIR = path.resolve(__dirname, '..');
const HTML_PATH = path.join(ROOT_DIR, 'microbiota_macros_plan_diario.html');
const APP_JS_PATH = path.join(ROOT_DIR, 'app.js');
const STYLES_PATH = path.join(ROOT_DIR, 'styles.css');
const CONFIG_PATH = path.join(ROOT_DIR, 'tailwind.config.js');
const INPUT_CSS_PATH = path.join(ROOT_DIR, 'src', 'tailwind.css');
const MAX_CSS_BYTES = 25 * 1024;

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

function compileTailwindCss() {
  const output = execFileSync(
    getTailwindBinary(),
    [
      '-c',
      CONFIG_PATH,
      '-i',
      INPUT_CSS_PATH,
      '--minify',
    ],
    {
      cwd: ROOT_DIR,
      encoding: 'utf8',
      maxBuffer: 10 * 1024 * 1024,
    }
  );
  return output.trim();
}

function build() {
  const css = compileTailwindCss();
  const cssBytes = Buffer.byteLength(css, 'utf8');

  if (!css) {
    throw new Error('Compiled Tailwind CSS is empty.');
  }
  if (cssBytes >= MAX_CSS_BYTES) {
    throw new Error(
      `Compiled Tailwind CSS (${cssBytes} bytes) exceeds the ${MAX_CSS_BYTES}-byte budget.`
    );
  }

  fs.writeFileSync(STYLES_PATH, css + '\n', 'utf8');
  console.log(
    `Compiled Tailwind CSS (${cssBytes} bytes) to ${path.basename(STYLES_PATH)}.`
  );
}

if (require.main === module) {
  build();
}

module.exports = {
  HTML_PATH,
  APP_JS_PATH,
  STYLES_PATH,
  MAX_CSS_BYTES,
  compileTailwindCss,
};
