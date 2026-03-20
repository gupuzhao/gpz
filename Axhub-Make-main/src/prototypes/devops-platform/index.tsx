/**
 * @name test DevOps 平台
 * 
 * 参考资料：
 * - /rules/development-standards.md
 * - /rules/design-guide.md
 * - /assets/templates/spec-template.md
 * - /src/themes/trae-design/designToken.json
 * - /src/themes/trae-design/globals.css
 * - /skills/third-party/interface-design/SKILL.md
 */

import './style.css';
import React, { useState, useCallback, useImperativeHandle, forwardRef, useEffect } from 'react';
import { Layout, Menu, Badge, Card, Row, Col, Statistic, List, Typography, Divider, Tag, Button } from 'antd';
import {
  BellOutlined,
  MessageOutlined,
  SettingOutlined,
  LogoutOutlined,
  HomeOutlined,
  BarChartOutlined,
  DollarOutlined,
  CodeOutlined,
  AppstoreOutlined,
  TestTubeOutlined,
  CheckCircleOutlined,
  FileTextOutlined,
  FormOutlined,
  ClockCircleOutlined,
  SplitCellsOutlined,
  ReadOutlined,
  TeamOutlined,
  NotificationOutlined
} from '@ant-design/icons';

import type {
  KeyDesc,
  DataDesc,
  ConfigItem,
  Action,
  EventItem,
  AxureProps,
  AxureHandle
} from '../../common/axure-types';

const { Header, Sider, Content, Footer } = Layout;
const { Title, Text } = Typography;

// --- Event List --- 

const EVENT_LIST: EventItem[] = [
  { name: 'onMenuClick', desc: '点击菜单项时触发' },
  { name: 'onTaskClick', desc: '点击任务概览数字时触发' },
  { name: 'onNotificationClick', desc: '点击通知公告时触发' }
];

// --- Action List --- 

const ACTION_LIST: Action[] = [
  { name: 'refreshData', desc: '刷新页面数据' },
  { name: 'toggleMenu', desc: '展开/折叠菜单项' }
];

// --- Variable List --- 

const VAR_LIST: KeyDesc[] = [
  { name: 'currentUser', desc: '当前登录用户' },
  { name: 'onlineUsers', desc: '当前在线人数' },
  { name: 'pendingTasks', desc: '待处理任务数量' },
  { name: 'requirements', desc: '需求数量' },
  { name: 'bugs', desc: 'BUG 数量' },
  { name: 'tasks', desc: '任务数量' }
];

// --- Config List --- 

const CONFIG_LIST: ConfigItem[] = [
  { type: 'input', attributeId: 'title', displayName: '系统标题', info: '显示在页面顶部的标题', initialValue: '中科江南 DevOps 平台' },
  { type: 'boolean', attributeId: 'showNotifications', displayName: '显示通知栏', info: '是否显示右侧通知栏', initialValue: true },
  { type: 'boolean', attributeId: 'showQuickLinks', displayName: '显示快捷链接', info: '是否显示底部快捷链接', initialValue: true }
];

// --- Data List --- 

const DATA_LIST: DataDesc[] = [
  {
    name: 'notifications',
    desc: '通知公告',
    keys: [
      { name: 'id', desc: '通知ID' },
      { name: 'date', desc: '日期' },
      { name: 'title', desc: '标题' },
      { name: 'isRead', desc: '是否已读' }
    ]
  },
  {
    name: 'todos',
    desc: '待办事项',
    keys: [
      { name: 'id', desc: '事项ID' },
      { name: 'title', desc: '标题' },
      { name: 'status', desc: '状态' }
    ]
  },
  {
    name: 'quickLinks',
    desc: '快捷链接',
    keys: [
      { name: 'id', desc: '链接ID' },
      { name: 'name', desc: '名称' },
      { name: 'url', desc: '链接地址' }
    ]
  }
];

// --- Component --- 

