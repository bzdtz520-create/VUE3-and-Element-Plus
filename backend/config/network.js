const { getLocalIP, getFrontendURL } = require('../utils/network')

/**
 * 网络配置管理
 */
class NetworkConfig {
  constructor() {
    this.frontendURL = null
    this.backendURL = null
    this.initialized = false
  }

  /**
   * 初始化网络配置
   */
  init() {
    if (this.initialized) return

    // 1. 优先使用环境变量
    this.frontendURL = process.env.FRONTEND_URL
    this.backendURL = process.env.BACKEND_URL

    // 2. 如果没有设置环境变量，自动检测
    if (!this.frontendURL) {
      this.frontendURL = getFrontendURL()
    }

    if (!this.backendURL) {
      const localIP = getLocalIP()
      this.backendURL = `http://${localIP}:${process.env.PORT || 3000}`
    }

    this.initialized = true
  }

  /**
   * 获取前端URL
   */
  getFrontendURL() {
    this.init()
    return this.frontendURL
  }

  /**
   * 获取后端URL
   */
  getBackendURL() {
    this.init()
    return this.backendURL
  }

  /**
   * 获取网络配置信息
   */
  getNetworkInfo() {
    this.init()
    return {
      frontendURL: this.frontendURL,
      backendURL: this.backendURL,
      localIP: getLocalIP()
    }
  }

  /**
   * 打印网络配置信息
   */
  printInfo() {
    const info = this.getNetworkInfo()
    console.log(`前端地址: ${info.frontendURL}`)
  }
}

// 创建单例实例
const networkConfig = new NetworkConfig()

module.exports = networkConfig
