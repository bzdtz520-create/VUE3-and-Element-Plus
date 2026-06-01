const { defineConfig } = require('@vue/cli-service')

module.exports = defineConfig({
  transpileDependencies: true,
  devServer: {
    port: 8080,
    host: '0.0.0.0',
    // 强制使用IP地址而不是localhost
    allowedHosts: 'all',
    proxy: {
      '/api': {
        // 将 /api 代理到后端服务（同一局域网手机访问时也能正常转发）
        target: 'http://localhost:3000',
        changeOrigin: true,
        ws: true
      }
    }
  },
  configureWebpack: {
    resolve: {
      alias: {
        '@': require('path').resolve(__dirname, 'src')
      }
    }
  }
}) 