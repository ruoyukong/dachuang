<template>
  <view class="device-container">
    <!-- 页面标题 -->
    <view class="page-header">
      <text class="page-title">设备管理</text>
    </view>
    
    <view>
      <!-- 绑定设备按钮 -->
      <view class="bind-section">
        <button class="bind-device-btn" @click="navigateToBind">
          <text class="bind-icon">+</text> 绑定新设备
        </button>
      </view>
      
      <!-- 已绑定设备列表 -->
      <!-- 手环设备 -->
      <view class="device-section">
        <view class="section-header">
          <text class="section-title">手环设备</text>
        </view>
        <view v-if="braceletDevices.length > 0" class="device-items">
          <view v-for="device in braceletDevices" :key="device.id" class="device-item">
            <view class="device-info" @click="navigateToHealthReport(device.id)">
              <text class="device-name">手环</text>
              <text class="device-id">设备ID: {{ device.id }}</text>
              <text class="device-status">{{ device.is_used ? '使用中' : '未使用' }}</text>
            </view>
            <view class="device-actions">
              <button class="action-btn" @click="navigateToHealthReport(device.id)">详情</button>
            </view>
          </view>
        </view>
        <view v-else class="empty-state">
          <text>暂无绑定的手环设备</text>
        </view>
      </view>
      
      <!-- 摄像头设备 -->
      <view class="device-section">
        <view class="section-header">
          <text class="section-title">摄像头设备</text>
        </view>
        <view v-if="cameraDevices.length > 0" class="device-items">
          <view v-for="device in cameraDevices" :key="device.id" class="device-item">
            <view class="device-info">
              <text class="device-name">摄像头</text>
              <text class="device-id">设备ID: {{ device.id }}</text>
              <text class="device-status">{{ device.is_used ? '使用中' : '未使用' }}</text>
            </view>
            <view class="device-actions">
              <button class="action-btn">详情</button>
            </view>
          </view>
        </view>
        <view v-else class="empty-state">
          <text>暂无绑定的摄像头设备</text>
        </view>
      </view>
      
      <!-- IoT平台产品 -->
      <view class="device-section">
        <view class="section-header">
          <text class="section-title">IoT平台产品</text>
        </view>
        <view v-if="iotDevices.length > 0" class="device-items">
          <view v-for="device in iotDevices" :key="device.id" class="device-item">
            <view class="device-info">
              <text class="device-name">IoT平台产品</text>
              <text class="device-id">设备ID: {{ device.id }}</text>
              <text class="device-status">{{ device.is_used ? '使用中' : '未使用' }}</text>
            </view>
            <view class="device-actions">
              <button class="action-btn">详情</button>
            </view>
          </view>
        </view>
        <view v-else class="empty-state">
          <text>暂无绑定的IoT平台产品</text>
        </view>
      </view>
      
      <!-- 刷新按钮 -->
      <view class="refresh-section">
        <button class="refresh-btn" @click="fetchDeviceList">
          <text class="refresh-icon">↻</text> 刷新设备列表
        </button>
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { onShow } from '@dcloudio/uni-app'
import { api } from '../../utils/api.js'

// 响应式数据
const deviceList = ref([])

// 按设备类型分类
const braceletDevices = computed(() => deviceList.value.filter(device => device.type === 1))
const cameraDevices = computed(() => deviceList.value.filter(device => device.type === 2))
const iotDevices = computed(() => deviceList.value.filter(device => device.type === 3))

/**
 * 导航到绑定设备页面
 */
const navigateToBind = () => {
  uni.navigateTo({ url: '/pages/equipment/bind' })
}

/**
 * 导航到健康报告页面
 */
const navigateToHealthReport = (id) => {
  uni.navigateTo({ url: `/pages/equipment/health-report?id=${id}` })
}

/**
 * 获取设备列表
 */
const fetchDeviceList = async () => {
  try {
    const res = await api.getDeviceList()
    if (res.code === 0 || res.code === 200) {
      deviceList.value = res.data.list || []
    } else if (res.code === 401) {
      uni.showToast({ title: '请登录', icon: 'none' })
    } else {
      uni.showToast({ title: res.message || '获取设备列表失败', icon: 'none' })
    }
  } catch (error) {
    console.error('获取设备列表失败:', error)
    // 处理401错误
    if (error.statusCode === 401 || (error.code === 401)) {
      uni.showToast({ title: '请登录', icon: 'none' })
    } else {
      uni.showToast({ title: '获取设备列表失败', icon: 'none' })
    }
  }
}

/**
 * 页面加载时获取设备列表
 */
onMounted(() => {
  fetchDeviceList()
})

/**
 * 页面显示时重新获取设备列表
 */
onShow(() => {
  fetchDeviceList()
})
</script>

<style scoped>
.device-container {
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

.bind-section {
  margin-bottom: 24rpx;
}

.bind-device-btn {
  width: 100%;
  height: 90rpx;
  line-height: 90rpx;
  font-size: 32rpx;
  background-color: #1890ff;
  color: #fff;
  border-radius: 10rpx;
  display: flex;
  align-items: center;
  justify-content: center;
}

.bind-icon {
  font-size: 36rpx;
  margin-right: 8rpx;
  font-weight: bold;
}

.device-section {
  background-color: #fff;
  border-radius: 16rpx;
  padding: 30rpx;
  margin-bottom: 24rpx;
  box-shadow: 0 2rpx 10rpx rgba(0, 0, 0, 0.05);
}

.section-header {
  margin-bottom: 24rpx;
}

.section-title {
  font-size: 32rpx;
  font-weight: 600;
  color: #333;
}

.device-items {
  display: flex;
  flex-direction: column;
  gap: 16rpx;
}

.device-item {
  padding: 20rpx;
  background-color: #f8f8f8;
  border-radius: 10rpx;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.device-info {
  flex: 1;
  margin-right: 20rpx;
  cursor: pointer;
}

.device-name {
  display: block;
  font-size: 36rpx;
  font-weight: 600;
  color: #333;
  margin-bottom: 12rpx;
}

.device-id, .device-status {
  display: block;
  font-size: 32rpx;
  color: #666;
  margin-bottom: 8rpx;
}

.device-actions {
  display: flex;
  gap: 12rpx;
}

.action-btn {
  padding: 8rpx 16rpx;
  font-size: 24rpx;
  background-color: #1890ff;
  color: #fff;
  border-radius: 8rpx;
}

.empty-state {
  padding: 60rpx 20rpx;
  text-align: center;
  color: #999;
  font-size: 28rpx;
}

.refresh-section {
  margin-top: 30rpx;
  margin-bottom: 30rpx;
  text-align: center;
}

.refresh-btn {
  padding: 12rpx 24rpx;
  font-size: 26rpx;
  background-color: #f0f0f0;
  color: #333;
  border-radius: 8rpx;
  display: inline-flex;
  align-items: center;
}

.refresh-icon {
  margin-right: 8rpx;
  font-size: 28rpx;
}
</style>