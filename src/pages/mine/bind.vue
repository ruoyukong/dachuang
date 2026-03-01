<template>
  <view class="container">
    <view class="form-row">
      <text class="label">目标用户ID</text>
      <input class="input" v-model="targetId" placeholder="请输入要绑定的用户ID"/>
    </view>

    <view class="form-row">
      <text class="label">备注</text>
      <input class="input" v-model="remark" placeholder="例如：家属姓名或关系说明"/>
    </view>

    <view class="form-row">
      <text class="label">绑定说明</text>
      <text class="description">将该用户绑定为你的老人，绑定后你可以查看和管理老人的设备数据。</text>
    </view>

    <button class="apply-btn" @click="applyBind">申请绑定</button>
  </view>
</template>

<script setup>
import { ref } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import { api } from '../../utils/api.js'

const targetId = ref('')
const remark = ref('')

const applyBind = async () => {
  if (!targetId.value) {
    uni.showToast({ title: '请输入目标用户ID', icon: 'none' })
    return
  }

  try {
    uni.showLoading({ title: '提交中' })
    
    // 直接调用绑定老人接口
    const res = await api.bindOlder(Number(targetId.value))

    const { code, message = '请求完成' } = res || {}
    if (code === 0 || code === 200) {
      uni.showToast({ title: '绑定成功' })
      setTimeout(() => {
        // 回到mine页面（导航页）
        uni.switchTab({ url: '/pages/mine/mine' })
      }, 800)
    } else {
      uni.showToast({ title: '绑定失败', icon: 'none' })
    }
  } catch (err) {
    uni.showToast({ title: '绑定失败', icon: 'none' })
    console.error(err)
  } finally {
    uni.hideLoading()
  }
}

onLoad(() => {
  // 页面初始化（如果需要预填可从 storage 拉取）
})
</script>

<style scoped>
.container { padding: 30rpx; background: #fff; min-height: 100vh }
.form-row { margin-bottom: 30rpx }
.label { display: block; margin-bottom: 10rpx; color: #333 }
.input { width: 100%; height: 80rpx; padding: 10rpx; border: 1rpx solid #eaeaea; border-radius: 8rpx }
.description {
  font-size: 26rpx;
  color: #666;
  line-height: 1.5;
  margin-top: 10rpx;
}
.apply-btn { margin-top: 40rpx; width: 100%; height: 90rpx; background: #07c160; color: #fff; border-radius: 45rpx }
</style>