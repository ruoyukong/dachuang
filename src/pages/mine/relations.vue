<template>
  <view class="container">
    <!-- 已绑定孩子列表 -->
    <view class="section">
      <view class="section-header">
        <text class="section-title">已绑定孩子</text>
      </view>
      <view v-if="childBindList.length > 0" class="relation-list">
        <view v-for="item in childBindList" :key="item.id" class="relation-item">
          <view class="relation-info">
            <text class="relation-id">ID: {{ item.child_id }}</text>
            <text class="relation-note">{{ item.note || '无备注' }}</text>
            <text class="relation-status">{{ getItemStatus(item.status) }}</text>
          </view>
        </view>
      </view>
      <view v-else class="empty-state">
        <text>暂无绑定的孩子</text>
      </view>
    </view>
    
    <!-- 已绑定老人列表 -->
    <view class="section">
      <view class="section-header">
        <text class="section-title">已绑定老人</text>
      </view>
      <view v-if="olderBindList.length > 0" class="relation-list">
        <view v-for="item in olderBindList" :key="item.id" class="relation-item">
          <view class="relation-info">
            <text class="relation-id">ID: {{ item.older_id }}</text>
            <text class="relation-note">{{ item.note || '无备注' }}</text>
            <text class="relation-status">{{ getItemStatus(item.status) }}</text>
          </view>
        </view>
      </view>
      <view v-else class="empty-state">
        <text>暂无绑定的老人</text>
      </view>
    </view>
    
    <!-- 待处理关系 -->
    <view class="section">
      <view class="section-header">
        <text class="section-title">待处理关系</text>
      </view>
      <view v-if="pendingChildren.length > 0" class="relation-list">
        <view v-for="item in pendingChildren" :key="item.id" class="relation-item">
          <view class="relation-info">
            <text class="relation-type">孩子</text>
            <text class="relation-id">ID: {{ item.child_id }}</text>
            <text class="relation-note">{{ item.note || '无备注' }}</text>
          </view>
          <view class="relation-actions">
            <button class="action-btn accept-btn" @click="handleBindRequest(item.id, true)">同意</button>
            <button class="action-btn reject-btn" @click="handleBindRequest(item.id, false)">拒绝</button>
          </view>
        </view>
      </view>
      <view v-else class="empty-state">
        <text>暂无待处理关系</text>
      </view>
    </view>
    
    <!-- 已发出申请 -->
    <view class="section">
      <view class="section-header">
        <text class="section-title">已发出申请</text>
      </view>
      <view v-if="pendingElderly.length > 0" class="relation-list">
        <view v-for="item in pendingElderly" :key="item.id" class="relation-item">
          <view class="relation-info">
            <text class="relation-type">老人</text>
            <text class="relation-id">ID: {{ item.older_id }}</text>
            <text class="relation-note">{{ item.note || '无备注' }}</text>
            <text v-if="item.status === 1" class="relation-status">待同意</text>
            <text v-else-if="item.status === 0" class="relation-status">被拒绝</text>
          </view>
        </view>
      </view>
      <view v-else class="empty-state">
        <text>暂无已发出申请</text>
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { onShow } from '@dcloudio/uni-app'
import { api } from '../../utils/api.js'

const childBindList = ref([])
const olderBindList = ref([])
const pendingChildren = ref([])
const pendingElderly = ref([])

/**
 * 获取绑定列表数据
 */
