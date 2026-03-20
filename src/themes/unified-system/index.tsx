/**
 * @name 一体化系统主题
 *
 * 基于一体化系统界面规范的主题实现
 */

import './globals.css';
import React, { useEffect, useState } from 'react';
import { ThemeShell, NavGroup, NavItem, MarkdownViewer } from '../../common/ThemeShell';

// Navigation Groups
const NAV_GROUPS: NavGroup[] = [
  { id: 'docs', title: '说明', order: 1 },
  { id: 'foundation', title: '基础要素', order: 2 },
  { id: 'components', title: '组件', order: 3 },
];

// Navigation Items
const NAV_ITEMS: NavItem[] = [
  { id: 'design-spec', label: '设计规范', groupId: 'docs' },
  { id: 'colors', label: '色彩', groupId: 'foundation' },
  { id: 'typography', label: '排版', groupId: 'foundation' },
  { id: 'spacing', label: '间距', groupId: 'foundation' },
  { id: 'buttons', label: '按钮', groupId: 'components' },
  { id: 'inputs', label: '输入框', groupId: 'components' },
  { id: 'table', label: '表格', groupId: 'components' },
  { id: 'pagination', label: '分页', groupId: 'components' },
  { id: 'card', label: '卡片', groupId: 'components' },
  { id: 'modal', label: '模态框', groupId: 'components' },
];

