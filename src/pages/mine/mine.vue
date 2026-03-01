<template>
  <view class="page">
    <view v-if="!isLogged" class="login-container">
      <!-- 未登录：头像展示区 + 授权按钮 -->
      <view class="avatar-wrapper">
        <image 
          class="avatar" 
          :src="userInfo.avatarUrl || '/static/touxiang.png'" 
          mode="widthFix"
        ></image>
        <view class="nickname">{{ userInfo.nickName || '未授权' }}</view>
      </view>

      <button 
        class="login-btn" 
        open-type="getUserInfo" 
        @getuserinfo="handleWechatAuth"
      >
        微信一键授权登录
      </button>

      <uni-load-more 
        v-if="loading" 
        status="loading" 
        content-text="登录中..."
      ></uni-load-more>
    </view>

    <view v-else class="profile-container">
      <view class="profile-top" @click="goToProfilePage">
        <button class="avatar-btn" open-type="chooseAvatar" @chooseavatar="onChooseAvatar">
          <image class="avatar" :src="userInfo.avatarUrl || '/static/touxiang.png'" mode="widthFix"></image>
          <text class="avatar-tip">点击更换头像</text>
        </button>
        <view class="profile-info">
          <view class="nick-row">
            <text class="nick-text">{{ userInfo.nickName || '暂无信息' }}</text>
          </view>
          <view class="meta-row">
            <text class="meta">ID: {{ userId || '-' }}</text>
          </view>
          <text class="meta">邮箱: {{ email || '-' }}</text>
        </view>
      </view>

      <view class="actions">
        <button class="btn" @click="goToBind">绑定关系</button>
        <button class="btn" @click="goToRelations">关系列表</button>
        <button class="btn logout-btn" @click="handleLogout">退出登录</button>
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref, reactive } from 'vue'
import { useRouter } from 'vue-router'
import { onLoad, onShow } from '@dcloudio/uni-app'
import { api } from '../../utils/api.js'

const router = useRouter()

const userInfo = reactive({ nickName: '', avatarUrl: '' })
const loading = ref(false)
const isLogged = ref(false)
const userId = ref('')
const email = ref('')

/**
 * 微信一键授权登录逻辑
 */
const handleWechatAuth = async (e) => {
  try {
    loading.value = true

    if (!e.detail.userInfo) {
      uni.showToast({ title: '请允许授权后登录', icon: 'none' })
      loading.value = false
      return
    }

    userInfo.nickName = e.detail.userInfo.nickName
    userInfo.avatarUrl = e.detail.userInfo.avatarUrl
    uni.setStorageSync('userInfo', userInfo)

    const loginRes = await uni.login({ provider: 'weixin' })
    if (loginRes.errMsg !== 'login:ok') {
      throw new Error('获取登录凭证失败')
    }
    const code = loginRes.code

    console.log('微信登录真实 code：', code) 
   
    // 使用api.js中的登录接口
    const loginResult = await api.login(code)
   
    const { code: resCode, data, message = 'ok' } = loginResult
    if (resCode !== 200) {
      throw new Error(message || '登录失败，请重试')
    }

    // 存储 token 和用户 ID
    uni.setStorageSync('userId', data.id || '')
    uni.setStorageSync('token', data.token || {})
    if (data.email) uni.setStorageSync('email', data.email)

    // 更新页面状态
    userInfo.nickName = e.detail.userInfo.nickName
    userInfo.avatarUrl = e.detail.userInfo.avatarUrl
    userId.value = data.id || ''
    email.value = data.email || ''
    isLogged.value = true

    uni.showToast({ title: '登录成功' })
  } catch (error) {
    const errMsg = error.message || '登录异常，请稍后重试'
    uni.showToast({ title: errMsg, icon: 'none' })
    console.error('登录失败：', error)
  } finally {
    loading.value = false
  }
}

// 跳转到绑定页面
const goToBind = () => {
  uni.navigateTo({ url: '/pages/mine/bind' })
}

// 跳转到关系列表页面
const goToRelations = () => {
  uni.navigateTo({ url: '/pages/mine/relations' })
}

// 点击个人信息区，根据信息完善程度进入相应页面
const goToProfilePage = () => {
  // 检查是否需要完善信息
  const needComplete = !userInfo.avatarUrl || !userInfo.nickName || !email.value
  
  if (needComplete) {
    // 进入完善信息页面
    uni.navigateTo({ url: '/pages/mine/complete-profile' })
  } else {
    // 进入个人信息页面
    uni.navigateTo({ url: '/pages/mine/personal-info' })
  }
}

// 处理头像选择
const onChooseAvatar = (e) => {
  const { avatarUrl } = e.detail
  // 1. 立即更新页面显示
  userInfo.avatarUrl = avatarUrl
  
  // 2. 更新本地存储
  uni.setStorageSync('userInfo', {
    ...uni.getStorageSync('userInfo'),
    avatarUrl: avatarUrl
  })
  
  uni.showToast({ title: '头像已更新', icon: 'success' })
}

