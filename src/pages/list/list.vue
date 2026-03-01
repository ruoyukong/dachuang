<template>
  <view class="page-container">
    <!-- 页面标题 -->
    <view class="page-header">
      <text class="page-title">我的家庭关系</text>
      <text class="page-subtitle">管理您绑定的家庭成员</text>
    </view>
    
    <view>
      <!-- 孩子列表区域 -->
      <view class="section-card">
        <view class="card-header">
          <view class="header-left">
            <text class="section-title">已绑定孩子</text>
          </view>
          <text class="section-count">{{ childList.length }}人</text>
        </view>
        
        <view v-if="childList.length > 0" class="list-body">
          <view v-for="item in childList" :key="item.id" class="list-item">
            <view class="item-main">
              <view class="item-id-tag">ID: {{ item.child_id }}</view>
              <view class="item-row">
                <text class="label">备注：</text>
                <text class="value note-text">{{ item.note || '无备注' }}</text>
              </view>
              <view class="item-row">
                <text class="label">状态：</text>
                <text :class="['status-tag', getStatusClass(item.status)]">{{ getItemStatus(item.status) }}</text>
              </view>
            </view>
            <view class="item-action">
              <button class="action-btn" @click="editNote(item.id, item.note)">
                <text class="btn-icon">✎</text>
                <text class="btn-text">修改备注</text>
              </button>
            </view>
          </view>
        </view>
        <view v-else class="empty-box">
          <text class="empty-text">暂无绑定的孩子</text>
        </view>
      </view>
      
      <!-- 老人列表区域 -->
      <view class="section-card">
        <view class="card-header">
          <view class="header-left">
            <text class="section-title">已绑定老人</text>
          </view>
          <text class="section-count">{{ olderList.length }}人</text>
        </view>
        
        <view v-if="olderList.length > 0" class="list-body">
          <view v-for="item in olderList" :key="item.id" class="list-item">
            <view class="item-main">
              <view class="item-id-tag">ID: {{ item.older_id }}</view>
              <view class="item-row">
                <text class="label">备注：</text>
                <text class="value note-text">{{ item.note || '无备注' }}</text>
              </view>
              <view class="item-row">
                <text class="label">状态：</text>
                <text :class="['status-tag', getStatusClass(item.status)]">{{ getItemStatus(item.status) }}</text>
              </view>
            </view>
            <view class="item-action">
              <button class="action-btn" @click="editNote(item.id, item.note)">
                <text class="btn-icon">✎</text>
                <text class="btn-text">修改备注</text>
              </button>
            </view>
          </view>
        </view>
        <view v-else class="empty-box">
          <text class="empty-text">暂无绑定的老人</text>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { onShow } from '@dcloudio/uni-app'
import { api } from '../../utils/api.js'

// 响应式数据
const childList = ref([])
const olderList = ref([])
const currentBindId = ref(0)

/**
 * 获取绑定列表数据
 */
const fetchBindLists = async () => {
  try {
    // 获取孩子绑定列表
    const childRes = await api.getChildBindList()
    if (childRes.code === 401) {
      uni.showToast({ title: '请登录', icon: 'none' })
    } else if ((childRes.code === 0 || childRes.code === 200) && childRes.data) {
      // 只显示已绑定的孩子（status为2）
      childList.value = (childRes.data.list || []).filter(item => item.status === 2)
    }
    
    // 获取老人绑定列表
    const olderRes = await api.getOlderBindList()
    if (olderRes.code === 401) {
      uni.showToast({ title: '请登录', icon: 'none' })
    } else if ((olderRes.code === 0 || olderRes.code === 200) && olderRes.data) {
      // 只显示已绑定的老人（status为2）
      olderList.value = (olderRes.data.list || []).filter(item => item.status === 2)
    }
  } catch (error) {
    console.error('获取绑定列表失败:', error)
    // 处理401错误
    if (error.statusCode === 401 || (error.code === 401)) {
      uni.showToast({ title: '请登录', icon: 'none' })
    } else {
      uni.showToast({ title: '网络请求失败', icon: 'none' })
    }
  }
}

/**
 * 获取状态样式类
 */
const getStatusClass = (status) => {
  switch (status) {
    case 2: return 'status-success'
    case 1: return 'status-wait'
    case 0: return 'status-error'
    default: return ''
  }
}

/**
 * 获取绑定状态文本
 */
const getItemStatus = (status) => {
  switch (status) {
    case 2: return '已绑定'
    case 1: return '未绑定'
    case 0: return '已拒绝'
    default: return '未知'
  }
}

