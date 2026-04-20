#!/usr/bin/env node
/**
 * imgzip CLI 入口
 * 图片压缩工具，支持 compress/batch/compare/resize/convert/info
 */
const { compress } = require('../src/compress');
const { batch } = require('../src/batch');
const { compare } = require('../src/compare');
const { resize } = require('../src/resize');
const { convert } = require('../src/convert');
const { info } = require('../src/info');
const chalk = require('chalk');

const CMD = process.argv[2];
const args = process.argv.slice(3);

function help() {
  console.log(`
${chalk.bold('⚡ imgzip')} - 高效图片压缩 CLI

${chalk.cyan('用法:')}
  imgzip <命令> [参数]

${chalk.cyan('命令:')}
  ${chalk.green('compress')} <file>        压缩单张图片
  ${chalk.green('batch')} <folder>        批量压缩目录中所有图片
  ${chalk.green('compare')} <a> <b>       对比两张图片大小
  ${chalk.green('resize')} <file>          调整图片尺寸
  ${chalk.green('convert')} <file>         转换图片格式
  ${chalk.green('info')} <file>            查看图片信息

${chalk.cyan('compress 选项:')}
  --quality 80              输出质量 1-100 (默认 80)
  --output ./out.png        指定输出路径

${chalk.cyan('batch 选项:')}
  --quality 80              输出质量
  --recursive              递归扫描子目录
  --ext png,jpg,webp        指定文件后缀

${chalk.cyan('resize 选项:')}
  --width 800              目标宽度 (px)
  --height 600             目标高度 (px)
  --output ./out.png        输出路径

${chalk.cyan('convert 选项:')}
  --to webp                目标格式: png|jpg|webp|gif
  --quality 80             输出质量
  --output ./out.png       输出路径

${chalk.cyan('示例:')}
  imgzip compress photo.jpg --quality 75
  imgzip batch ./screenshots --recursive
  imgzip resize photo.png --width 800
  imgzip convert photo.png --to webp
  imgzip info photo.jpg
`);
}

async function main() {
  if (!CMD || CMD === 'help' || CMD === '--help' || CMD === '-h') {
    help();
    return;
  }

  switch (CMD) {
    case 'compress': {
      const file = args[0];
      if (!file) { console.error(chalk.red('❌ 缺少文件参数')); process.exit(1); }
      const quality = getFlag(args, '--quality', 80);
      const output = getFlagStr(args, '--output');
      await compress(file, { quality, output });
      break;
    }
    case 'batch': {
      const folder = args[0];
      if (!folder) { console.error(chalk.red('❌ 缺少目录参数')); process.exit(1); }
      const quality = getFlag(args, '--quality', 80);
      const recursive = hasFlag(args, '--recursive');
      const ext = getFlagStr(args, '--ext', 'png,jpg,jpeg,webp,gif');
      await batch(folder, { quality, recursive, ext });
      break;
    }
    case 'compare': {
      const [a, b] = args;
      if (!a || !b) { console.error(chalk.red('❌ 缺少两个文件参数')); process.exit(1); }
      await compare(a, b);
      break;
    }
    case 'resize': {
      const file = args[0];
      if (!file) { console.error(chalk.red('❌ 缺少文件参数')); process.exit(1); }
      const width = getFlag(args, '--width');
      const height = getFlag(args, '--height');
      const output = getFlagStr(args, '--output');
      await resize(file, { width, height, output });
      break;
    }
    case 'convert': {
      const file = args[0];
      if (!file) { console.error(chalk.red('❌ 缺少文件参数')); process.exit(1); }
      const to = getFlagStr(args, '--to', 'png');
      const quality = getFlag(args, '--quality', 80);
      const output = getFlagStr(args, '--output');
      await convert(file, { to, quality, output });
      break;
    }
    case 'info': {
      const file = args[0];
      if (!file) { console.error(chalk.red('❌ 缺少文件参数')); process.exit(1); }
      await info(file);
      break;
    }
    default:
      console.error(chalk.red(`❌ 未知命令: ${CMD}`));
      help();
      process.exit(1);
  }
}

function getFlag(args, name, defaultVal) {
  const idx = args.indexOf(name);
  if (idx === -1 || idx + 1 >= args.length) return defaultVal;
  const val = parseInt(args[idx + 1], 10);
  return isNaN(val) ? defaultVal : val;
}

function getFlagStr(args, name, defaultVal = '') {
  const idx = args.indexOf(name);
  if (idx === -1 || idx + 1 >= args.length) return defaultVal;
  return args[idx + 1];
}

function hasFlag(args, name) {
  return args.includes(name);
}

main().catch(err => {
  console.error(chalk.red(`\n❌ 错误: ${err.message}`));
  process.exit(1);
});