const Component = forwardRef<AxureHandle, AxureProps>(function DevOpsPlatform(innerProps, ref) {
  const dataSource = innerProps && innerProps.data ? innerProps.data : {};
  const configSource = innerProps && innerProps.config ? innerProps.config : {};
  const onEventHandler = typeof innerProps.onEvent === 'function' ? innerProps.onEvent : () => undefined;

  const title = typeof configSource.title === 'string' && configSource.title ? configSource.title : '中科江南 DevOps 平台';
  const showNotifications = typeof configSource.showNotifications === 'boolean' ? configSource.showNotifications : true;
  const showQuickLinks = typeof configSource.showQuickLinks === 'boolean' ? configSource.showQuickLinks : true;

  const [collapsed, setCollapsed] = useState(false);
  const [currentTime, setCurrentTime] = useState('');

  // 示例数据
  const defaultNotifications = [
    { id: '1', date: '2026-03-18', title: '关于新增任务类型「临时工作（A）」的通知', isRead: false },
    { id: '2', date: '2026-03-16', title: '立项项目工时统计报表发布通知', isRead: false },
    { id: '3', date: '2026-03-09', title: '关于上线「需求变更记录保存与通知功能的公告', isRead: true },
    { id: '4', date: '2026-03-09', title: '关于线上工作项历史记录保存的通知', isRead: true },
    { id: '5', date: '2026-02-20', title: '工时登记自动校验规则', isRead: true },
    { id: '6', date: '2026-02-12', title: '代码记录专业化操作说明', isRead: true },
    { id: '7', date: '2026-02-10', title: '关于工作项新增协同人员可查看及沟通的通知', isRead: true },
    { id: '8', date: '2026-02-06', title: '关于工单管理新增同事共享工单状态的通知', isRead: true },
    { id: '9', date: '2026-02-05', title: '关于一体化工单产品转介绍的通知', isRead: true },
    { id: '10', date: '2026-01-30', title: '历史补丁录像操作说明', isRead: true }
  ];

  const defaultTodos = [
    { id: '1', title: '临时补丁管理', status: '被退回1' }
  ];

  const defaultQuickLinks = [
    { id: '1', name: '中科江南协同办公平台', url: '#' },
    { id: '2', name: '中科江南 CRM 系统', url: '#' },
    { id: '3', name: '中科江南邮箱', url: '#' },
    { id: '4', name: '中科江南学堂', url: '#' }
  ];

  const notifications = Array.isArray(dataSource.notifications) ? dataSource.notifications : defaultNotifications;
  const todos = Array.isArray(dataSource.todos) ? dataSource.todos : defaultTodos;
  const quickLinks = Array.isArray(dataSource.quickLinks) ? dataSource.quickLinks : defaultQuickLinks;

  // 实时更新时间
  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      const year = now.getFullYear();
      const month = String(now.getMonth() + 1).padStart(2, '0');
      const day = String(now.getDate()).padStart(2, '0');
      const weekday = ['星期日', '星期一', '星期二', '星期三', '星期四', '星期五', '星期六'][now.getDay()];
      const hours = String(now.getHours()).padStart(2, '0');
      const minutes = String(now.getMinutes()).padStart(2, '0');
      const seconds = String(now.getSeconds()).padStart(2, '0');
      setCurrentTime(`${year}年${month}月${day}日 ${weekday} ${hours}:${minutes}:${seconds}`);
    };

    updateTime();
    const interval = setInterval(updateTime, 1000);

    return () => clearInterval(interval);
  }, []);

  const emitEvent = useCallback((eventName: string, payload?: any) => {
    try {
      onEventHandler(eventName, payload);
    } catch (error) {
      console.warn('onEvent 调用失败:', error);
    }
  }, [onEventHandler]);

  useImperativeHandle(ref, () => ({
    getVar: (name: string) => {
      const vars: Record<string, any> = {
        currentUser: '谷普熙',
        onlineUsers: 822,
        pendingTasks: 29,
        requirements: 24,
        bugs: 1,
        tasks: 4
      };
      return vars[name];
    },
    fireAction: (name: string, params?: any) => {
      if (name === 'refreshData') {
        console.log('Refreshing data...');
      } else if (name === 'toggleMenu') {
        if (params && typeof params.menuId === 'string') {
          console.log('Toggling menu:', params.menuId);
        }
      }
    },
    eventList: EVENT_LIST,
    actionList: ACTION_LIST,
    varList: VAR_LIST,
    configList: CONFIG_LIST,
    dataList: DATA_LIST
  }), []);

  return (
    <Layout style={{ minHeight: '100vh' }}>
      {/* 顶部导航栏 */}
      <Header style={{ display: 'flex', alignItems: 'center', backgroundColor: '#1890ff', padding: '0 24px' }}>
        <div style={{ flex: 1, color: '#fff', fontSize: '18px', fontWeight: 'bold' }}>
          {title}
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <div style={{ color: '#fff', fontSize: '14px', marginRight: '24px' }}>
            全部已减成功！
          </div>
          <Badge count={3}>
            <BellOutlined style={{ color: '#fff', fontSize: '18px' }} />
          </Badge>
          <MessageOutlined style={{ color: '#fff', fontSize: '18px' }} />
          <SettingOutlined style={{ color: '#fff', fontSize: '18px' }} />
          <LogoutOutlined style={{ color: '#fff', fontSize: '18px' }} />
        </div>
      </Header>

      <Layout>
        {/* 左侧导航菜单 */}
        <Sider width={200} style={{ backgroundColor: '#fff' }}>
          <Menu
            mode="inline"
            defaultSelectedKeys={['home']}
            style={{ height: '100%', borderRight: 0 }}
            onSelect={(info) => {
              emitEvent('onMenuClick', {
                menuId: info.key,
                menuName: info.item.props.children
              });
            }}
          >
            <Menu.SubMenu key="maintenance" title="日常维护">
              <Menu.Item key="maintenance-1">子菜单1</Menu.Item>
              <Menu.Item key="maintenance-2">子菜单2</Menu.Item>
            </Menu.SubMenu>
            <Menu.SubMenu key="reports" title="统计表报（开发）">
              <Menu.Item key="reports-1">子菜单1</Menu.Item>
              <Menu.Item key="reports-2">子菜单2</Menu.Item>
            </Menu.SubMenu>
            <Menu.SubMenu key="finance" title="财务管理">
              <Menu.Item key="finance-1">子菜单1</Menu.Item>
              <Menu.Item key="finance-2">子菜单2</Menu.Item>
            </Menu.SubMenu>
            <Menu.SubMenu key="code" title="代码统计">
              <Menu.Item key="code-1">子菜单1</Menu.Item>
              <Menu.Item key="code-2">子菜单2</Menu.Item>
            </Menu.SubMenu>
            <Menu.SubMenu key="development" title="开发管理">
              <Menu.Item key="development-1">子菜单1</Menu.Item>
              <Menu.Item key="development-2">子菜单2</Menu.Item>
            </Menu.SubMenu>
            <Menu.SubMenu key="testing" title="测试管理">
              <Menu.Item key="testing-1">子菜单1</Menu.Item>
              <Menu.Item key="testing-2">子菜单2</Menu.Item>
            </Menu.SubMenu>
          </Menu>
        </Sider>

        <Layout style={{ padding: '24px' }}>
          {/* 主内容区 */}
          <Content style={{ flex: 1, padding: '0 24px', minHeight: 280, backgroundColor: '#f0f2f5' }}>
            {/* 欢迎信息 */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
              <div>
                <h2 style={{ margin: 0, fontSize: '20px', fontWeight: 'bold' }}>Hello, 谷普熙</h2>
              </div>
              <div style={{ fontSize: '14px', color: '#666' }}>
                {currentTime} <span style={{ marginLeft: '16px' }}>当前在线人数：822</span>
              </div>
            </div>

            {/* 任务概览 */}
            <Row gutter={[16, 16]} style={{ marginBottom: '24px' }}>
              <Col span={6}>
                <Card style={{ textAlign: 'center', cursor: 'pointer' }} onClick={() => emitEvent('onTaskClick', { taskType: 'pending', count: 29 })}>
                  <div style={{ fontSize: '14px', color: '#666', marginBottom: '8px' }}>待处理</div>
                  <div style={{ fontSize: '32px', fontWeight: 'bold', color: '#f5222d' }}>29</div>
                  <div style={{ fontSize: '12px', color: '#999', marginTop: '8px' }}>条</div>
                </Card>
              </Col>
              <Col span={6}>
                <Card style={{ textAlign: 'center', cursor: 'pointer' }} onClick={() => emitEvent('onTaskClick', { taskType: 'requirements', count: 24 })}>
                  <div style={{ fontSize: '14px', color: '#666', marginBottom: '8px' }}>需求</div>
                  <div style={{ fontSize: '32px', fontWeight: 'bold', color: '#1890ff' }}>24</div>
                  <div style={{ fontSize: '12px', color: '#999', marginTop: '8px' }}>条</div>
                </Card>
              </Col>
              <Col span={6}>
                <Card style={{ textAlign: 'center', cursor: 'pointer' }} onClick={() => emitEvent('onTaskClick', { taskType: 'bugs', count: 1 })}>
                  <div style={{ fontSize: '14px', color: '#666', marginBottom: '8px' }}>BUG</div>
                  <div style={{ fontSize: '32px', fontWeight: 'bold', color: '#faad14' }}>1</div>
                  <div style={{ fontSize: '12px', color: '#999', marginTop: '8px' }}>条</div>
                </Card>
              </Col>
              <Col span={6}>
                <Card style={{ textAlign: 'center', cursor: 'pointer' }} onClick={() => emitEvent('onTaskClick', { taskType: 'tasks', count: 4 })}>
                  <div style={{ fontSize: '14px', color: '#666', marginBottom: '8px' }}>任务</div>
                  <div style={{ fontSize: '32px', fontWeight: 'bold', color: '#52c41a' }}>4</div>
                  <div style={{ fontSize: '12px', color: '#999', marginTop: '8px' }}>条</div>
                </Card>
              </Col>
            </Row>

            {/* 常用功能 */}
            <div style={{ marginBottom: '24px' }}>
              <h3 style={{ margin: '0 0 16px 0', fontSize: '16px', fontWeight: 'bold' }}>常用功能</h3>
              <Row gutter={[16, 16]}>
                <Col span={4}>
                  <Card style={{ textAlign: 'center', cursor: 'pointer' }}>
                    <CheckCircleOutlined style={{ fontSize: '24px', color: '#1890ff', marginBottom: '8px' }} />
                    <div style={{ fontSize: '14px' }}>任务管理</div>
                  </Card>
                </Col>
                <Col span={4}>
                  <Card style={{ textAlign: 'center', cursor: 'pointer' }}>
                    <FileTextOutlined style={{ fontSize: '24px', color: '#52c41a', marginBottom: '8px' }} />
                    <div style={{ fontSize: '14px' }}>写日报</div>
                  </Card>
                </Col>
                <Col span={4}>
                  <Card style={{ textAlign: 'center', cursor: 'pointer' }}>
                    <FormOutlined style={{ fontSize: '24px', color: '#faad14', marginBottom: '8px' }} />
                    <div style={{ fontSize: '14px' }}>需求管理</div>
                  </Card>
                </Col>
                <Col span={4}>
                  <Card style={{ textAlign: 'center', cursor: 'pointer' }}>
                    <ClockCircleOutlined style={{ fontSize: '24px', color: '#f5222d', marginBottom: '8px' }} />
                    <div style={{ fontSize: '14px' }}>实际工时</div>
                  </Card>
                </Col>
                <Col span={4}>
                  <Card style={{ textAlign: 'center', cursor: 'pointer' }}>
                    <SplitCellsOutlined style={{ fontSize: '24px', color: '#722ed1', marginBottom: '8px' }} />
                    <div style={{ fontSize: '14px' }}>工作分解</div>
                  </Card>
                </Col>
                <Col span={4}>
                  <Card style={{ textAlign: 'center', cursor: 'pointer' }}>
                    <ReadOutlined style={{ fontSize: '24px', color: '#13c2c2', marginBottom: '8px' }} />
                    <div style={{ fontSize: '14px' }}>读日报</div>
                  </Card>
                </Col>
                <Col span={4}>
                  <Card style={{ textAlign: 'center', cursor: 'pointer' }}>
                    <TeamOutlined style={{ fontSize: '24px', color: '#fa8c16', marginBottom: '8px' }} />
                    <div style={{ fontSize: '14px' }}>部门人员</div>
                  </Card>
                </Col>
              </Row>
            </div>

            {/* 待办事项 */}
            <div style={{ marginBottom: '24px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                <h3 style={{ margin: 0, fontSize: '16px', fontWeight: 'bold' }}>待办事项</h3>
                <Button type="link" size="small">查看全部</Button>
              </div>
              <Card>
                <List
                  dataSource={todos}
                  renderItem={(item) => (
                    <List.Item>
                      <List.Item.Meta
                        title={<div>{item.title}</div>}
                        description={<span style={{ color: '#f5222d' }}>{item.status}</span>}
                      />
                    </List.Item>
                  )}
                />
              </Card>
            </div>
          </Content>

          {/* 右侧通知栏 */}
          {showNotifications && (
            <Sider width={300} style={{ padding: '0 24px', backgroundColor: '#f0f2f5' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                <h3 style={{ margin: 0, fontSize: '16px', fontWeight: 'bold' }}>通知公告</h3>
                <Button type="link" size="small">查看全部</Button>
              </div>
              <Card>
                <List
                  dataSource={notifications}
                  renderItem={(item) => (
                    <List.Item
                      key={item.id}
                      onClick={() => emitEvent('onNotificationClick', {
                        notificationId: item.id,
                        title: item.title
                      })}
                      style={{ cursor: 'pointer' }}
                    >
                      <List.Item.Meta
                        title={
                          <div style={{ 
                            fontSize: '14px', 
                            color: item.isRead ? '#666' : '#1890ff',
                            textDecoration: item.isRead ? 'none' : 'none'
                          }}>
                            {item.title}
                          </div>
                        }
                        description={<span style={{ fontSize: '12px', color: '#999' }}>{item.date}</span>}
                      />
                    </List.Item>
                  )}
                />
              </Card>
            </Sider>
          )}
        </Layout>
      </Layout>

      {/* 底部快捷链接 */}
      {showQuickLinks && (
        <Footer style={{ textAlign: 'center', backgroundColor: '#fff', borderTop: '1px solid #e8e8e8' }}>
          <div style={{ display: 'flex', justifyContent: 'center', gap: '24px' }}>
            {quickLinks.map((link) => (
              <a key={link.id} href={link.url} style={{ color: '#1890ff', textDecoration: 'none' }}>
                {link.name}
              </a>
            ))}
          </div>
        </Footer>
      )}
    </Layout>
  );
});

export default Component;