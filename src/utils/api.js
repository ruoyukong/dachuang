/**
 * 接口管理文件
 * 集中管理所有API接口，统一处理baseURL和请求头
 */

// 基础URL
const BASE_URL = 'http://127.0.0.1:8888';

/**
 * 通用请求方法
 * @param {string} url - 接口路径
 * @param {object} options - 请求配置
 * @returns {Promise} - 返回请求结果
 */
const request = async (url, options = {}) => {
  // 获取token
  const token = uni.getStorageSync('token');
  
  // 构建请求头
  const headers = {
    'Content-Type': 'application/json',
    ...options.headers
  };
  
  // 如果有token，添加Authorization头
  if (token && (typeof token === 'string' ? token.length > 0 : !!token.accessToken)) {
    headers.Authorization = `Bearer ${typeof token === 'string' ? token : token.accessToken}`;
  }
  
  try {
    const response = await uni.request({
      url: `${BASE_URL}${url}`,
      method: options.method || 'GET',
      data: options.data,
      header: headers
    });
    
    return response.data;
  } catch (error) {
    console.error('请求失败:', error);
    throw error;
  }
};


export const api = {
  /**
   * 登录接口
   * @param {string} code - 微信登录code
   * @returns {Promise} - 返回登录结果
   */
  login: (code) => {
    return request('/v1/user/login', {
      method: 'POST',
      data: { code }
    });
  },
  
  /**
   * 绑定老人接口
   * @param {number} olderId - 老人ID
   * @returns {Promise} - 返回绑定结果
   */
  bindOlder: (olderId) => {
    return request('/v1/user/bind/older', {
      method: 'POST',
      data: { older_id: olderId }
    });
  },

  /**
   * 处理绑定请求接口
   * @param {number} bindId - 绑定ID
   * @param {boolean} isOk - 是否同意
   * @returns {Promise} - 返回处理结果
   */
  handleBindRequest: (bindId, isOk) => {
    return request('/v1/user/bind/child', {
      method: 'POST',
      data: { bind_id: bindId, is_ok: isOk }
    });
  },
  
  /**
   * 更改备注接口
   * @param {number} bindId - 绑定ID
   * @param {string} note - 新备注
   * @returns {Promise} - 返回更改结果
   */
  updateBindNote: (bindId, note) => {
    return request('/v1/user/bind/update/note', {
      method: 'POST',
      data: { bind_id: bindId, note }
    });
  },



  /**
   * 获取孩子绑定列表接口
   * @returns {Promise} - 返回孩子绑定列表
   */
  getChildBindList: () => {
    return request('/v1/user/bind/list/child');
  },
  
  /**
   * 获取老人绑定列表接口
   * @returns {Promise} - 返回老人绑定列表
   */
  getOlderBindList: () => {
    return request('/v1/user/bind/list/older');
  },
  

  
  /**
   * 绑定设备接口
   * @param {number} deviceId - 设备ID
   * @param {number} deviceType - 设备类型
   * @returns {Promise} - 返回绑定结果
   */
  bindDevice: (deviceId, deviceType) => {
    return request('/v1/device/bind', {
      method: 'POST',
      data: { id: deviceId, type: deviceType }
    });
  },
  
  /**
   * 获取设备列表接口
   * @returns {Promise} - 返回设备列表
   */
  getDeviceList: () => {
    return request('/v1/device/list');
  },
  
  /**
   * 获取设备健康报告接口
   * @param {string} deviceId - 设备ID
   * @returns {Promise} - 返回健康报告
   */
  getDevicePage: (deviceId) => {
    return request(`/v1/device/page?device_id=${deviceId}`);
  },
  
  /**
   * Fitbit回调接口
   * @param {number} deviceId - 设备ID
   * @returns {Promise} - 返回回调结果
   */
  fitbitCallback: (deviceId) => {
    return request(`/v1/public/fitbit/callback?id=${deviceId}`);
  }
};

export default api;