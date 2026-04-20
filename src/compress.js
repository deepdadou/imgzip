/**
 * 图片压缩模块
 * 优先使用系统工具 (jpegoptim/optipng/pngout/cwebp)
 * 回退到 sharp (Node.js)
 */
const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');
const sharp = require('sharp');
const { hasTool } = require('./tools');
const chalk = require('chalk');

function getExt(file) {
  return path.extname(file).toLowerCase().replace('.', '');
}

/**
 * 使用 sharp (JS 回退) 压缩图片
 */
async function compressSharp(input, output, { quality = 80, format }) {
  let pipeline = sharp(input);
  const ext = format || getExt(output);

  if (ext === 'jpg' || ext === 'jpeg') {
    pipeline = pipeline.jpeg({ quality: Math.min(quality, 95) });
  } else if (ext === 'png') {
    pipeline = pipeline.png({ compressionLevel: Math.floor((100 - quality) / 10) });
  } else if (ext === 'webp') {
    pipeline = pipeline.webp({ quality });
  } else if (ext === 'gif') {
    pipeline = pipeline.gif();
  }

  await pipeline.toFile(output);
}

/**
 * 压缩单张图片
 */
async function compress(file, opts = {}) {
  const { quality = 80, output: outPath } = opts;

  if (!fs.existsSync(file)) {
    throw new Error(`文件不存在: ${file}`);
  }

  const ext = getExt(file);
  const outFile = outPath || file.replace(/(\.[^.]+)$/, '_compressed$1');
  const beforeSize = fs.statSync(file).size;

  const extMap = { jpg: 'jpg', jpeg: 'jpg', png: 'png', webp: 'webp', gif: 'gif' };
  const fmt = extMap[ext];
  if (!fmt) {
    throw new Error(`不支持的格式: .${ext}`);
  }

  // 根据格式选择最优压缩方式
  if ((ext === 'jpg' || ext === 'jpeg') && hasTool('jpegoptim')) {
    try {
      execSync(`jpegoptim --max=${quality} -o -p "${file}" -d "${path.dirname(outFile)}"`, { stdio: 'pipe' });
      // jpegoptim 会直接修改原文件（加 -p），这里把结果移到 outFile
      const compressed = file + '.opt';
      if (fs.existsSync(compressed)) {
        fs.copyFileSync(compressed, outFile);
        fs.unlinkSync(compressed);
      }
      console.log(chalk.green(`✅ [jpegoptim] 压缩完成: ${path.basename(outFile)}`));
    } catch {
      await compressSharp(file, outFile, { quality, format: 'jpg' });
      console.log(chalk.green(`✅ [sharp] 压缩完成: ${path.basename(outFile)}`));
    }
  } else if (ext === 'png' && hasTool('optipng')) {
    try {
      execSync(`optipng -o${Math.floor(quality / 20)} "${file}" -out "${outFile}"`, { stdio: 'pipe' });
      console.log(chalk.green(`✅ [optipng] 压缩完成: ${path.basename(outFile)}`));
    } catch {
      await compressSharp(file, outFile, { quality, format: 'png' });
      console.log(chalk.green(`✅ [sharp] 压缩完成: ${path.basename(outFile)}`));
    }
  } else if (ext === 'webp' && hasTool('cwebp')) {
    try {
      execSync(`cwebp -q ${quality} "${file}" -o "${outFile}"`, { stdio: 'pipe' });
      console.log(chalk.green(`✅ [cwebp] 压缩完成: ${path.basename(outFile)}`));
    } catch {
      await compressSharp(file, outFile, { quality, format: 'webp' });
      console.log(chalk.green(`✅ [sharp] 压缩完成: ${path.basename(outFile)}`));
    }
  } else if (ext === 'gif' && hasTool('gifsicle')) {
    try {
      execSync(`gifsicle -O${Math.floor(quality / 25)} --batch "${file}" -o "${outFile}"`, { stdio: 'pipe' });
      console.log(chalk.green(`✅ [gifsicle] 压缩完成: ${path.basename(outFile)}`));
    } catch {
      await compressSharp(file, outFile, { quality, format: 'gif' });
      console.log(chalk.green(`✅ [sharp] 压缩完成: ${path.basename(outFile)}`));
    }
  } else {
    // JS 回退: sharp
    await compressSharp(file, outFile, { quality, format: fmt });
    console.log(chalk.green(`✅ [sharp] 压缩完成: ${path.basename(outFile)}`));
  }

  const afterSize = fs.statSync(outFile).size;
  const saved = beforeSize - afterSize;
  const pct = ((saved / beforeSize) * 100).toFixed(1);
  console.log(chalk.cyan(`   📦 ${formatBytes(beforeSize)} → ${formatBytes(afterSize)} 节省 ${pct}%`));
}

function formatBytes(bytes) {
  if (bytes < 1024) return bytes + ' B';
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
  return (bytes / (1024 * 1024)).toFixed(2) + ' MB';
}

module.exports = { compress };
