/**
 * 系统工具检测工具
 */
const { execSync } = require('child_process');
const path = require('path');

const TOOLS = {
  jpegoptim: 'jpegoptim',
  optipng: 'optipng',
  pngout: 'pngout',
  gifsicle: 'gifsicle',
  cwebp: 'cwebp',
  webp: 'webp',
};

function hasTool(name) {
  try {
    execSync(`${TOOLS[name] || name} --version`, { stdio: 'ignore' });
    return true;
  } catch {
    return false;
  }
}

function getAvailableTools() {
  const available = {};
  for (const [key, cmd] of Object.entries(TOOLS)) {
    available[key] = hasTool(key);
  }
  return available;
}

module.exports = { hasTool, getAvailableTools };
