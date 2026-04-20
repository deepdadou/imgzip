/**
 * 图片格式转换模块
 */
const sharp = require('sharp');
const fs = require('fs');
const path = require('path');
const chalk = require('chalk');

const SUPPORTED = ['png', 'jpg', 'jpeg', 'webp', 'gif'];

async function convert(file, opts = {}) {
  const { to = 'png', quality = 80, output: outPath } = opts;

  if (!SUPPORTED.includes(to)) throw new Error(`不支持的格式: ${to}，支持: ${SUPPORTED.join(', ')}`);
  if (!fs.existsSync(file)) throw new Error(`文件不存在: ${file}`);

  const base = path.basename(file, path.extname(file));
  const outFile = outPath || `${base}.${to}`;
  const beforeSize = fs.statSync(file).size;

  let pipeline = sharp(file);
  if (to === 'jpg' || to === 'jpeg') pipeline = pipeline.jpeg({ quality: Math.min(quality, 95) });
  else if (to === 'png') pipeline = pipeline.png();
  else if (to === 'webp') pipeline = pipeline.webp({ quality });
  else if (to === 'gif') pipeline = pipeline.gif();

  await pipeline.toFile(outFile);

  const afterSize = fs.statSync(outFile).size;
  const pct = (((afterSize - beforeSize) / beforeSize) * 100).toFixed(1);
  const diffStr = afterSize < beforeSize ? `节省 ${Math.abs(pct)}%` : `增大 ${pct}%`;
  console.log(chalk.green(`✅ 转换完成: ${path.basename(outFile)}`));
  console.log(chalk.cyan(`   📦 ${formatBytes(beforeSize)} → ${formatBytes(afterSize)} (${diffStr})`));
}

function formatBytes(bytes) {
  if (bytes < 1024) return bytes + ' B';
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
  return (bytes / (1024 * 1024)).toFixed(2) + ' MB';
}

module.exports = { convert };
