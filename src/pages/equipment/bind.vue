<template>
  <view class="bind-container">
    <!-- 页面标题 -->
    <view class="page-header">
      <text class="page-title">绑定新设备</text>
    </view>
    
    <!-- 设备绑定表单 -->
    <view class="bind-form">
      <view class="form-row">
        <text class="label">设备ID</text>
        <input 
          class="input" 
          v-model="deviceId" 
          type="number" 
          placeholder="请输入设备ID"
        />
      </view>
      
      <view class="form-row">
        <text class="label">设备类型</text>
        <view class="radio-group">
          <label class="radio-item" v-for="type in deviceTypes" :key="type.value">
            <radio 
              :value="type.value" 
              :checked="deviceType === type.value" 
              @change="deviceType = type.value"
            />
            <text class="radio-label">{{ type.label }}</text>
          </label>
        </view>
      </view>
      
      <button 
        class="bind-btn" 
        @click="bindDevice" 
        :disabled="loading"
      >
        {{ loading ? '绑定中...' : '绑定设备' }}
      </button>
    </view>
    
    <!-- 设备类型说明 -->
    <view class="device-info">
      <view class="info-header">
        <text class="info-title">设备类型说明</text>
      </view>
      <view class="info-list">
        <view class="info-item" v-for="type in deviceTypes" :key="type.value">
          <text class="info-type">{{ type.value }}: {{ type.label }}</text>
          <text class="info-desc">{{ type.desc }}</text>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref } from 'vue'
import { api } from '../../utils/api.js'

// 响应式数据
const deviceId = ref('')
const deviceType = ref(1) // 默认选择手环
const loading = ref(false)

// 设备类型列表
const deviceTypes = [
  { value: 1, label: '手环', desc: '用于监测老人的健康数据和位置信息' },
  { value: 2, label: '摄像头', desc: '用于远程查看老人的生活状态' },
  { value: 3, label: 'IoT平台产品', desc: '其他智能设备，如智能音箱、智能灯具等' }
]

/**
 * 绑定设备
 */
const bindDevice = async () => {
  // 验证输入
  if (!deviceId.value) {
    uni.showToast({ title: '请输入设备ID', icon: 'none' })
    return
  }
  
  try {
    loading.value = true
    
    // 调用绑定设备接口
    const res = await api.bindDevice(parseInt(deviceId.value), deviceType.value)
    
    if (res.code === 0 || res.code === 200) {
      uni.showToast({ title: '设备绑定成功' })
      
      // 如果绑定的是手环设备，调用fitbit callback接口
      if (deviceType.value === 1) {
        try {
          // 只传设备id
          await api.fitbitCallback(parseInt(deviceId.value))
          console.log('Fitbit callback called')
        } catch (callbackError) {
          console.error('Fitbit callback error:', callbackError)
          // 不影响主流程
        }
      }
      
      // 重置表单
      deviceId.value = ''
      deviceType.value = 1
      // 延迟返回上一页
      setTimeout(() => {
        uni.navigateBack()
      }, 1000)
    } else {
      uni.showToast({ title: res.message || '绑定失败', icon: 'none' })
    }
  } catch (error) {
    console.error('绑定设备失败:', error)
    uni.showToast({ title: '绑定失败', icon: 'none' })
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
.bind-container {
  min-height: 100vh;
  background-color: #f5f5f5;
  padding: 20rpx;
}

.page-header {
  margin-bottom: 30rpx;
  text-align: center;
}

.page-title {
  font-size: 36rpx;
  font-weight: 600;
  color: #333;
}

.bind-form {
  background-color: #fff;
  border-radius: 16rpx;
  padding: 30rpx;
  margin-bottom: 24rpx;
  box-shadow: 0 2rpx 10rpx rgba(0, 0, 0, 0.05);
}

.form-row {
  margin-bottom: 30rpx;
}

.label {
  display: block;
  font-size: 30rpx;
  font-weight: 500;
  color: #333;
  margin-bottom: 12rpx;
}

.input {
  width: 100%;
  height: 90rpx;
  border: 1rpx solid #e0e0e0;
  border-radius: 10rpx;
  padding: 0 20rpx;
  font-size: 30rpx;
}

.radio-group {
  display: flex;
  flex-wrap: wrap;
  gap: 20rpx;
}

.radio-item {
  display: flex;
  align-items: center;
  padding: 16rpx 24rpx;
  background-color: #f8f8f8;
  border-radius: 10rpx;
  border: 1rpx solid #e0e0e0;
}

.radio-label {
  margin-left: 8rpx;
  font-size: 28rpx;
  color: #333;
}

.bind-btn {
  width: 100%;
  height: 90rpx;
  line-height: 90rpx;
  font-size: 32rpx;
  background-color: #1890ff;
  color: #fff;
  border-radius: 10rpx;
  margin-top: 20rpx;
}

.device-info {
  background-color: #fff;
  border-radius: 16rpx;
  padding: 30rpx;
  box-shadow: 0 2rpx 10rpx rgba(0, 0, 0, 0.05);
}

.info-header {
  margin-bottom: 20rpx;
}

.info-title {
  font-size: 30rpx;
  font-weight: 600;
  color: #333;
}

.info-list {
  display: flex;
  flex-direction: column;
  gap: 16rpx;
}

.info-item {
  padding: 16rpx;
  background-color: #f8f8f8;
  border-radius: 10rpx;
}

.info-type {
  display: block;
  font-size: 28rpx;
  font-weight: 500;
  color: #333;
  margin-bottom: 8rpx;
}

.info-desc {
  font-size: 26rpx;
  color: #666;
  line-height: 1.4;
}
</style>