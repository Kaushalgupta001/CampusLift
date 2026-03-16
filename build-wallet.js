/**
 * Bundle walletService for browser (IIFE, single file).
 */
var esbuild = require('esbuild');
var path = require('path');

esbuild
  .build({
    entryPoints: [path.join(__dirname, 'src', 'walletService.entry.js')],
    bundle: true,
    format: 'iife',
    outfile: path.join(__dirname, 'walletService.bundle.js'),
    minify: false,
    sourcemap: true,
    target: ['es2017'],
    define: { 'process.env.NODE_ENV': '"production"' }
  })
  .then(function () {
    console.log('Built walletService.bundle.js');
  })
  .catch(function (e) {
    console.error(e);
    process.exit(1);
  });