const fetchBindLists = async () => {
  try {
    // 获取孩子绑定列表
    const childRes = await api.getChildBindList()
    if (childRes.code === 0 && childRes.data) {
      childBindList.value = childRes.data.list || []
    }
    
    // 获取老人绑定列表
    const olderRes = await api.getOlderBindList()
    if (olderRes.code === 0 && olderRes.data) {
      olderBindList.value = olderRes.data.list || []
    }
    
    // 过滤出已绑定的孩子（status为2）
    childBindList.value = (childRes.data?.list || []).filter(item => item.status === 2)
    
    // 过滤出待处理的孩子绑定请求（status为1）
    pendingChildren.value = (childRes.data?.list || []).filter(item => item.status === 1)
    
    // 过滤出已绑定的老人（status为2）
    olderBindList.value = (olderRes.data?.list || []).filter(item => item.status === 2)
    
    // 过滤出已发出申请的老人（status为1）和被拒绝的老人（status为0）
    pendingElderly.value = (olderRes.data?.list || []).filter(item => item.status === 1 || item.status === 0)
  } catch (error) {
    console.error('获取绑定列表失败:', error)
    // 处理401错误
    if (error.statusCode === 401) {
      uni.showToast({ title: '请登录', icon: 'none' })
    } else {
      uni.showToast({ title: '获取数据失败', icon: 'none' })
    }
  }
}

/**
 * 处理绑定请求
 */
const handleBindRequest = async (bindId, isOk) => {
  try {
    const res = await api.handleBindRequest(bindId, isOk)
    if (res.code === 0 || res.code === 200) {
      uni.showToast({ title: isOk ? '已同意绑定' : '已删除绑定请求' })
      // 刷新数据
      fetchBindLists()
    } else {
      uni.showToast({ title: res.message || '处理失败', icon: 'none' })
    }
  } catch (error) {
    console.error('处理绑定请求失败:', error)
    uni.showToast({ title: '处理失败', icon: 'none' })
  }
}

/**
 * 获取绑定状态文本
 */
const getItemStatus = (status) => {
  switch (status) {
    case 2:
      return '已绑定'
    case 1:
      return '未绑定'
    case 0:
      return '已拒绝'
    default:
      return '未知状态'
  }
}

/**
 * 页面加载时获取数据
 */
onMounted(() => {
  fetchBindLists()
})

/**
 * 页面显示时重新获取数据
 */
onShow(() => {
  fetchBindLists()
})
</script>

<style scoped>
.container {
  min-height: 100vh;
  background-color: #f5f5f5;
  padding: 20rpx;
}

.section {
  background-color: #fff;
  border-radius: 16rpx;
  margin-bottom: 24rpx;
  box-shadow: 0 2rpx 10rpx rgba(0, 0, 0, 0.05);
  overflow: hidden;
}

.section-header {
  background-color: #f8f8f8;
  padding: 20rpx;
  border-bottom: 1rpx solid #f0f0f0;
}

.section-title {
  font-size: 30rpx;
  font-weight: 600;
  color: #333;
}

.relation-list {
  padding: 16rpx 0;
}

.relation-item {
  padding: 20rpx;
  border-bottom: 1rpx solid #f0f0f0;
}

.relation-item:last-child {
  border-bottom: none;
}

.relation-info {
  margin-bottom: 20rpx;
}

.relation-type {
  display: inline-block;
  padding: 4rpx 12rpx;
  background-color: #e6f7ff;
  color: #1890ff;
  border-radius: 12rpx;
  font-size: 24rpx;
  margin-bottom: 12rpx;
}

.relation-status {
  color: #1890ff;
  font-weight: 500;
  margin-top: 8rpx;
}

.relation-id, .relation-note, .relation-status {
  display: block;
  font-size: 26rpx;
  color: #666;
  margin-bottom: 8rpx;
}

.relation-actions {
  display: flex;
  gap: 16rpx;
  margin-top: 16rpx;
}

.action-btn {
  flex: 1;
  height: 64rpx;
  line-height: 64rpx;
  font-size: 26rpx;
  border-radius: 32rpx;
}

.accept-btn {
  background-color: #52c41a;
  color: #fff;
}

.reject-btn {
  background-color: #ff4d4f;
  color: #fff;
}

.empty-state {
  padding: 60rpx 20rpx;
  text-align: center;
  color: #999;
  font-size: 28rpx;
}
</style>