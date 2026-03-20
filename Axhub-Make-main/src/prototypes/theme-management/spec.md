# 主题配色管理系统

## 1. 产品概览
主题配色管理系统是一个集中式的主题配置平台，用于管理企业内部所有业务系统的视觉风格。通过统一的主题模板配置和业务系统适配，实现品牌一致性和用户体验的统一。

## 2. 核心功能

### 2.1 主题模板管理
- **新增主题**：配置主题编码、名称、主色调、辅色调、中性色、警告色等基础色板
- **编辑主题**：修改已存在的主题配置
- **删除主题**：删除不需要的主题模板
- **主题列表**：展示所有主题模板，支持模糊查询

### 2.2 业务系统适配配置
- **新增适配**：为业务系统配置主题适配参数
- **编辑适配**：修改已存在的业务系统适配配置
- **删除适配**：删除不需要的业务系统适配配置
- **适配列表**：展示所有业务系统适配配置，支持子系统和主题模糊查询

### 2.3 颜色选择器
- 集成颜色选择器，支持可视化选择颜色
- 实时预览颜色效果
- 校验WCAG 2.0对比度标准

## 3. 用户流程
1. 管理员进入主题管理系统
2. 配置主题模板（新增/编辑/删除）
3. 为业务系统配置主题适配参数
4. 业务系统加载时应用主题配置

## 4. 界面设计

### 4.1 布局
- 左侧：导航菜单
- 右侧：主要内容区域，包含主题模板管理和业务系统适配配置

### 4.2 组件
- 按钮：新增、编辑、删除、保存、取消
- 表单：主题配置表单、业务系统适配表单
- 表格：主题列表、业务系统适配列表
- 颜色选择器：用于选择颜色
- 对话框：确认对话框、提示对话框

### 4.3 响应式设计
- 支持桌面端和移动端适配
- 在小屏幕设备上自动调整布局

## 5. 技术实现
- **前端**：React + TypeScript + Ant Design
- **状态管理**：React useState + useContext
- **样式**：CSS + Ant Design 样式
- **数据**：Mock 数据模拟
- **颜色选择**：集成颜色选择器组件

## 6. 数据结构

### 6.1 主题模板
```typescript
interface Theme {
  id: string;
  code: string;
  name: string;
  primaryColor: string;
  secondaryColor: string;
  neutralColor: string;
  warningColor: string;
  isDefault: boolean;
  createUser: string;
  createTime: string;
  updateUser: string;
  updateTime: string;
}
```

### 6.2 业务系统适配
```typescript
interface SystemThemeMapping {
  id: string;
  sysCode: string;
  themeId: string;
  themeCode: string;
  themeName: string;
  primaryColor: string;
  secondaryColor: string;
  neutralColor: string;
  warningColor: string;
  inheritType: number; // 1: 继承, 2: 自定义
  createUser: string;
  createTime: string;
  updateUser: string;
  updateTime: string;
}
```

## 7. 实现计划
1. 创建主题管理系统目录结构
2. 实现主题模板管理功能
3. 实现业务系统适配配置功能
4. 集成颜色选择器
5. 添加表单验证和错误处理
6. 实现响应式设计
7. 添加 Mock 数据
8. 测试和优化