// 更新昵称
const updateNickName = () => {
  // 当用户修改昵称后，更新本地存储
  uni.setStorageSync('userInfo', {
    ...uni.getStorageSync('userInfo'),
    nickName: userInfo.nickName
  })
}

// 复制用户ID
const copyUserId = () => {
  if (userId.value) {
    uni.setClipboardData({
      data: userId.value.toString(),
      success: () => uni.showToast({ title: '已复制ID', icon: 'success' }),
      fail: () => uni.showToast({ title: '复制失败', icon: 'none' })
    })
  }
}

// 退出登录
const handleLogout = () => {
  uni.showModal({
    title: '退出登录',
    content: '确定要退出登录吗？',
    success: (res) => {
      if (res.confirm) {
        uni.removeStorageSync('userId')
        uni.removeStorageSync('token')
        uni.removeStorageSync('userInfo')
        uni.removeStorageSync('email')
        
        isLogged.value = false
        userId.value = ''
        email.value = ''
        userInfo.nickName = ''
        userInfo.avatarUrl = ''
        
        uni.showToast({ title: '已退出', icon: 'success' })
      }
    }
  })
}

// 加载用户信息
const loadUserInfo = () => {
  const token = uni.getStorageSync('token') || {}
  // 兼容 token 可能是字符串或对象的情况
  const hasToken = token && (typeof token === 'string' ? token.length > 0 : !!token.accessToken)

  if (hasToken) {
    const storedUserInfo = uni.getStorageSync('userInfo') || {}
    const storedUserId = uni.getStorageSync('userId') || ''
    const storedEmail = uni.getStorageSync('email') || ''

    isLogged.value = true
    // 直接赋值，不要初始化为空字符串覆盖掉 storage 里的值
    userInfo.nickName = storedUserInfo.nickName || '未知用户'
    userInfo.avatarUrl = storedUserInfo.avatarUrl || ''
    userId.value = storedUserId
    email.value = storedEmail
  } else {
    isLogged.value = false
  }
}

// 页面加载时调用
onLoad(() => {
  loadUserInfo()
})

// 页面显示时调用，确保完善信息后能更新显示
onShow(() => {
  loadUserInfo()
})
</script>

<style scoped>
.page {
  min-height: 100vh;
  background-color: #f5f5f5;
}

.login-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-height: 100vh;
  padding: 0 20rpx;
}

.avatar-wrapper {
  display: flex;
  flex-direction: column;
  align-items: center;
  margin-bottom: 80rpx;
}

.avatar {
  width: 200rpx;
  height: 200rpx;
  border-radius: 50%;
  border: 4rpx solid #fff;
  box-shadow: 0 2rpx 10rpx rgba(0, 0, 0, 0.1);
  margin-bottom: 20rpx;
}

.nickname {
  font-size: 32rpx;
  font-weight: 500;
  color: #333;
}

.login-btn {
  width: 100%;
  height: 90rpx;
  line-height: 90rpx;
  font-size: 32rpx;
  background-color: #07c160;
  color: #fff;
  border-radius: 45rpx;
}

/* 个人主页样式 */
.profile-container {
  padding: 30rpx 20rpx;
}

.profile-top {
  display: flex;
  align-items: center;
  background-color: #fff;
  padding: 30rpx;
  border-radius: 20rpx;
  margin-bottom: 30rpx;
  box-shadow: 0 2rpx 10rpx rgba(0, 0, 0, 0.05);
  cursor: pointer;
}

.profile-info {
  margin-left: 30rpx;
  flex: 1;
}

.nick-row {
  display: flex;
  align-items: center;
  margin-bottom: 10rpx;
}

.nick-input {
  font-size: 36rpx;
  font-weight: 600;
  color: #333;
  border: none;
  outline: none;
  background: transparent;
  padding: 0;
  margin-bottom: 10rpx;
  width: 100%;
}

.nick-input::placeholder {
  color: #999;
  font-weight: normal;
}

.meta {
  font-size: 28rpx;
  color: #666;
  margin-bottom: 8rpx;
  display: block;
}

.meta-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.copy-icon {
  font-size: 28rpx;
  cursor: pointer;
  margin-left: 10rpx;
}

/* 头像按钮重置样式 */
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

.avatar-tip {
  font-size: 20rpx;
  color: #07c160;
  margin-top: 10rpx;
}

.actions {
  display: flex;
  flex-direction: column;
  gap: 20rpx;
}

.btn {
  width: 100%;
  height: 90rpx;
  line-height: 90rpx;
  font-size: 32rpx;
  background-color: #fff;
  color: #333;
  border-radius: 45rpx;
  border: 1rpx solid #e0e0e0;
  box-shadow: 0 2rpx 10rpx rgba(0, 0, 0, 0.05);
}

.btn:first-child {
  background-color: #07c160;
  color: #fff;
  border: none;
}

.logout-btn {
  background-color: #ff4d4f;
  color: #fff;
  border: none;
}
</style>