<template>
  <view class="personal-info-container">
    <!-- 页面标题 -->
    <view class="page-header">
      <text class="page-title">个人信息</text>
    </view>
    
    <!-- 个人信息展示 -->
    <view class="info-section">
      <!-- 头像展示 -->
      <view class="avatar-section">
        <image class="avatar" :src="userInfo.avatarUrl || '/static/touxiang.png'" mode="widthFix"></image>
        <text class="nickname">{{ userInfo.nickName || '未知用户' }}</text>
      </view>
      
      <!-- 详细信息 -->
      <view class="detail-section">
        <view class="info-item">
          <text class="info-label">用户ID</text>
          <view class="id-container">
            <text class="info-value">{{ userId || '-' }}</text>
            <text class="copy-icon" @click="copyUserId" v-if="userId">📋</text>
          </view>
        </view>
        <view class="info-item">
          <text class="info-label">邮箱</text>
          <text class="info-value">{{ email || '-' }}</text>
        </view>
        <view class="info-item">
          <text class="info-label">注册时间</text>
          <text class="info-value">{{ registrationTime || '-' }}</text>
        </view>
      </view>
    </view>
    
    <!-- 操作按钮 -->
    <view class="actions">
      <button class="action-btn" @click="goToCompleteProfile">编辑信息</button>
    </view>
  </view>
</template>

<script setup>
import { ref, reactive } from 'vue'
import { onLoad } from '@dcloudio/uni-app'

// 响应式数据
const userInfo = reactive({
  nickName: '',
  avatarUrl: ''
})
const userId = ref('')
const email = ref('')
const registrationTime = ref('')

/**
 * 页面加载时获取用户信息
 */
onLoad(() => {
  // 从本地存储获取用户信息
  const storedUserInfo = uni.getStorageSync('userInfo') || {}
  const storedUserId = uni.getStorageSync('userId') || ''
  const storedEmail = uni.getStorageSync('email') || ''
  
  // 赋值给响应式数据
  userInfo.nickName = storedUserInfo.nickName || '未知用户'
  userInfo.avatarUrl = storedUserInfo.avatarUrl || ''
  userId.value = storedUserId
  email.value = storedEmail
  
  // 模拟注册时间
  registrationTime.value = '2024-01-01 10:00:00'
})

/**
 * 跳转到完善信息页面
 */
const goToCompleteProfile = () => {
  uni.navigateTo({ url: '/pages/mine/complete-profile' })
}

/**
 * 复制用户ID
 */
const copyUserId = () => {
  if (userId.value) {
    
    uni.setClipboardData({
      data: userId.value.toString(),
      success: () => {
       
        uni.showToast({
          title: '复制成功',
          icon: 'success',
          duration: 2000
        })
      },
      fail: (err) => {
       
        uni.showToast({
          title: '复制失败',
          icon: 'none',
          duration: 2000
        })
      }
    })
  } else {
    console.log('userId为空')
    uni.showToast({
      title: 'ID为空',
      icon: 'none',
      duration: 2000
    })
  }
}
</script>

<style scoped>
.personal-info-container {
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

.info-section {
  background-color: #fff;
  border-radius: 16rpx;
  padding: 30rpx;
  box-shadow: 0 2rpx 10rpx rgba(0, 0, 0, 0.05);
  margin-bottom: 30rpx;
}

.avatar-section {
  display: flex;
  flex-direction: column;
  align-items: center;
  margin-bottom: 30rpx;
  padding-bottom: 30rpx;
  border-bottom: 1rpx solid #f0f0f0;
}

.avatar {
  width: 160rpx;
  height: 160rpx;
  border-radius: 50%;
  border: 4rpx solid #07c160;
  box-shadow: 0 2rpx 10rpx rgba(0, 0, 0, 0.1);
  margin-bottom: 20rpx;
}

.nickname {
  font-size: 36rpx;
  font-weight: 600;
  color: #333;
}

.detail-section {
  display: flex;
  flex-direction: column;
  gap: 20rpx;
}

.info-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 15rpx 0;
  border-bottom: 1rpx solid #f0f0f0;
}

.id-container {
  display: flex;
  align-items: center;
  gap: 10rpx;
}

.copy-icon {
  font-size: 28rpx;
  cursor: pointer;
}

.info-item:last-child {
  border-bottom: none;
}

.info-label {
  font-size: 28rpx;
  color: #666;
}

.info-value {
  font-size: 28rpx;
  color: #333;
  font-weight: 500;
}

.actions {
  display: flex;
  flex-direction: column;
  gap: 20rpx;
}

.action-btn {
  width: 100%;
  height: 90rpx;
  line-height: 90rpx;
  font-size: 32rpx;
  background-color: #07c160;
  color: #fff;
  border-radius: 45rpx;
  border: none;
}
</style>