// 颜色展示组件
const ColorsSection: React.FC = () => {
  const colorGroups = {
    '品牌色 - 蓝色系列': [
      { name: 'Blue - 1', value: '#E6F7FF' },
      { name: 'Blue - 2', value: '#BAE7FF' },
      { name: 'Blue - 3', value: '#91D5FF' },
      { name: 'Blue - 4', value: '#69C0FF' },
      { name: 'Blue - 5', value: '#40A9FF' },
      { name: 'Blue - 6', value: '#1890FF' },
      { name: 'Blue - 7', value: '#096DD9' },
      { name: 'Blue - 8', value: '#0050B3' },
      { name: 'Blue - 9', value: '#003A8C' },
      { name: 'Blue - 10', value: '#002766' },
    ],
    '中性色': [
      { name: 'Gray - 1', value: '#FFFFFF' },
      { name: 'Gray - 2', value: '#FAFAFA' },
      { name: 'Gray - 3', value: '#F5F5F5' },
      { name: 'Gray - 4', value: '#F0F0F0' },
      { name: 'Gray - 5', value: '#D9D9D9' },
      { name: 'Gray - 6', value: '#BFBFBF' },
      { name: 'Gray - 7', value: '#8C8C8C' },
      { name: 'Gray - 8', value: '#595959' },
      { name: 'Gray - 9', value: '#434343' },
      { name: 'Gray - 10', value: '#262626' },
      { name: 'Gray - 13', value: 'rgba(0, 0, 0, 0.3)' },
    ],
    '红色系列': [
      { name: 'Red - 1', value: '#FFF1F0' },
      { name: 'Red - 2', value: '#FFCCC7' },
      { name: 'Red - 3', value: '#FFA39E' },
      { name: 'Red - 4', value: '#FF7875' },
      { name: 'Red - 5', value: '#FF4D4F' },
      { name: 'Red - 6', value: '#F5222D' },
      { name: 'Red - 7', value: '#CF1322' },
    ],
    '黄色系列': [
      { name: 'Yellow - 1', value: '#FEFFE6' },
      { name: 'Yellow - 2', value: '#FFFFB8' },
      { name: 'Yellow - 3', value: '#FFF7E6' },
    ],
    '绿色系列': [
      { name: 'Green - 1', value: '#F6FFED' },
      { name: 'Green - 2', value: '#D9F7BE' },
      { name: 'Green - 3', value: '#B7EB8F' },
      { name: 'Green - 4', value: '#95DE64' },
      { name: 'Green - 5', value: '#73D13D' },
      { name: 'Green - 6', value: '#52C41A' },
    ],
  };

  return (
    <div className="p-6">
      <h2 className="text-2xl font-bold mb-6">色彩系统</h2>
      {Object.entries(colorGroups).map(([groupName, colors]) => (
        <div key={groupName} className="mb-8">
          <h3 className="text-lg font-semibold mb-4">{groupName}</h3>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
            {colors.map((color) => (
              <div key={color.name} className="border rounded-md p-4">
                <div 
                  className="w-full h-16 mb-2 rounded" 
                  style={{ backgroundColor: color.value }}
                ></div>
                <div className="text-sm font-mono">{color.name}</div>
                <div className="text-xs text-gray-500">{color.value}</div>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
};

// 排版展示组件
const TypographySection: React.FC = () => {
  return (
    <div className="p-6">
      <h2 className="text-2xl font-bold mb-6">排版系统</h2>
      <div className="space-y-6">
        <div>
          <h3 className="text-lg font-semibold mb-4">字体大小</h3>
          <div className="space-y-2">
            <div>
              <div className="text-2xl font-bold mb-1">3xl (24px)</div>
              <div className="text-gray-500 text-sm">--font-size-3xl: 24px</div>
            </div>
            <div>
              <div className="text-2xl mb-1">2xl (20px)</div>
              <div className="text-gray-500 text-sm">--font-size-2xl: 20px</div>
            </div>
            <div>
              <div className="text-xl mb-1">xl (18px)</div>
              <div className="text-gray-500 text-sm">--font-size-xl: 18px</div>
            </div>
            <div>
              <div className="text-lg mb-1">lg (16px)</div>
              <div className="text-gray-500 text-sm">--font-size-lg: 16px</div>
            </div>
            <div>
              <div className="text-base mb-1">base (14px)</div>
              <div className="text-gray-500 text-sm">--font-size-base: 14px</div>
            </div>
            <div>
              <div className="text-sm mb-1">sm (14px)</div>
              <div className="text-gray-500 text-sm">--font-size-sm: 14px</div>
            </div>
            <div>
              <div className="text-xs mb-1">xs (12px)</div>
              <div className="text-gray-500 text-sm">--font-size-xs: 12px</div>
            </div>
          </div>
        </div>
        <div>
          <h3 className="text-lg font-semibold mb-4">字体颜色</h3>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            <div className="flex items-center gap-3">
              <div className="w-6 h-6 rounded bg-[#262626]"></div>
              <div>
                <div className="font-medium">主文本</div>
                <div className="text-xs text-gray-500">--text-primary: #262626</div>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <div className="w-6 h-6 rounded bg-[#595959]"></div>
              <div>
                <div className="font-medium">次要文本</div>
                <div className="text-xs text-gray-500">--text-secondary: #595959</div>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <div className="w-6 h-6 rounded bg-[#8C8C8C]"></div>
              <div>
                <div className="font-medium">第三文本</div>
                <div className="text-xs text-gray-500">--text-tertiary: #8C8C8C</div>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <div className="w-6 h-6 rounded bg-[#BFBFBF]"></div>
              <div>
                <div className="font-medium">禁用文本</div>
                <div className="text-xs text-gray-500">--text-disabled: #BFBFBF</div>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <div className="w-6 h-6 rounded bg-[#FF4D4F]"></div>
              <div>
                <div className="font-medium">错误文本</div>
                <div className="text-xs text-gray-500">--text-error: #FF4D4F</div>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <div className="w-6 h-6 rounded bg-[#1890FF]"></div>
              <div>
                <div className="font-medium">链接文本</div>
                <div className="text-xs text-gray-500">--text-link: #1890FF</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// 间距展示组件
const SpacingSection: React.FC = () => {
  const spacingValues = [
    { name: 'xs', value: '4px', variable: '--spacing-xs' },
    { name: 'sm', value: '8px', variable: '--spacing-sm' },
    { name: 'md', value: '12px', variable: '--spacing-md' },
    { name: 'lg', value: '16px', variable: '--spacing-lg' },
    { name: 'xl', value: '20px', variable: '--spacing-xl' },
    { name: '2xl', value: '24px', variable: '--spacing-2xl' },
    { name: '3xl', value: '32px', variable: '--spacing-3xl' },
    { name: '4xl', value: '40px', variable: '--spacing-4xl' },
  ];

  return (
    <div className="p-6">
      <h2 className="text-2xl font-bold mb-6">间距系统</h2>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {spacingValues.map((spacing) => (
          <div key={spacing.name} className="border rounded-md p-4">
            <div 
              className="w-full mb-2 bg-[#E6F7FF] rounded" 
              style={{ height: spacing.value }}
            ></div>
            <div className="text-sm font-medium">{spacing.name}</div>
            <div className="text-xs text-gray-500">{spacing.value}</div>
            <div className="text-xs text-gray-400">{spacing.variable}</div>
          </div>
        ))}
      </div>
    </div>
  );
};

// 按钮展示组件
const ButtonSection: React.FC = () => {
  return (
    <div className="p-6">
      <h2 className="text-2xl font-bold mb-6">按钮</h2>
      <div className="space-y-6">
        <div>
          <h3 className="text-lg font-semibold mb-4">主要按钮</h3>
          <div className="flex gap-4">
            <button className="btn btn-primary">主要按钮</button>
            <button className="btn btn-primary" disabled>主要按钮（禁用）</button>
          </div>
        </div>
        <div>
          <h3 className="text-lg font-semibold mb-4">次要按钮</h3>
          <div className="flex gap-4">
            <button className="btn btn-secondary">次要按钮</button>
            <button className="btn btn-secondary" disabled>次要按钮（禁用）</button>
          </div>
        </div>
        <div>
          <h3 className="text-lg font-semibold mb-4">危险按钮</h3>
          <div className="flex gap-4">
            <button className="btn btn-danger">危险按钮</button>
            <button className="btn btn-danger" disabled>危险按钮（禁用）</button>
          </div>
        </div>
      </div>
    </div>
  );
};

// 输入框展示组件
const InputSection: React.FC = () => {
  return (
    <div className="p-6">
      <h2 className="text-2xl font-bold mb-6">输入框</h2>
      <div className="space-y-6">
        <div>
          <h3 className="text-lg font-semibold mb-4">文本输入框</h3>
          <div className="flex gap-4">
            <input className="input" placeholder="请输入内容" />
            <input className="input" placeholder="请输入内容" disabled />
          </div>
        </div>
        <div>
          <h3 className="text-lg font-semibold mb-4">带标签的输入框</h3>
          <div className="flex items-center gap-4">
            <label className="w-32 text-sm">标签：</label>
            <input className="input flex-1" placeholder="请输入内容" />
          </div>
        </div>
        <div>
          <h3 className="text-lg font-semibold mb-4">必填输入框</h3>
          <div className="flex items-center gap-4">
            <label className="w-32 text-sm">
              <span className="text-[#FF4D4F] mr-1">*</span>必填项：
            </label>
            <input className="input flex-1" placeholder="请输入内容" />
          </div>
        </div>
      </div>
    </div>
  );
};

// 表格展示组件
const TableSection: React.FC = () => {
  return (
    <div className="p-6">
      <h2 className="text-2xl font-bold mb-6">表格</h2>
      <div className="overflow-x-auto">
        <table className="table">
          <thead>
            <tr>
              <th>行号</th>
              <th>复选框</th>
              <th>名称</th>
              <th>描述</th>
              <th>状态</th>
              <th>操作</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>1</td>
              <td><input type="checkbox" /></td>
              <td>项目1</td>
              <td>这是项目1的描述</td>
              <td>正常</td>
              <td>
                <button className="btn btn-secondary" style={{ padding: '4px 8px', fontSize: '12px' }}>编辑</button>
                <button className="btn btn-danger" style={{ padding: '4px 8px', fontSize: '12px', marginLeft: '8px' }}>删除</button>
              </td>
            </tr>
            <tr className="editable">
              <td>2</td>
              <td><input type="checkbox" /></td>
              <td>项目2</td>
              <td>这是项目2的描述</td>
              <td>编辑中</td>
              <td>
                <button className="btn btn-secondary" style={{ padding: '4px 8px', fontSize: '12px' }}>保存</button>
                <button className="btn btn-danger" style={{ padding: '4px 8px', fontSize: '12px', marginLeft: '8px' }}>取消</button>
              </td>
            </tr>
            <tr className="rejected">
              <td>3</td>
              <td><input type="checkbox" /></td>
              <td>项目3</td>
              <td>这是项目3的描述</td>
              <td>已退回</td>
              <td>
                <button className="btn btn-secondary" style={{ padding: '4px 8px', fontSize: '12px' }}>修改</button>
                <button className="btn btn-primary" style={{ padding: '4px 8px', fontSize: '12px', marginLeft: '8px' }}>重新提交</button>
              </td>
            </tr>
            <tr className="selected">
              <td>4</td>
              <td><input type="checkbox" checked /></td>
              <td>项目4</td>
              <td>这是项目4的描述</td>
              <td>正常</td>
              <td>
                <button className="btn btn-secondary" style={{ padding: '4px 8px', fontSize: '12px' }}>编辑</button>
                <button className="btn btn-danger" style={{ padding: '4px 8px', fontSize: '12px', marginLeft: '8px' }}>删除</button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
};

// 分页展示组件
const PaginationSection: React.FC = () => {
  return (
    <div className="p-6">
      <h2 className="text-2xl font-bold mb-6">分页</h2>
      <div className="pagination">
        <span className="text-sm text-gray-500 mr-4">共 100 条数据</span>
        <button className="pagination-item" disabled>上一页</button>
        <button className="pagination-item active">1</button>
        <button className="pagination-item">2</button>
        <button className="pagination-item">3</button>
        <button className="pagination-item">4</button>
        <button className="pagination-item">5</button>
        <button className="pagination-item">下一页</button>
        <span className="text-sm text-gray-500 mx-2">每页显示：</span>
        <select className="input" style={{ width: '80px', padding: '4px 8px' }}>
          <option>10</option>
          <option>20</option>
          <option>50</option>
          <option>100</option>
        </select>
        <span className="text-sm text-gray-500 mx-2">前往</span>
        <input className="input" style={{ width: '60px', padding: '4px 8px' }} placeholder="1" />
        <span className="text-sm text-gray-500 mx-2">页</span>
      </div>
    </div>
  );
};

// 卡片展示组件
const CardSection: React.FC = () => {
  return (
    <div className="p-6">
      <h2 className="text-2xl font-bold mb-6">卡片</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">卡片标题</h3>
          </div>
          <div className="card-body">
            <p>这是卡片的内容区域，可以放置各种内容，如文本、图片、表格等。</p>
            <p className="mt-2">卡片是一种常用的布局组件，用于组织和展示相关的信息。</p>
          </div>
          <div className="card-footer">
            <button className="btn btn-secondary">取消</button>
            <button className="btn btn-primary">确定</button>
          </div>
        </div>
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">带操作的卡片</h3>
          </div>
          <div className="card-body">
            <p>这是另一个卡片示例，展示了如何在卡片中组织信息。</p>
            <div className="mt-4 space-y-2">
              <div className="flex items-center gap-4">
                <label className="w-32 text-sm">名称：</label>
                <input className="input flex-1" placeholder="请输入名称" />
              </div>
              <div className="flex items-center gap-4">
                <label className="w-32 text-sm">描述：</label>
                <input className="input flex-1" placeholder="请输入描述" />
              </div>
            </div>
          </div>
          <div className="card-footer">
            <button className="btn btn-secondary">重置</button>
            <button className="btn btn-primary">保存</button>
          </div>
        </div>
      </div>
    </div>
  );
};

// 模态框展示组件
const ModalSection: React.FC = () => {
  return (
    <div className="p-6">
      <h2 className="text-2xl font-bold mb-6">模态框</h2>
      <div className="flex justify-center">
        <button className="btn btn-primary">打开模态框</button>
      </div>
      <div className="mt-8 border rounded-md p-4 bg-gray-50">
        <h3 className="text-lg font-semibold mb-4">模态框示例</h3>
        <div className="border rounded-md p-6 bg-white shadow-md max-w-md mx-auto">
          <div className="flex justify-between items-center mb-4">
            <h4 className="text-lg font-semibold">模态框标题</h4>
            <button className="text-gray-400 hover:text-gray-600">×</button>
          </div>
          <div className="mb-4">
            <p>这是模态框的内容区域，可以放置各种表单、提示信息等。</p>
            <p className="mt-2">模态框通常用于需要用户确认的操作，或者需要输入额外信息的场景。</p>
          </div>
          <div className="flex justify-end gap-4">
            <button className="btn btn-secondary">取消</button>
            <button className="btn btn-primary">确定</button>
          </div>
        </div>
      </div>
    </div>
  );
};

// ============ Component ============

const Component: React.FC = () => {
  const [activeTab, setActiveTab] = useState('design-spec');
  const [designSpec, setDesignSpec] = useState<string>('');

  useEffect(() => {
    fetch(new URL('./DESIGN-SPEC.md', import.meta.url).href)
      .then(res => res.text())
      .then(text => setDesignSpec(text))
      .catch(err => console.error('Failed to load Design Spec:', err));
  }, []);

  const renderContent = () => {
    switch (activeTab) {
      case 'design-spec':
        return designSpec ? <MarkdownViewer content={designSpec} /> : (
          <div className="text-center py-12" style={{ color: 'rgba(0, 0, 0, 0.45)' }}>加载设计规范中...</div>
        );

      case 'colors':
        return <ColorsSection />;

      case 'typography':
        return <TypographySection />;

      case 'spacing':
        return <SpacingSection />;

      case 'buttons':
        return <ButtonSection />;

      case 'inputs':
        return <InputSection />;

      case 'table':
        return <TableSection />;

      case 'pagination':
        return <PaginationSection />;

      case 'card':
        return <CardSection />;

      case 'modal':
        return <ModalSection />;

      default:
        return (
          <div className="flex flex-col items-center justify-center h-[60vh] text-center px-4">
            <div className="w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center mb-6" style={{ color: 'rgba(0, 0, 0, 0.25)' }}>
              <span className="text-2xl font-mono">;</span>
            </div>
            <h2 className="mt-0 text-xl font-semibold mb-2" style={{ color: 'rgba(0, 0, 0, 0.88)' }}>施工中 Work in Progress</h2>
            <p style={{ color: 'rgba(0, 0, 0, 0.45)' }}>
              <span className="font-medium" style={{ color: 'rgba(0, 0, 0, 0.65)' }}>{activeTab}</span> 模块正在开发中...
            </p>
          </div>
        );
    }
  };

  return (
    <ThemeShell
      brand={{
        name: '一体化系统',
        subtitle: 'Unified System Theme',
        logoBgColor: '#1890FF',
        logoTextColor: '#ffffff',
      }}
      groups={NAV_GROUPS}
      items={NAV_ITEMS}
      activeId={activeTab}
      onNavigate={setActiveTab}
      sidebar={{
        defaultOpen: true,
        collapsible: true,
        width: 256,
      }}
      className="unified-system-theme"
    >
      <div className="max-w-5xl mx-auto">
        {renderContent()}
      </div>
    </ThemeShell>
  );
};

export default Component;