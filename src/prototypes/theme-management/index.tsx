/**
 * @name 主题配色管理
 */
import React, { useState, useEffect } from 'react';
import './style.css';

// 类型定义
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

interface Message {
  id: string;
  type: 'success' | 'error' | 'warning';
  content: string;
}

interface ColorPickerProps {
  value: string;
  onChange: (color: string) => void;
  disabled?: boolean;
}

// 颜色选择器组件
const ColorPicker: React.FC<ColorPickerProps> = ({ value, onChange, disabled }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [tempColor, setTempColor] = useState(value);

  const handleColorChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setTempColor(e.target.value);
  };

  const handleConfirm = () => {
    onChange(tempColor);
    setIsOpen(false);
  };

  const handleCancel = () => {
    setTempColor(value);
    setIsOpen(false);
  };

  return (
    <div className="color-picker-container">
      <div 
        className="color-preview" 
        style={{ backgroundColor: value }}
        onClick={() => !disabled && setIsOpen(true)}
        title={disabled ? '禁用' : '点击选择颜色'}
      />
      <input
        type="text"
        className="form-control color-value"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        disabled={disabled}
      />
      {isOpen && (
        <div className="modal">
          <div className="modal-content">
            <div className="modal-header">
              <h3 className="modal-title">选择颜色</h3>
              <button className="modal-close" onClick={handleCancel}>&times;</button>
            </div>
            <div className="modal-body">
              <div className="form-item">
                <label className="form-label">颜色预览</label>
                <div 
                  style={{
                    width: '100%',
                    height: '100px',
                    backgroundColor: tempColor,
                    borderRadius: '4px',
                    border: '1px solid #d9d9d9',
                    marginBottom: '16px'
                  }}
                />
              </div>
              <div className="form-item">
                <label className="form-label">颜色值</label>
                <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
                  <input
                    type="color"
                    value={tempColor}
                    onChange={handleColorChange}
                    style={{ width: '60px', height: '40px', border: 'none', cursor: 'pointer' }}
                  />
                  <input
                    type="text"
                    className="form-control"
                    value={tempColor}
                    onChange={handleColorChange}
                    placeholder="#RRGGBB"
                  />
                </div>
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-default" onClick={handleCancel}>取消</button>
              <button className="btn btn-primary" onClick={handleConfirm}>确认</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

// 主应用组件
const ThemeManagement: React.FC = () => {
  // 状态管理
  const [activeTab, setActiveTab] = useState<'theme' | 'system'>('theme');
  const [themes, setThemes] = useState<Theme[]>([]);
  const [systemMappings, setSystemMappings] = useState<SystemThemeMapping[]>([]);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [isConfirmModalVisible, setIsConfirmModalVisible] = useState(false);
  const [confirmAction, setConfirmAction] = useState<() => void>(() => {});
  const [confirmMessage, setConfirmMessage] = useState('');
  const [currentTheme, setCurrentTheme] = useState<Theme | null>(null);
  const [currentSystemMapping, setCurrentSystemMapping] = useState<SystemThemeMapping | null>(null);
  const [searchKeyword, setSearchKeyword] = useState('');
  const [systemSearchKeyword, setSystemSearchKeyword] = useState('');
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Mock数据
  const mockThemes: Theme[] = [
    {
      id: '1',
      code: 'default',
      name: '默认主题',
      primaryColor: '#1890ff',
      secondaryColor: '#52c41a',
      neutralColor: '#f0f0f0',
      warningColor: '#faad14',
      isDefault: true,
      createUser: 'admin',
      createTime: '2024-01-01 00:00:00',
      updateUser: 'admin',
      updateTime: '2024-01-01 00:00:00'
    },
    {
      id: '2',
      code: 'dark',
      name: '暗黑主题',
      primaryColor: '#177ddc',
      secondaryColor: '#47b881',
      neutralColor: '#1f1f1f',
      warningColor: '#d48806',
      isDefault: false,
      createUser: 'admin',
      createTime: '2024-01-02 00:00:00',
      updateUser: 'admin',
      updateTime: '2024-01-02 00:00:00'
    },
    {
      id: '3',
      code: 'light',
      name: '浅色主题',
      primaryColor: '#40a9ff',
      secondaryColor: '#73d13d',
      neutralColor: '#fafafa',
      warningColor: '#ffc53d',
      isDefault: false,
      createUser: 'admin',
      createTime: '2024-01-03 00:00:00',
      updateUser: 'admin',
      updateTime: '2024-01-03 00:00:00'
    }
  ];

  const mockSystemMappings: SystemThemeMapping[] = [
    {
      id: '1',
      sysCode: '支付系统',
      themeId: '1',
      themeCode: 'default',
      themeName: '默认主题',
      primaryColor: '#1890ff',
      secondaryColor: '#52c41a',
      neutralColor: '#f0f0f0',
      warningColor: '#faad14',
      inheritType: 1,
      createUser: 'admin',
      createTime: '2024-01-01 00:00:00',
      updateUser: 'admin',
      updateTime: '2024-01-01 00:00:00'
    },
    {
      id: '2',
      sysCode: '清算系统',
      themeId: '2',
      themeCode: 'dark',
      themeName: '暗黑主题',
      primaryColor: '#177ddc',
      secondaryColor: '#47b881',
      neutralColor: '#1f1f1f',
      warningColor: '#d48806',
      inheritType: 1,
      createUser: 'admin',
      createTime: '2024-01-02 00:00:00',
      updateUser: 'admin',
      updateTime: '2024-01-02 00:00:00'
    },
    {
      id: '3',
      sysCode: '账户系统',
      themeId: '1',
      themeCode: 'default',
      themeName: '默认主题',
      primaryColor: '#ff4d4f',
      secondaryColor: '#52c41a',
      neutralColor: '#f0f0f0',
      warningColor: '#faad14',
      inheritType: 2,
      createUser: 'admin',
      createTime: '2024-01-03 00:00:00',
      updateUser: 'admin',
      updateTime: '2024-01-03 00:00:00'
    }
  ];

  // 初始化数据
  useEffect(() => {
    // 模拟API加载
    setTimeout(() => {
      setThemes(mockThemes);
      setSystemMappings(mockSystemMappings);
      setIsLoading(false);
    }, 1000);
  }, []);

  // 显示消息
  const showMessage = (type: 'success' | 'error' | 'warning', content: string) => {
    const id = Date.now().toString();
    setMessages([...messages, { id, type, content }]);
    setTimeout(() => {
      setMessages(messages.filter(msg => msg.id !== id));
    }, 3000);
  };

  // 处理新增主题
  const handleAddTheme = () => {
    setCurrentTheme({
      id: '',
      code: '',
      name: '',
      primaryColor: '#1890ff',
      secondaryColor: '#52c41a',
      neutralColor: '#f0f0f0',
      warningColor: '#faad14',
      isDefault: false,
      createUser: 'admin',
      createTime: new Date().toISOString(),
      updateUser: 'admin',
      updateTime: new Date().toISOString()
    });
    setIsModalVisible(true);
  };

  // 处理编辑主题
  const handleEditTheme = (theme: Theme) => {
    setCurrentTheme({ ...theme });
    setIsModalVisible(true);
  };

  // 处理删除主题
  const handleDeleteTheme = (theme: Theme) => {
    setConfirmMessage(`确定要删除主题「${theme.name}」吗？`);
    setConfirmAction(() => {
      return () => {
        setThemes(themes.filter(t => t.id !== theme.id));
        showMessage('success', '主题删除成功');
      };
    });
    setIsConfirmModalVisible(true);
  };

  // 处理保存主题
  const handleSaveTheme = () => {
    if (!currentTheme) return;

    // 表单验证
    if (!currentTheme.code || !currentTheme.name) {
      showMessage('error', '主题编码和名称不能为空');
      return;
    }

    if (currentTheme.id) {
      // 更新主题
      setThemes(themes.map(t => t.id === currentTheme.id ? {
        ...currentTheme,
        updateTime: new Date().toISOString()
      } : t));
      showMessage('success', '主题更新成功');
    } else {
      // 新增主题
      const newTheme = {
        ...currentTheme,
        id: Date.now().toString(),
        createTime: new Date().toISOString(),
        updateTime: new Date().toISOString()
      };
      setThemes([...themes, newTheme]);
      showMessage('success', '主题创建成功');
    }

    setIsModalVisible(false);
    setCurrentTheme(null);
  };

  // 处理新增系统适配
  const handleAddSystemMapping = () => {
    setCurrentSystemMapping({
      id: '',
      sysCode: '',
      themeId: themes[0]?.id || '',
      themeCode: themes[0]?.code || '',
      themeName: themes[0]?.name || '',
      primaryColor: themes[0]?.primaryColor || '#1890ff',
      secondaryColor: themes[0]?.secondaryColor || '#52c41a',
      neutralColor: themes[0]?.neutralColor || '#f0f0f0',
      warningColor: themes[0]?.warningColor || '#faad14',
      inheritType: 1,
      createUser: 'admin',
      createTime: new Date().toISOString(),
      updateUser: 'admin',
      updateTime: new Date().toISOString()
    });
    setIsModalVisible(true);
  };

  // 处理编辑系统适配
  const handleEditSystemMapping = (mapping: SystemThemeMapping) => {
    setCurrentSystemMapping({ ...mapping });
    setIsModalVisible(true);
  };

  // 处理删除系统适配
  const handleDeleteSystemMapping = (mapping: SystemThemeMapping) => {
    setConfirmMessage(`确定要删除系统适配「${mapping.sysCode}」吗？`);
    setConfirmAction(() => {
      return () => {
        setSystemMappings(systemMappings.filter(m => m.id !== mapping.id));
        showMessage('success', '系统适配删除成功');
      };
    });
    setIsConfirmModalVisible(true);
  };

  // 处理保存系统适配
  const handleSaveSystemMapping = () => {
    if (!currentSystemMapping) return;

    // 表单验证
    if (!currentSystemMapping.sysCode || !currentSystemMapping.themeId) {
      showMessage('error', '子系统和主题不能为空');
      return;
    }

    if (currentSystemMapping.id) {
      // 更新系统适配
      setSystemMappings(systemMappings.map(m => m.id === currentSystemMapping.id ? {
        ...currentSystemMapping,
        updateTime: new Date().toISOString()
      } : m));
      showMessage('success', '系统适配更新成功');
    } else {
      // 新增系统适配
      const newMapping = {
        ...currentSystemMapping,
        id: Date.now().toString(),
        createTime: new Date().toISOString(),
        updateTime: new Date().toISOString()
      };
      setSystemMappings([...systemMappings, newMapping]);
      showMessage('success', '系统适配创建成功');
    }

    setIsModalVisible(false);
    setCurrentSystemMapping(null);
  };

  // 处理主题选择变化
  const handleThemeChange = (themeId: string) => {
    if (!currentSystemMapping) return;
    
    const selectedTheme = themes.find(t => t.id === themeId);
    if (selectedTheme) {
      setCurrentSystemMapping({
        ...currentSystemMapping,
        themeId: selectedTheme.id,
        themeCode: selectedTheme.code,
        themeName: selectedTheme.name,
        primaryColor: selectedTheme.primaryColor,
        secondaryColor: selectedTheme.secondaryColor,
        neutralColor: selectedTheme.neutralColor,
        warningColor: selectedTheme.warningColor
      });
    }
  };

  // 处理继承方式变化
  const handleInheritTypeChange = (inheritType: number) => {
    if (!currentSystemMapping) return;
    
    setCurrentSystemMapping({
      ...currentSystemMapping,
      inheritType
    });
  };

  // 过滤主题列表
  const filteredThemes = themes.filter(theme => 
    theme.code.toLowerCase().includes(searchKeyword.toLowerCase()) ||
    theme.name.toLowerCase().includes(searchKeyword.toLowerCase())
  );

  // 过滤系统适配列表
  const filteredSystemMappings = systemMappings.filter(mapping => 
    mapping.sysCode.toLowerCase().includes(systemSearchKeyword.toLowerCase()) ||
    mapping.themeName.toLowerCase().includes(systemSearchKeyword.toLowerCase())
  );

  return (
    <div className="theme-management-container">
      {/* 头部 */}
      <header className="header">
        <h1 className="header-title">主题配色管理系统</h1>
      </header>

      {/* 内容区域 */}
      <div className="content">
        {/* 标签页 */}
        <div style={{ marginBottom: '24px', borderBottom: '1px solid #f0f0f0' }}>
          <button 
            className={`btn ${activeTab === 'theme' ? 'btn-primary' : 'btn-default'}`}
            onClick={() => setActiveTab('theme')}
            style={{ marginRight: '12px', borderRadius: '4px 4px 0 0' }}
          >
            主题模板管理
          </button>
          <button 
            className={`btn ${activeTab === 'system' ? 'btn-primary' : 'btn-default'}`}
            onClick={() => setActiveTab('system')}
            style={{ borderRadius: '4px 4px 0 0' }}
          >
            业务系统适配配置
          </button>
        </div>

        {/* 主题模板管理 */}
        {activeTab === 'theme' && (
          <div className="card">
            <div className="action-bar">
              <button className="btn btn-primary" onClick={handleAddTheme}>
                新增主题
              </button>
              <input
                type="text"
                className="search-input"
                placeholder="搜索主题编码或名称"
                value={searchKeyword}
                onChange={(e) => setSearchKeyword(e.target.value)}
              />
            </div>

            {isLoading ? (
              <div className="loading">加载中...</div>
            ) : filteredThemes.length === 0 ? (
              <div className="empty-state">
                <div className="empty-state-icon">📱</div>
                <div className="empty-state-text">暂无主题</div>
                <div className="empty-state-description">点击「新增主题」按钮创建第一个主题</div>
              </div>
            ) : (
              <div className="table-container">
                <table className="table">
                  <thead>
                    <tr>
                      <th>主题编码</th>
                      <th>主题名称</th>
                      <th>主色调</th>
                      <th>辅色调</th>
                      <th>中性色</th>
                      <th>警告色</th>
                      <th>是否默认</th>
                      <th>操作</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredThemes.map(theme => (
                      <tr key={theme.id}>
                        <td>{theme.code}</td>
                        <td>{theme.name}</td>
                        <td>
                          <span className="color-block" style={{ backgroundColor: theme.primaryColor }} />
                          {theme.primaryColor}
                        </td>
                        <td>
                          <span className="color-block" style={{ backgroundColor: theme.secondaryColor }} />
                          {theme.secondaryColor}
                        </td>
                        <td>
                          <span className="color-block" style={{ backgroundColor: theme.neutralColor }} />
                          {theme.neutralColor}
                        </td>
                        <td>
                          <span className="color-block" style={{ backgroundColor: theme.warningColor }} />
                          {theme.warningColor}
                        </td>
                        <td>
                          {theme.isDefault ? (
                            <span className="tag tag-success">是</span>
                          ) : (
                            <span className="tag tag-default">否</span>
                          )}
                        </td>
                        <td>
                          <button 
                            className="btn btn-default" 
                            onClick={() => handleEditTheme(theme)}
                            style={{ marginRight: '8px' }}
                          >
                            编辑
                          </button>
                          <button 
                            className="btn btn-danger" 
                            onClick={() => handleDeleteTheme(theme)}
                            disabled={theme.isDefault}
                          >
                            删除
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* 业务系统适配配置 */}
        {activeTab === 'system' && (
          <div className="card">
            <div className="action-bar">
              <button className="btn btn-primary" onClick={handleAddSystemMapping}>
                新增适配
              </button>
              <input
                type="text"
                className="search-input"
                placeholder="搜索子系统或主题"
                value={systemSearchKeyword}
                onChange={(e) => setSystemSearchKeyword(e.target.value)}
              />
            </div>

            {isLoading ? (
              <div className="loading">加载中...</div>
            ) : filteredSystemMappings.length === 0 ? (
              <div className="empty-state">
                <div className="empty-state-icon">📱</div>
                <div className="empty-state-text">暂无系统适配</div>
                <div className="empty-state-description">点击「新增适配」按钮创建第一个系统适配</div>
              </div>
            ) : (
              <div className="table-container">
                <table className="table">
                  <thead>
                    <tr>
                      <th>子系统</th>
                      <th>主题编码</th>
                      <th>主题名称</th>
                      <th>继承模式</th>
                      <th>主色调</th>
                      <th>辅色调</th>
                      <th>中性色</th>
                      <th>警告色</th>
                      <th>操作</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredSystemMappings.map(mapping => (
                      <tr key={mapping.id}>
                        <td>{mapping.sysCode}</td>
                        <td>{mapping.themeCode}</td>
                        <td>{mapping.themeName}</td>
                        <td>
                          {mapping.inheritType === 1 ? (
                            <span className="tag tag-primary">继承主题色调</span>
                          ) : (
                            <span className="tag tag-warning">自定义</span>
                          )}
                        </td>
                        <td>
                          <span className="color-block" style={{ backgroundColor: mapping.primaryColor }} />
                          {mapping.primaryColor}
                        </td>
                        <td>
                          <span className="color-block" style={{ backgroundColor: mapping.secondaryColor }} />
                          {mapping.secondaryColor}
                        </td>
                        <td>
                          <span className="color-block" style={{ backgroundColor: mapping.neutralColor }} />
                          {mapping.neutralColor}
                        </td>
                        <td>
                          <span className="color-block" style={{ backgroundColor: mapping.warningColor }} />
                          {mapping.warningColor}
                        </td>
                        <td>
                          <button 
                            className="btn btn-default" 
                            onClick={() => handleEditSystemMapping(mapping)}
                            style={{ marginRight: '8px' }}
                          >
                            编辑
                          </button>
                          <button 
                            className="btn btn-danger" 
                            onClick={() => handleDeleteSystemMapping(mapping)}
                          >
                            删除
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* 主题编辑对话框 */}
        {isModalVisible && currentTheme && (
          <div className="modal">
            <div className="modal-content">
              <div className="modal-header">
                <h3 className="modal-title">{currentTheme.id ? '编辑主题' : '新增主题'}</h3>
                <button className="modal-close" onClick={() => setIsModalVisible(false)}>&times;</button>
              </div>
              <div className="modal-body">
                <div className="form-item">
                  <label className="form-label">主题编码</label>
                  <input
                    type="text"
                    className="form-control"
                    value={currentTheme.code}
                    onChange={(e) => setCurrentTheme({ ...currentTheme, code: e.target.value })}
                    placeholder="请输入主题编码"
                  />
                </div>
                <div className="form-item">
                  <label className="form-label">主题名称</label>
                  <input
                    type="text"
                    className="form-control"
                    value={currentTheme.name}
                    onChange={(e) => setCurrentTheme({ ...currentTheme, name: e.target.value })}
                    placeholder="请输入主题名称"
                  />
                </div>
                <div className="form-item">
                  <label className="form-label">主色调</label>
                  <ColorPicker
                    value={currentTheme.primaryColor}
                    onChange={(color) => setCurrentTheme({ ...currentTheme, primaryColor: color })}
                  />
                </div>
                <div className="form-item">
                  <label className="form-label">辅色调</label>
                  <ColorPicker
                    value={currentTheme.secondaryColor}
                    onChange={(color) => setCurrentTheme({ ...currentTheme, secondaryColor: color })}
                  />
                </div>
                <div className="form-item">
                  <label className="form-label">中性色</label>
                  <ColorPicker
                    value={currentTheme.neutralColor}
                    onChange={(color) => setCurrentTheme({ ...currentTheme, neutralColor: color })}
                  />
                </div>
                <div className="form-item">
                  <label className="form-label">警告色</label>
                  <ColorPicker
                    value={currentTheme.warningColor}
                    onChange={(color) => setCurrentTheme({ ...currentTheme, warningColor: color })}
                  />
                </div>
                <div className="form-item">
                  <label className="form-label">是否默认</label>
                  <div style={{ display: 'flex', alignItems: 'center' }}>
                    <input
                      type="checkbox"
                      checked={currentTheme.isDefault}
                      onChange={(e) => setCurrentTheme({ ...currentTheme, isDefault: e.target.checked })}
                      style={{ marginRight: '8px' }}
                    />
                    <span>设为默认主题</span>
                  </div>
                </div>
              </div>
              <div className="modal-footer">
                <button className="btn btn-default" onClick={() => setIsModalVisible(false)}>取消</button>
                <button className="btn btn-primary" onClick={handleSaveTheme}>保存</button>
              </div>
            </div>
          </div>
        )}

        {/* 系统适配编辑对话框 */}
        {isModalVisible && currentSystemMapping && !currentTheme && (
          <div className="modal">
            <div className="modal-content">
              <div className="modal-header">
                <h3 className="modal-title">{currentSystemMapping.id ? '编辑系统适配' : '新增系统适配'}</h3>
                <button className="modal-close" onClick={() => setIsModalVisible(false)}>&times;</button>
              </div>
              <div className="modal-body">
                <div className="form-item">
                  <label className="form-label">子系统</label>
                  <select
                    className="form-control"
                    value={currentSystemMapping.sysCode}
                    onChange={(e) => setCurrentSystemMapping({ ...currentSystemMapping, sysCode: e.target.value })}
                  >
                    <option value="">请选择子系统</option>
                    <option value="支付系统">支付系统</option>
                    <option value="清算系统">清算系统</option>
                    <option value="账户系统">账户系统</option>
                  </select>
                </div>
                <div className="form-item">
                  <label className="form-label">选择主题</label>
                  <select
                    className="form-control"
                    value={currentSystemMapping.themeId}
                    onChange={(e) => handleThemeChange(e.target.value)}
                  >
                    {themes.map(theme => (
                      <option key={theme.id} value={theme.id}>
                        {theme.name} ({theme.code})
                      </option>
                    ))}
                  </select>
                </div>
                <div className="form-item">
                  <label className="form-label">继承模式</label>
                  <select
                    className="form-control"
                    value={currentSystemMapping.inheritType}
                    onChange={(e) => handleInheritTypeChange(Number(e.target.value))}
                  >
                    <option value={1}>继承主题色调</option>
                    <option value={2}>自定义</option>
                  </select>
                </div>
                <div className="form-item">
                  <label className="form-label">主色调</label>
                  <ColorPicker
                    value={currentSystemMapping.primaryColor}
                    onChange={(color) => setCurrentSystemMapping({ ...currentSystemMapping, primaryColor: color })}
                    disabled={currentSystemMapping.inheritType === 1}
                  />
                </div>
                <div className="form-item">
                  <label className="form-label">辅色调</label>
                  <ColorPicker
                    value={currentSystemMapping.secondaryColor}
                    onChange={(color) => setCurrentSystemMapping({ ...currentSystemMapping, secondaryColor: color })}
                    disabled={currentSystemMapping.inheritType === 1}
                  />
                </div>
                <div className="form-item">
                  <label className="form-label">中性色</label>
                  <ColorPicker
                    value={currentSystemMapping.neutralColor}
                    onChange={(color) => setCurrentSystemMapping({ ...currentSystemMapping, neutralColor: color })}
                    disabled={currentSystemMapping.inheritType === 1}
                  />
                </div>
                <div className="form-item">
                  <label className="form-label">警告色</label>
                  <ColorPicker
                    value={currentSystemMapping.warningColor}
                    onChange={(color) => setCurrentSystemMapping({ ...currentSystemMapping, warningColor: color })}
                    disabled={currentSystemMapping.inheritType === 1}
                  />
                </div>
              </div>
              <div className="modal-footer">
                <button className="btn btn-default" onClick={() => setIsModalVisible(false)}>取消</button>
                <button className="btn btn-primary" onClick={handleSaveSystemMapping}>保存</button>
              </div>
            </div>
          </div>
        )}

        {/* 确认对话框 */}
        {isConfirmModalVisible && (
          <div className="modal">
            <div className="modal-content">
              <div className="modal-header">
                <h3 className="modal-title">确认操作</h3>
                <button className="modal-close" onClick={() => setIsConfirmModalVisible(false)}>&times;</button>
              </div>
              <div className="modal-body">
                <p>{confirmMessage}</p>
              </div>
              <div className="modal-footer">
                <button className="btn btn-default" onClick={() => setIsConfirmModalVisible(false)}>取消</button>
                <button className="btn btn-danger" onClick={() => {
                  confirmAction();
                  setIsConfirmModalVisible(false);
                }}>确认</button>
              </div>
            </div>
          </div>
        )}

        {/* 消息通知 */}
        {messages.map(message => (
          <div key={message.id} className={`message message-${message.type}`}>
            {message.content}
          </div>
        ))}
      </div>
    </div>
  );
};

export default ThemeManagement;