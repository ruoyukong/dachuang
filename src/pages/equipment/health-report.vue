<template>
  <view class="health-report-container">
    <!-- 页面标题 -->
    <view class="page-header">
      <text class="page-title">健康报告</text>
    </view>
    
    <!-- 加载状态 -->
    <view v-if="loading" class="loading-state">
      <text>加载中...</text>
    </view>
    
    <!-- 健康报告内容 -->
    <view v-else-if="healthData" class="health-content">
      <!-- 设备信息 -->
      <view class="device-info-card">
        <text class="card-title">设备信息</text>
        <view class="info-item">
          <text class="info-label">设备ID:</text>
          <text class="info-value">{{ deviceId }}</text>
        </view>
        <view class="info-item">
          <text class="info-label">设备类型:</text>
          <text class="info-value">手环</text>
        </view>
        <view class="info-item">
          <text class="info-label">使用状态:</text>
          <text class="info-value">{{ healthData.is_used ? '使用中' : '未使用' }}</text>
        </view>
      </view>
      
      <!-- 健康报告文本 -->
      <view class="health-report-card">
        <text class="card-title">健康分析</text>
        <view class="report-content">
          <text class="report-text">{{ typeof healthData === 'string' ? healthData : (healthData.page || '暂无健康报告') }}</text>
        </view>
      </view>
    </view>
    
    <!-- 加载失败 -->
    <view v-else class="error-state">
      <text>获取健康数据失败</text>
      <button class="retry-btn" @click="fetchHealthData">重试</button>
    </view>
  </view>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { api } from '../../utils/api.js'

// 响应式数据
const deviceId = ref('')
const healthData = ref(null)
const loading = ref(true)

/**
 * 获取健康数据
 */
const fetchHealthData = async () => {
  try {
    loading.value = true
    const res = await api.getDevicePage(deviceId.value)
    if (res.code === 0 || res.code === 200) {
      healthData.value = res.data
    } else {
      uni.showToast({ title: res.message || '获取健康数据失败', icon: 'none' })
    }
  } catch (error) {
    console.error('获取健康数据失败:', error)
    uni.showToast({ title: '获取健康数据失败', icon: 'none' })
  } finally {
    loading.value = false
  }
}

/**
 * 页面加载时获取参数和数据
 */
onMounted(() => {
  // 获取页面参数
  const pages = getCurrentPages()
  const currentPage = pages[pages.length - 1]
  deviceId.value = currentPage.options.id || ''
  
  // 获取健康数据
  if (deviceId.value) {
    fetchHealthData()
  }
})
</script>

<style scoped>
.health-report-container {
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

.loading-state,
.error-state {
  padding: 100rpx 20rpx;
  text-align: center;
  color: #666;
  font-size: 28rpx;
}

.retry-btn {
  margin-top: 30rpx;
  padding: 12rpx 30rpx;
  background-color: #1890ff;
  color: #fff;
  border-radius: 8rpx;
  font-size: 26rpx;
}

.health-content {
  display: flex;
  flex-direction: column;
  gap: 24rpx;
}

.device-info-card,
.health-report-card {
  background-color: #fff;
  border-radius: 16rpx;
  padding: 30rpx;
  box-shadow: 0 2rpx 10rpx rgba(0, 0, 0, 0.05);
}

.card-title {
  font-size: 36rpx;
  font-weight: 600;
  color: #333;
  margin-bottom: 24rpx;
}

.info-item {
  display: flex;
  margin-bottom: 16rpx;
}

.info-label {
  font-size: 30rpx;
  color: #666;
  width: 120rpx;
}

.info-value {
  font-size: 30rpx;
  color: #333;
  flex: 1;
  font-weight: 500;
}

.report-content {
  background-color: #f8f8f8;
  border-radius: 16rpx;
  padding: 30rpx;
  line-height: 1.6;
}

.report-text {
  font-size: 32rpx;
  color: #333;
  line-height: 1.8;
}

/* 添加一些美观的样式 */
.health-report-card {
  position: relative;
  overflow: hidden;
}

.health-report-card::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  width: 8rpx;
  height: 100%;
  background-color: #1890ff;
  border-radius: 16rpx 0 0 16rpx;
}
</style>