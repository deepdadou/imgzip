/**
 * 图片尺寸调整模块
 */
const sharp = require('sharp');
const fs = require('fs');
const path = require('path');
const chalk = require('chalk');

async function resize(file, opts = {}) {
  const { width, height, output: outPath } = opts;

  if (!fs.existsSync(file)) throw new Error(`文件不存在: ${file}`);
  if (!width && !height) throw new Error('请指定 --width 或 --height');

  const ext = path.extname(file).toLowerCase();
  const outFile = outPath || file.replace(/(\.[^.]+)$/, `_${width || 'auto'}x${height || 'auto'}$1`);
  const origMeta = await sharp(file).metadata();

  let pipeline = sharp(file);
  if (width && height) {
    pipeline = pipeline.resize(width, height, { fit: 'fill' });
  } else if (width) {
    pipeline = pipeline.resize(width, null, { withoutEnlargement: true });
  } else {
    pipeline = pipeline.resize(null, height, { withoutEnlargement: true });
  }

  const outExt = path.extname(outFile).toLowerCase().replace('.', '');
  if (outExt === 'jpg' || outExt === 'jpeg') pipeline = pipeline.jpeg({ quality: 90 });
  else if (outExt === 'png') pipeline = pipeline.png();
  else if (outExt === 'webp') pipeline = pipeline.webp({ quality: 90 });
  else if (outExt === 'gif') pipeline = pipeline.gif();

  await pipeline.toFile(outFile);

  const newMeta = await sharp(outFile).metadata();
  console.log(chalk.green(`✅ 调整完成: ${path.basename(outFile)}`));
  console.log(chalk.cyan(`   📐 ${origMeta.width}×${origMeta.height} → ${newMeta.width}×${newMeta.height}`));
}

module.exports = { resize };