/**
 * 编辑备注
 */
const editNote = (bindId, currentNote) => {
  currentBindId.value = bindId
  
  uni.showModal({
    title: '修改备注',
    content: '',
    editable: true,
    placeholderText: '请输入备注信息',
    value: currentNote || '',
    success: async (res) => {
      if (res.confirm && res.content) {
        try {
          const updateRes = await api.updateBindNote(bindId, res.content)
          if (updateRes.code === 0 || updateRes.code === 200) {
            uni.showToast({ title: '备注更新成功' })
            // 刷新数据
            fetchBindLists()
          } else {
            uni.showToast({ title: updateRes.message || '更新失败', icon: 'none' })
          }
        } catch (error) {
          console.error('更新备注失败:', error)
          uni.showToast({ title: '更新失败', icon: 'none' })
        }
      }
    }
  })
}

onMounted(() => {
  fetchBindLists()
})

onShow(() => {
  fetchBindLists()
})
</script>

<style scoped>
/* 全局容器 */
.page-container {
  min-height: 100vh;
  background-color: #f7f8fa;
  padding: 30rpx;
  box-sizing: border-box;
}

/* 头部区域 */
.page-header {
  margin-bottom: 40rpx;
  text-align: left;
  padding-left: 10rpx;
}

.page-title {
  display: block;
  font-size: 44rpx;
  font-weight: 700;
  color: #1a1a1a;
  margin-bottom: 12rpx;
  letter-spacing: 1rpx;
}

.page-subtitle {
  font-size: 26rpx;
  color: #999;
  font-weight: 400;
}

/* 卡片通用样式 */
.section-card {
  background-color: #ffffff;
  border-radius: 24rpx;
  margin-bottom: 30rpx;
  box-shadow: 0 8rpx 24rpx rgba(0, 0, 0, 0.04);
  overflow: hidden;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 30rpx 30rpx 20rpx 30rpx;
  border-bottom: 1rpx solid #f5f5f5;
}

.header-left {
  display: flex;
  align-items: center;
}

.section-icon {
  font-size: 36rpx;
  margin-right: 16rpx;
}

.section-title {
  font-size: 34rpx;
  font-weight: 600;
  color: #333;
}

.section-count {
  font-size: 24rpx;
  color: #999;
  background-color: #f0f0f0;
  padding: 6rpx 16rpx;
  border-radius: 20rpx;
}

/* 列表项样式 */
.list-body {
  padding: 10rpx 0;
}

.list-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 30rpx;
  border-bottom: 1rpx solid #f9f9f9;
  transition: background-color 0.2s;
}

.list-item:last-child {
  border-bottom: none;
}

.item-main {
  flex: 1;
  padding-right: 20rpx;
}

.item-id-tag {
  display: inline-block;
  font-size: 32rpx;
  color: #bbb;
  background-color: #fafafa;
  padding: 4rpx 12rpx;
  border-radius: 8rpx;
  margin-bottom: 16rpx;
  font-family: monospace;
}

.item-row {
  display: flex;
  align-items: baseline;
  margin-bottom: 12rpx;
}

.item-row:last-child {
  margin-bottom: 0;
}

.label {
  font-size: 28rpx;
  color: #999;
  margin-right: 12rpx;
  min-width: 80rpx;
}

.value {
  font-size: 30rpx;
  color: #333;
  font-weight: 500;
}

.note-text {
  max-width: 400rpx;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

/* 状态标签 */
.status-tag {
  font-size: 24rpx;
  padding: 6rpx 16rpx;
  border-radius: 12rpx;
  font-weight: 500;
}

.status-wait {
  background-color: #fff7e6;
  color: #fa8c16;
}

.status-success {
  background-color: #f6ffed;
  color: #52c41a;
}

.status-error {
  background-color: #fff1f0;
  color: #f5222d;
}

/* 操作按钮 */
.item-action {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
}

.action-btn {
  background-color: #f0f5ff;
  color: #1890ff;
  border: none;
  font-size: 26rpx;
  padding: 12rpx 24rpx;
  border-radius: 30rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  line-height: 1.5;
  margin: 0;
  box-shadow: none;
}

.action-btn::after {
  border: none;
}

.btn-icon {
  margin-right: 6rpx;
  font-weight: bold;
}

.btn-text {
  font-weight: 500;
}

/* 空状态 */
.empty-box {
  padding: 60rpx 20rpx;
  text-align: center;
}

.empty-text {
  color: #ccc;
  font-size: 28rpx;
}


</style>