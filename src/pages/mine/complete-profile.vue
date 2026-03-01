<template>
  <view class="complete-profile-container">
    <!-- 页面标题 -->
    <view class="page-header">
      <text class="page-title">完善个人信息</text>
    </view>
    
    <!-- 个人信息表单 -->
    <view class="profile-form">
      <!-- 头像选择 -->
      <view class="form-row">
        <text class="label">头像</text>
        <button class="avatar-btn" open-type="chooseAvatar" @chooseavatar="onChooseAvatar">
          <image class="avatar" :src="userInfo.avatarUrl || '/static/touxiang.png'" mode="widthFix"></image>
          <text class="avatar-tip">点击选择头像</text>
        </button>
      </view>
      
      <!-- 昵称输入 -->
      <view class="form-row">
        <text class="label">昵称</text>
        <input 
          class="input" 
          type="nickname" 
          v-model="userInfo.nickName" 
          placeholder="点击获取微信昵称"
          @click="getWechatNickname"
        />
      </view>
      
      <!-- 邮箱输入 -->
      <view class="form-row">
        <text class="label">邮箱</text>
        <input 
          class="input" 
          v-model="userInfo.email" 
          placeholder="请输入邮箱"
          type="email"
          @input="validateEmail"
        />
        <text v-if="emailError" class="error-message">{{ emailError }}</text>
      </view>
      
      <!-- 确认按钮 -->
      <button 
        class="confirm-btn" 
        @click="submitProfile" 
        :disabled="!isFormValid"
      >
        确认完善信息
      </button>
    </view>
  </view>
</template>

<script setup>
import { ref, reactive, computed } from 'vue'
import { onLoad } from '@dcloudio/uni-app'

// 响应式数据
const userInfo = reactive({
  nickName: '',
  avatarUrl: '',
  email: ''
})
const emailError = ref('')
const loading = ref(false)

// 表单验证
const isFormValid = computed(() => {
  return userInfo.nickName && userInfo.avatarUrl && userInfo.email && !emailError.value
})

/**
 * 处理头像选择
 */
const onChooseAvatar = (e) => {
  const { avatarUrl } = e.detail
  userInfo.avatarUrl = avatarUrl
}

/**
 * 获取微信昵称
 */
const getWechatNickname = async () => {
  try {
    const profileRes = await uni.getUserProfile({
      desc: '用于获取您的微信昵称',
      lang: 'zh_CN'
    })
    
    if (profileRes && profileRes.userInfo) {
      userInfo.nickName = profileRes.userInfo.nickName || ''
    }
  } catch (error) {
    console.error('获取微信昵称失败:', error)
  }
}

/**
 * 验证邮箱
 */
const validateEmail = (e) => {
  const email = e.detail.value
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  
  if (!email) {
    emailError.value = '邮箱不能为空'
  } else if (!emailRegex.test(email)) {
    emailError.value = '请输入有效的邮箱地址'
  } else {
    emailError.value = ''
  }
}

/**
 * 提交个人信息
 */
const submitProfile = () => {
  if (!isFormValid.value) {
    uni.showToast({ title: '请完善所有必填信息', icon: 'none' })
    return
  }
  
  // 保存用户信息到本地存储
  uni.setStorageSync('userInfo', {
    nickName: userInfo.nickName,
    avatarUrl: userInfo.avatarUrl
  })
  uni.setStorageSync('email', userInfo.email)
  
  // 返回mine页面
  uni.showToast({ 
    title: '信息完善成功', 
    icon: 'success',
    success: () => {
      setTimeout(() => {
        uni.navigateBack()
      }, 1000)
    }
  })
}

/**
 * 页面加载
 */
onLoad(() => {
  // 跳转到完善信息页面时，显示为空
  userInfo.nickName = ''
  userInfo.avatarUrl = ''
  userInfo.email = ''
})
</script>

<style scoped>
.complete-profile-container {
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

.profile-form {
  background-color: #fff;
  border-radius: 16rpx;
  padding: 30rpx;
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

.avatar-btn {
  position: relative;
  padding: 0;
  margin: 0;
  background: transparent;
  border: none;
  line-height: normal;
  display: flex;
  flex-direction: column;
  align-items: center;
}

.avatar-btn::after {
  border: none; /* 去除 button 默认边框 */
}

.avatar {
  width: 160rpx;
  height: 160rpx;
  border-radius: 50%;
  border: 4rpx solid #07c160;
  box-shadow: 0 2rpx 10rpx rgba(0, 0, 0, 0.1);
  margin-bottom: 10rpx;
}

.avatar-tip {
  font-size: 24rpx;
  color: #07c160;
}

.input {
  width: 100%;
  height: 90rpx;
  border: 1rpx solid #e0e0e0;
  border-radius: 10rpx;
  padding: 0 20rpx;
  font-size: 30rpx;
}

.error-message {
  font-size: 24rpx;
  color: #ff4d4f;
  margin-top: 8rpx;
}

.confirm-btn {
  width: 100%;
  height: 90rpx;
  line-height: 90rpx;
  font-size: 32rpx;
  background-color: #07c160;
  color: #fff;
  border-radius: 45rpx;
  margin-top: 20rpx;
}

.confirm-btn:disabled {
  background-color: #ccc;
}
</style>