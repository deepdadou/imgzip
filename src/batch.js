/**
 * 批量压缩模块
 */
const fs = require('fs');
const path = require('path');
const chalk = require('chalk');
const { compress } = require('./compress');

function getAllImages(dir, exts, recursive) {
  const files = [];
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  for (const entry of entries) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory() && recursive) {
      files.push(...getAllImages(full, exts, true));
    } else if (entry.isFile()) {
      const ext = path.extname(entry.name).toLowerCase().replace('.', '');
      if (exts.includes(ext)) files.push(full);
    }
  }
  return files;
}

async function batch(folder, opts = {}) {
  const { quality = 80, recursive = false, ext: extStr = 'png,jpg,jpeg,webp,gif' } = opts;
  const exts = extStr.split(',').map(e => e.trim().toLowerCase());

  if (!fs.existsSync(folder) || !fs.statSync(folder).isDirectory()) {
    throw new Error(`目录不存在: ${folder}`);
  }

  const files = getAllImages(folder, exts, recursive);
  if (files.length === 0) {
    console.log(chalk.yellow('⚠️  未找到图片文件'));
    return;
  }

  console.log(chalk.bold(`\n📁 找到 ${files.length} 张图片，开始批量压缩...\n`));
  let passed = 0, failed = 0;
  for (const f of files) {
    const rel = path.relative(folder, f);
    process.stdout.write(chalk.gray(`  ${rel} ... `));
    try {
      await compress(f, { quality });
      passed++;
    } catch (e) {
      console.log(chalk.red(`❌ ${e.message}`));
      failed++;
    }
  }
  console.log(chalk.bold(`\n✅ 完成: ${passed} 成功, ${failed} 失败`));
}

module.exports = { batch };
