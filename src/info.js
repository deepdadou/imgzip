/**
 * 图片信息查看模块
 */
const sharp = require('sharp');
const fs = require('fs');
const path = require('path');
const chalk = require('chalk');

function formatBytes(bytes) {
  if (bytes < 1024) return bytes + ' B';
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
  return (bytes / (1024 * 1024)).toFixed(2) + ' MB';
}

async function info(file) {
  if (!fs.existsSync(file)) throw new Error(`文件不存在: ${file}`);

  const stat = fs.statSync(file);
  const meta = await sharp(file).metadata();
  const ext = path.extname(file).toLowerCase().replace('.', '');

  console.log(`\n${chalk.bold('🖼️  图片信息')}`);
  console.log(`  文件名: ${chalk.cyan(path.basename(file))}`);
  console.log(`  格式:   ${chalk.yellow(ext.toUpperCase())}`);
  console.log(`  尺寸:   ${chalk.yellow(meta.width + ' × ' + meta.height)} px`);
  console.log(`  大小:   ${chalk.yellow(formatBytes(stat.size))}`);
  console.log(`  通道:   ${chalk.gray(meta.channels || '—')}`);
  if (meta.density) console.log(`  DPI:    ${chalk.gray(meta.density)}`);
  if (meta.format) console.log(`  类型:   ${chalk.gray(meta.format)}`);
  if (meta.hasAlpha !== undefined) console.log(`  透明:   ${chalk.gray(meta.hasAlpha ? '是' : '否')}`);
  console.log('');
}

module.exports = { info };
