/**
 * 图片对比模块：对比压缩前后文件大小
 */
const fs = require('fs');
const path = require('path');
const chalk = require('chalk');

function formatBytes(bytes) {
  if (bytes < 0) return '—';
  if (bytes < 1024) return bytes + ' B';
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
  return (bytes / (1024 * 1024)).toFixed(2) + ' MB';
}

async function compare(fileA, fileB) {
  for (const f of [fileA, fileB]) {
    if (!fs.existsSync(f)) throw new Error(`文件不存在: ${f}`);
  }

  const sizeA = fs.statSync(fileA).size;
  const sizeB = fs.statSync(fileB).size;
  const diff = sizeA - sizeB;
  const pct = ((diff / sizeA) * 100).toFixed(1);
  const smaller = diff > 0 ? 'B 更小' : 'A 更小';
  const better = diff > 0 ? fileB : fileA;

  console.log(`\n${chalk.bold('🔍 图片对比')}`);
  console.log(`  文件 A: ${chalk.cyan(fileA)}  → ${chalk.yellow(formatBytes(sizeA))}`);
  console.log(`  文件 B: ${chalk.cyan(fileB)}  → ${chalk.yellow(formatBytes(sizeB))}`);
  console.log(`  差异:   ${diff >= 0 ? '+' : ''}${formatBytes(Math.abs(diff))} (${Math.abs(pct)}%)`);
  console.log(`  ${chalk.green('✓')} ${better} 体积更小`);
  console.log('');
}

module.exports = { compare };
