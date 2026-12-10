const { defineConfig } = require("@vue/cli-service");
module.exports = defineConfig({
  transpileDependencies: true,
  css: { sourceMap: true },
  devServer: {
    port: 8080,
  }
  // plugins: [vue()],
  // resolve: {
  //   alias: {
  //     '@': fileURLToPath(new URL('./src', import.meta.url))
  //   }
  // },
  // css: {
  //   devSourcemap: true,
  // },
});
