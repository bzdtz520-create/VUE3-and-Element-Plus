const os = require('os')

/**
 * 获取当前机器的局域网IP地址
 * @returns {string} 局域网IP地址
 */
function getLocalIP() {
  const networkInterfaces = os.networkInterfaces()
  let localIP = 'localhost'
  
  // 优先选择无线网络(WLAN)或以太网，避免选择虚拟机网络
  const preferredInterfaces = ['WLAN', '以太网', 'Ethernet', 'Wi-Fi']
  
  // 首先尝试找到首选网络接口
  for (const preferredName of preferredInterfaces) {
    for (const interfaceName in networkInterfaces) {
      if (interfaceName.includes(preferredName)) {
        const interfaces = networkInterfaces[interfaceName]
        for (const iface of interfaces) {
          if (iface.family === 'IPv4' && !iface.internal) {
            localIP = iface.address
            break
          }
        }
        if (localIP !== 'localhost') break
      }
    }
    if (localIP !== 'localhost') break
  }
  
  // 如果没找到首选接口，则排除虚拟机网络
  if (localIP === 'localhost') {
    for (const interfaceName in networkInterfaces) {
      // 排除虚拟机网络接口
      if (interfaceName.includes('VMware') || interfaceName.includes('VirtualBox') || interfaceName.includes('Hyper-V')) {
        continue
      }
      const interfaces = networkInterfaces[interfaceName]
      for (const iface of interfaces) {
        if (iface.family === 'IPv4' && !iface.internal) {
          localIP = iface.address
          break
        }
      }
      if (localIP !== 'localhost') break
    }
  }
  
  return localIP
}

/**
 * 获取前端访问URL
 * @param {string} port 前端端口，默认8080
 * @returns {string} 前端访问URL
 */
function getFrontendURL(port = 8080) {
  const localIP = getLocalIP()
  return `http://${localIP}:${port}`
}

/**
 * 打印网络信息，便于开发者了解访问地址
 */
function printNetworkInfo() {
  const frontendURL = getFrontendURL()
  console.log(`手机访问地址: ${frontendURL}`)
}

module.exports = {
  getLocalIP,
  getFrontendURL,
  printNetworkInfo
}
