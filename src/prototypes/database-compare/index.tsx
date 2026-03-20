/**
 * @name 库表对比功能
 * @mode axure
 *
 * 参考资料：
 * - /rules/development-standards.md
 * - /skills/axure-export-workflow/SKILL.md
 * - /rules/axure-api-guide.md
 */
import React, { useState, useCallback, useImperativeHandle, forwardRef } from 'react';
import './style.css';
import type {
  KeyDesc,
  DataDesc,
  ConfigItem,
  Action,
  EventItem,
  AxureProps,
  AxureHandle
} from '../../common/axure-types';
import { createEventEmitter } from '../../common/axure-types';

// 类型定义
interface DatabaseItem {
  id: string;
  name: string;
  type: 'logical' | 'physical';
  parentId?: string;
}

interface CompareResult {
  id: string;
  tableName: string;
  fieldName: string;
  diffType: string;
  logicalValue: string;
  physicalValue: string;
  processStatus: '已修复' | '未修复' | '已忽略';
  selected: boolean;
}

// Axure API 常量定义
const EVENT_LIST: EventItem[] = [
  { name: 'onCompare', desc: '执行对比时触发' },
  { name: 'onExport', desc: '导出修复脚本时触发' },
  { name: 'onFix', desc: '执行修复时触发，传递修复项ID' },
  { name: 'onIgnore', desc: '执行忽略时触发，传递忽略项ID' },
  { name: 'onNextStep', desc: '点击下一步时触发' }
];

const ACTION_LIST: Action[] = [
  { name: 'compare', desc: '执行库表对比' },
  { name: 'exportFixScript', desc: '导出修复脚本' },
  { name: 'fixItem', desc: '修复指定差异项，参数格式：JSON 字符串 {"id": "差异项ID"}', params: 'JSON string' },
  { name: 'ignoreItem', desc: '忽略指定差异项，参数格式：JSON 字符串 {"id": "差异项ID"}', params: 'JSON string' },
  { name: 'nextStep', desc: '执行下一步操作' },
  { name: 'resetFilters', desc: '重置筛选条件' }
];

const VAR_LIST: KeyDesc[] = [
  { name: 'selected_physical_db', desc: '当前选中的物理库ID' },
  { name: 'total_results', desc: '总结果数' },
  { name: 'unfixed_count', desc: '未修复的差异项数量' },
  { name: 'is_loading', desc: '是否正在加载' },
  { name: 'current_page', desc: '当前页码' }
];

const CONFIG_LIST: ConfigItem[] = [
  {
    type: 'input',
    attributeId: 'compareButtonText',
    displayName: '对比按钮文字',
    info: '对比按钮显示的文字',
    initialValue: '对比'
  },
  {
    type: 'input',
    attributeId: 'exportButtonText',
    displayName: '导出按钮文字',
    info: '导出修复脚本按钮显示的文字',
    initialValue: '导出修复脚本'
  },
  {
    type: 'inputNumber',
    attributeId: 'defaultPageSize',
    displayName: '默认每页条数',
    info: '表格默认每页显示的条数',
    initialValue: 10,
    min: 5,
    max: 50
  },
  {
    type: 'switch',
    attributeId: 'autoExpandNodes',
    displayName: '自动展开节点',
    info: '是否自动展开左侧目录节点',
    initialValue: true
  }
];

const DATA_LIST: DataDesc[] = [
  {
    name: 'compareResults',
    desc: '对比结果数据',
    keys: [
      { name: 'id', desc: '差异项ID' },
      { name: 'tableName', desc: '表名' },
      { name: 'fieldName', desc: '字段名' },
      { name: 'diffType', desc: '差异类型↑' },
      { name: 'logicalValue', desc: '逻辑库值集' },
      { name: 'physicalValue', desc: '物理库值集' },
      { name: 'processStatus', desc: '处理情况' },
      { name: 'selected', desc: '是否选中' }
    ]
  },
  {
    name: 'operationLogs',
    desc: '操作日志数据',
    keys: [
      { name: 'id', desc: '日志ID' },
      { name: 'tableName', desc: '表名' },
      { name: 'fieldName', desc: '字段名' },
      { name: 'diffInfo', desc: '差异信息' },
      { name: 'logicalValue', desc: '逻辑库值集' },
      { name: 'physicalValue', desc: '物理库值集' },
      { name: 'processStatus', desc: '处理情况' },
      { name: 'processor', desc: '处理人' },
      { name: 'processTime', desc: '处理时间' }
    ]
  }
];

const Component = forwardRef<AxureHandle, AxureProps>(function Component(innerProps, ref) {
  const configSource = innerProps && innerProps.config ? innerProps.config : {};
  const dataSource = innerProps && innerProps.data ? innerProps.data : {};
  const emitEvent = createEventEmitter(innerProps.onEvent);
  
  // 从配置获取值
  const compareButtonText = typeof configSource.compareButtonText === 'string' && configSource.compareButtonText
    ? configSource.compareButtonText
    : '对比';
  const exportButtonText = typeof configSource.exportButtonText === 'string' && configSource.exportButtonText
    ? configSource.exportButtonText
    : '导出修复脚本';
  const defaultPageSize = typeof configSource.defaultPageSize === 'number' && configSource.defaultPageSize
    ? configSource.defaultPageSize
    : 10;
  const autoExpandNodes = typeof configSource.autoExpandNodes === 'boolean'
    ? configSource.autoExpandNodes
    : true;
  // 状态管理
  const [expandedNodes, setExpandedNodes] = useState<string[]>(autoExpandNodes ? ['PT', 'BUDGET', 'PAY', 'PT-frame'] : []);
  const [selectedPhysicalDb, setSelectedPhysicalDb] = useState<string>('PT-frame-25');
  const [searchKeyword, setSearchKeyword] = useState<string>('');
  const [selectedDiffTypes, setSelectedDiffTypes] = useState<string[]>([]);
  const [showDiffTypeDropdown, setShowDiffTypeDropdown] = useState<boolean>(false);
  const [diffTypeSearch, setDiffTypeSearch] = useState<string>('');
  
  // 差异类型↑选项
  const diffTypeOptions = [
    '无差异',
    '字段缺失',
    '格式不一致',
    '长度不一致',
    '多余字段',
    '必录属性不一致',
    '默认值不一致',
    '主键属性不一致'
  ];
  
  // 过滤差异类型↑选项
  const filteredDiffTypeOptions = diffTypeOptions.filter(option => 
    option.toLowerCase().includes(diffTypeSearch.toLowerCase())
  );
  
  // 从数据源获取对比结果，或使用默认数据
  const [compareResults, setCompareResults] = useState<CompareResult[]>(
    Array.isArray(dataSource.compareResults) ? dataSource.compareResults : [
      {
        id: '1',
        tableName: 'user_info',
        fieldName: 'email',
        diffType: '字段缺失',
        logicalValue: 'email: varchar(255)',
        physicalValue: '',
        processStatus: '未修复',
        selected: false
      },
      {
        id: '2',
        tableName: 'product_info',
        fieldName: 'price',
        diffType: '格式不一致',
        logicalValue: 'price: decimal(10,2)',
        physicalValue: 'price: varchar(20)',
        processStatus: '未修复',
        selected: false
      },
      {
        id: '3',
        tableName: 'order_info',
        fieldName: 'order_no',
        diffType: '长度不一致',
        logicalValue: 'order_no: varchar(32)',
        physicalValue: 'order_no: varchar(20)',
        processStatus: '已修复',
        selected: false
      },
      {
        id: '4',
        tableName: 'customer_info',
        fieldName: 'address',
        diffType: '多余字段',
        logicalValue: '',
        physicalValue: 'address: varchar(255)',
        processStatus: '已忽略',
        selected: false
      },
      {
        id: '5',
        tableName: 'inventory_info',
        fieldName: 'id',
        diffType: '无差异',
        logicalValue: 'id: int',
        physicalValue: 'id: int',
        processStatus: '未修复',
        selected: false
      },
      {
        id: '6',
        tableName: 'inventory_info',
        fieldName: 'product_id',
        diffType: '无差异',
        logicalValue: 'product_id: int',
        physicalValue: 'product_id: int',
        processStatus: '未修复',
        selected: false
      },
      {
        id: '7',
        tableName: 'inventory_info',
        fieldName: 'quantity',
        diffType: '无差异',
        logicalValue: 'quantity: int',
        physicalValue: 'quantity: int',
        processStatus: '未修复',
        selected: false
      }
    ]
  );
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [pageSize, setPageSize] = useState<number>(defaultPageSize);
  const [sortField, setSortField] = useState<string>('');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('asc');
  const [showOperationLogModal, setShowOperationLogModal] = useState<boolean>(false);
  const [showItemOperationLogModal, setShowItemOperationLogModal] = useState<boolean>(false);
  const [selectedItemId, setSelectedItemId] = useState<string>('');
  
  // 从数据源获取操作日志，或使用默认数据
  const [operationLogs, setOperationLogs] = useState<any[]>(
    Array.isArray(dataSource.operationLogs) ? dataSource.operationLogs : [
      {
        id: '1',
        tableName: 'order_info',
        fieldName: 'order_no',
        diffInfo: '长度不一致',
        logicalValue: 'order_no: varchar(32)',
        physicalValue: 'order_no: varchar(20)',
        processStatus: '已修复',
        processor: 'admin',
        processTime: '2026-03-19 10:00:00'
      },
      {
        id: '2',
        tableName: 'customer_info',
        fieldName: 'address',
        diffInfo: '多余字段',
        logicalValue: '',
        physicalValue: 'address: varchar(255)',
        processStatus: '已忽略',
        processor: 'admin',
        processTime: '2026-03-19 09:30:00'
      }
    ]
  );
  const [logCurrentPage, setLogCurrentPage] = useState<number>(1);
  const [logPageSize, setLogPageSize] = useState<number>(5);

  // 数据库结构
  const databaseStructure: DatabaseItem[] = [
    // 第一层：业务域
    { id: 'PT', name: 'PT 平台', type: 'logical' },
    { id: 'BUDGET', name: 'BUDGET 预算', type: 'logical' },
    { id: 'PAY', name: 'PAY 执行', type: 'logical' },
    
    // 第二层：逻辑库（PT 平台下）
    { id: 'PT-frame', name: 'frame 框架', type: 'logical', parentId: 'PT' },
    { id: 'PT-element', name: 'element 要素', type: 'logical', parentId: 'PT' },
    { id: 'PT-workflow', name: 'workflow 工作流', type: 'logical', parentId: 'PT' },
    
    // 第二层：逻辑库（BUDGET 预算下）
    { id: 'BUDGET-account', name: 'account 账户', type: 'logical', parentId: 'BUDGET' },
    { id: 'BUDGET-basic', name: 'basic 基础信息', type: 'logical', parentId: 'BUDGET' },
    { id: 'BUDGET-pm', name: 'pm 项目库', type: 'logical', parentId: 'BUDGET' },
    { id: 'BUDGET-quota', name: 'quota 指标', type: 'logical', parentId: 'BUDGET' },
    
    // 第二层：逻辑库（PAY 执行下）
    { id: 'PAY-pay', name: 'pay 支付', type: 'logical', parentId: 'PAY' },
    { id: 'PAY-plan', name: 'plan 用款计划', type: 'logical', parentId: 'PAY' },
    { id: 'PAY-income', name: 'income 收入', type: 'logical', parentId: 'PAY' },
    
    // 第三层：物理库（frame 框架下）
    { id: 'PT-frame-25', name: 'frame25 25年平台库', type: 'physical', parentId: 'PT-frame' },
    { id: 'PT-frame-26', name: 'frame26 26年平台库', type: 'physical', parentId: 'PT-frame' },
    { id: 'PT-frame-frs', name: 'frs 附件库', type: 'physical', parentId: 'PT-frame' }
  ];

  // 处理节点展开/折叠
  const handleNodeToggle = (nodeId: string) => {
    setExpandedNodes(prev => 
      prev.includes(nodeId) 
        ? prev.filter(id => id !== nodeId) 
        : [...prev, nodeId]
    );
  };

  // 处理物理库选择
  const handlePhysicalDbSelect = (dbId: string) => {
    setSelectedPhysicalDb(dbId);
  };

  // 处理对比按钮点击
  const handleCompare = () => {
    setIsLoading(true);
    setTimeout(() => {
      setIsLoading(false);
      alert('对比完成');
      emitEvent('onCompare', JSON.stringify({ selectedDb: selectedPhysicalDb }));
    }, 1500);
  };

  // 处理操作日志按钮点击
  const handleOperationLog = () => {
    setShowOperationLogModal(true);
  };

  // 处理导出修复脚本按钮点击
  const handleExport = () => {
    setIsLoading(true);
    setTimeout(() => {
      setIsLoading(false);
      alert('修复脚本导出成功');
      emitEvent('onExport', JSON.stringify({ selectedDb: selectedPhysicalDb }));
    }, 1000);
  };

  // 处理复选框选择
  const handleCheckboxChange = (id: string) => {
    setCompareResults(prev => 
      prev.map(item => 
        item.id === id ? { ...item, selected: !item.selected } : item
      )
    );
  };

  // 处理修复按钮点击
  const handleFix = (id: string) => {
    alert(`修复表: ${compareResults.find(item => item.id === id)?.tableName}`);
    emitEvent('onFix', JSON.stringify({ id }));
  };

  // 处理导出修复脚本按钮点击
  const handleExportFixScript = (id: string) => {
    alert(`导出修复脚本: ${compareResults.find(item => item.id === id)?.tableName}`);
  };

  // 处理忽略按钮点击
  const handleIgnore = (id: string) => {
    alert(`忽略差异: ${compareResults.find(item => item.id === id)?.tableName}`);
    emitEvent('onIgnore', JSON.stringify({ id }));
  };

  // 处理操作日志按钮点击（列表项）
  const handleItemOperationLog = (id: string) => {
    setSelectedItemId(id);
    setShowItemOperationLogModal(true);
  };

  // 处理下一步按钮点击
  const handleNextStep = () => {
    // 检查是否存在未修复的数据
    const hasUnfixedData = compareResults.some(item => item.processStatus === '未修复');
    
    if (hasUnfixedData) {
      alert('当前物理库还存在未修复数据，无法进行下一步');
    } else {
      // 执行下一步操作
      alert('可以进行下一步操作');
      emitEvent('onNextStep', JSON.stringify({ selectedDb: selectedPhysicalDb }));
    }
  };

  // 过滤结果
  const filteredResults = compareResults.filter(item => {
    const matchesKeyword = item.tableName.toLowerCase().includes(searchKeyword.toLowerCase());
    const matchesDiffType = selectedDiffTypes.length > 0 ? selectedDiffTypes.includes(item.diffType) : true;
    return matchesKeyword && matchesDiffType;
  });

  // 排序结果
  const sortedResults = [...filteredResults].sort((a, b) => {
    if (!sortField) return 0;
    
    let aValue = a[sortField as keyof CompareResult];
    let bValue = b[sortField as keyof CompareResult];
    
    // 确保值是字符串类型以便比较
    aValue = typeof aValue === 'string' ? aValue : String(aValue);
    bValue = typeof bValue === 'string' ? bValue : String(bValue);
    
    if (aValue < bValue) {
      return sortDirection === 'asc' ? -1 : 1;
    }
    if (aValue > bValue) {
      return sortDirection === 'asc' ? 1 : -1;
    }
    return 0;
  });

  // 处理排序
  const handleSort = (field: string) => {
    if (sortField === field) {
      // 如果点击的是当前排序字段，则切换排序方向
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      // 如果点击的是新字段，则设置为升序
      setSortField(field);
      setSortDirection('asc');
    }
  };

  // 分页处理
  const totalItems = sortedResults.length;
  const totalPages = Math.ceil(totalItems / pageSize);
  const startIndex = (currentPage - 1) * pageSize;
  const endIndex = startIndex + pageSize;
  const paginatedResults = sortedResults.slice(startIndex, endIndex);

  // 分页操作
  const handlePageChange = (page: number) => {
    setCurrentPage(page);
  };

  const handlePageSizeChange = (size: number) => {
    setPageSize(size);
    setCurrentPage(1);
  };

  // 渲染左侧目录结构
  const renderDatabaseStructure = () => {
    const renderNode = (node: DatabaseItem, level: number = 0) => {
      const isExpanded = expandedNodes.includes(node.id);
      const hasChildren = databaseStructure.some(child => child.parentId === node.id);
      const isSelected = selectedPhysicalDb === node.id;

      return (
        <div key={node.id} style={{ marginLeft: `${level * 20}px` }}>
          <div 
            className={`node ${node.type} ${isSelected ? 'selected' : ''}`}
            onClick={() => {
              if (hasChildren) {
                handleNodeToggle(node.id);
              } else if (node.type === 'physical') {
                handlePhysicalDbSelect(node.id);
              }
            }}
          >
            {hasChildren && (
              <span className={`expand-icon ${isExpanded ? 'expanded' : ''}`}>
                {isExpanded ? '▼' : '▶'}
              </span>
            )}

            <span className="node-name">{node.name}</span>
          </div>
          {hasChildren && isExpanded && (
            <div className="children">
              {databaseStructure
                .filter(child => child.parentId === node.id)
                .map(child => renderNode(child, level + 1))}
            </div>
          )}
        </div>
      );
    };

    return (
      <div className="database-structure">
        <h3>数据库结构</h3>
        <div className="structure-tree">
          {databaseStructure
            .filter(node => !node.parentId)
            .map(node => renderNode(node))}
        </div>
      </div>
    );
  };

  // 暴露给 Axure 的方法
  useImperativeHandle(ref, () => ({
    getVar: (name: string) => {
      const vars: Record<string, any> = {
        selected_physical_db: selectedPhysicalDb,
        total_results: totalItems,
        unfixed_count: compareResults.filter(item => item.processStatus === '未修复').length,
        is_loading: isLoading,
        current_page: currentPage
      };
      return vars[name];
    },
    fireAction: (name: string, params?: any) => {
      switch (name) {
        case 'compare':
          handleCompare();
          break;
        case 'exportFixScript':
          handleExport();
          break;
        case 'fixItem':
          if (params && params.id) {
            handleFix(params.id);
          }
          break;
        case 'ignoreItem':
          if (params && params.id) {
            handleIgnore(params.id);
          }
          break;
        case 'nextStep':
          handleNextStep();
          break;
        case 'resetFilters':
          setSearchKeyword('');
          setSelectedDiffTypes([]);
          break;
        default:
          console.warn('未知的动作类型:', name);
      }
    },
    eventList: EVENT_LIST,
    actionList: ACTION_LIST,
    varList: VAR_LIST,
    configList: CONFIG_LIST,
    dataList: DATA_LIST
  }));

  return (
    <div className="database-compare">
      <div className="header">
        <h1>逻辑库与物理库对比</h1>
      </div>
      
      <div className="main-content">
        {/* 左侧目录结构 */}
        <div className="left-panel">
          {renderDatabaseStructure()}
        </div>
        
        {/* 右侧对比结果 */}
        <div className="right-panel">
          <div className="panel-header">
            <div className="action-buttons">
              <button className="btn btn-primary" onClick={handleCompare} disabled={isLoading}>
                {isLoading ? '对比中...' : compareButtonText}
              </button>
              <button className="btn btn-default" onClick={handleOperationLog}>
                操作日志
              </button>
              <button className="btn btn-default" onClick={handleExport} disabled={isLoading}>
                {isLoading ? '导出中...' : exportButtonText}
              </button>
              <button className="btn btn-next" onClick={handleNextStep}>
                下一步
              </button>
            </div>
          </div>
          
          <div className="search-filters">
            <div className="filter-item">
              <label>表名：</label>
              <input 
                type="text" 
                className="form-control" 
                placeholder="请输入表名（支持模糊查询）" 
                value={searchKeyword}
                onChange={(e) => setSearchKeyword(e.target.value)}
              />
            </div>
            <div className="filter-item">
              <label>差异类型↑：</label>
              <div className="multi-select-container">
                <div className="multi-select">
                  <div className="multi-select-value" onClick={() => setShowDiffTypeDropdown(!showDiffTypeDropdown)}>
                    {selectedDiffTypes.length > 0 ? 
                      `${selectedDiffTypes.length} 个已选择` : 
                      '请选择'}
                    <span className={`multi-select-arrow ${showDiffTypeDropdown ? 'open' : ''}`}>▼</span>
                  </div>
                  {showDiffTypeDropdown && (
                    <div className="multi-select-dropdown">
                      <div className="multi-select-header">
                        <input 
                          type="text" 
                          className="form-control" 
                          placeholder="搜索差异类型↑" 
                          value={diffTypeSearch} 
                          onChange={(e) => setDiffTypeSearch(e.target.value)}
                        />
                      </div>
                      <div className="multi-select-options">
                        {filteredDiffTypeOptions.map(option => (
                          <div key={option} className="multi-select-option">
                            <input
                              type="checkbox"
                              id={`diff-type-${option}`}
                              value={option}
                              checked={selectedDiffTypes.includes(option)}
                              onChange={(e) => {
                                if (e.target.checked) {
                                  setSelectedDiffTypes(prev => [...prev, option]);
                                } else {
                                  setSelectedDiffTypes(prev => prev.filter(item => item !== option));
                                }
                              }}
                            />
                            <label htmlFor={`diff-type-${option}`}>{option}</label>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
            <div className="filter-actions">
              <button className="btn btn-primary" onClick={handleCompare} disabled={isLoading}>
                {isLoading ? '查询中...' : '查询'}
              </button>
              <button className="btn btn-default" onClick={() => {
                setSearchKeyword('');
                setSelectedDiffTypes([]);
              }}>
                重置
              </button>
            </div>
          </div>
          
          <div className="results-table">
            <table className="data-table">
              <thead>
                <tr>
                  <th>序号</th>
                  <th>
                    <input 
                      type="checkbox" 
                      onChange={(e) => {
                        const checked = e.target.checked;
                        setCompareResults(prev => 
                          prev.map(item => ({ ...item, selected: checked }))
                        );
                      }}
                    />
                  </th>
                  <th className="sortable" onClick={() => handleSort('tableName')}>
                    表名
                    {sortField === 'tableName' && (
                      <span className="sort-indicator">
                        {sortDirection === 'asc' ? '↑' : '↓'}
                      </span>
                    )}
                  </th>
                  <th className="sortable" onClick={() => handleSort('fieldName')}>
                    字段名
                    {sortField === 'fieldName' && (
                      <span className="sort-indicator">
                        {sortDirection === 'asc' ? '↑' : '↓'}
                      </span>
                    )}
                  </th>
                  <th className="sortable" onClick={() => handleSort('diffType')}>
                    差异类型↑
                    {sortField === 'diffType' && (
                      <span className="sort-indicator">
                        {sortDirection === 'asc' ? '↑' : '↓'}
                      </span>
                    )}
                  </th>
                  <th className="sortable" onClick={() => handleSort('logicalValue')}>
                    逻辑库值集
                    {sortField === 'logicalValue' && (
                      <span className="sort-indicator">
                        {sortDirection === 'asc' ? '↑' : '↓'}
                      </span>
                    )}
                  </th>
                  <th className="sortable" onClick={() => handleSort('physicalValue')}>
                    物理库值集
                    {sortField === 'physicalValue' && (
                      <span className="sort-indicator">
                        {sortDirection === 'asc' ? '↑' : '↓'}
                      </span>
                    )}
                  </th>
                  <th className="sortable" onClick={() => handleSort('processStatus')}>
                    处理情况
                    {sortField === 'processStatus' && (
                      <span className="sort-indicator">
                        {sortDirection === 'asc' ? '↑' : '↓'}
                      </span>
                    )}
                  </th>
                  <th>操作</th>
                </tr>
              </thead>
              <tbody>
                {paginatedResults.map((item, index) => (
                  <tr key={item.id} className={item.selected ? 'selected' : ''}>
                    <td>{startIndex + index + 1}</td>
                    <td>
                      <input 
                        type="checkbox" 
                        checked={item.selected}
                        onChange={() => handleCheckboxChange(item.id)}
                      />
                    </td>
                    <td>{item.tableName}</td>
                    <td>{item.fieldName}</td>
                    <td>
                      <span className={`diff-type ${item.diffType}`}>
                        {item.diffType}
                      </span>
                    </td>
                    <td>{item.logicalValue}</td>
                    <td>{item.physicalValue}</td>
                    <td>
                      <span className={`process-status ${item.processStatus}`}>
                        {item.processStatus}
                      </span>
                    </td>
                    <td>
                      <div className="action-buttons">
                        {item.diffType !== '无差异' && (
                          <>
                            <button className="btn btn-sm" onClick={() => handleFix(item.id)}>
                              修复
                            </button>
                            <button className="btn btn-sm" onClick={() => handleExportFixScript(item.id)}>
                              导出修复脚本
                            </button>
                            <button className="btn btn-sm" onClick={() => handleIgnore(item.id)}>
                              忽略
                            </button>
                          </>
                        )}
                        <button className="btn btn-sm" onClick={() => handleItemOperationLog(item.id)}>
                          操作日志
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            
            {/* 分页 */}
            <div className="pagination">
              <div className="pagination-info">
                共 {totalItems} 条记录，第 {currentPage} / {totalPages} 页
              </div>
              <div className="pagination-controls">
                <button 
                  className="btn btn-sm" 
                  onClick={() => handlePageChange(1)}
                  disabled={currentPage === 1}
                >
                  首页
                </button>
                <button 
                  className="btn btn-sm" 
                  onClick={() => handlePageChange(currentPage - 1)}
                  disabled={currentPage === 1}
                >
                  上一页
                </button>
                <button 
                  className="btn btn-sm" 
                  onClick={() => handlePageChange(currentPage + 1)}
                  disabled={currentPage === totalPages}
                >
                  下一页
                </button>
                <button 
                  className="btn btn-sm" 
                  onClick={() => handlePageChange(totalPages)}
                  disabled={currentPage === totalPages}
                >
                  末页
                </button>
                <select 
                  className="form-control" 
                  value={pageSize}
                  onChange={(e) => handlePageSizeChange(Number(e.target.value))}
                >
                  <option value={5}>5条/页</option>
                  <option value={10}>10条/页</option>
                  <option value={20}>20条/页</option>
                  <option value={50}>50条/页</option>
                </select>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 操作日志弹框（按钮区点击） */}
      {showOperationLogModal && (
        <div className="modal-overlay">
          <div className="modal modal-lg">
            <div className="modal-header">
              <h3>操作日志</h3>
              <button className="modal-close" onClick={() => setShowOperationLogModal(false)}>×</button>
            </div>
            <div className="modal-body">
              <div className="search-filters search-filters-two-row">
                <div className="filter-row">
                  <div className="filter-item">
                    <label>表名：</label>
                    <input type="text" className="form-control" placeholder="请输入表名" />
                  </div>
                  <div className="filter-item">
                    <label>字段：</label>
                    <input type="text" className="form-control" placeholder="请输入字段名" />
                  </div>
                  <div className="filter-actions">
                    <button className="btn btn-primary">导出</button>
                    <button className="btn btn-default">查询</button>
                    <button className="btn btn-default">重置</button>
                  </div>
                </div>
                <div className="filter-row">
                  <div className="filter-item">
                    <label>差异信息：</label>
                    <select className="form-control">
                      <option value="">全部</option>
                      <option value="字段缺失">字段缺失</option>
                      <option value="格式不一致">格式不一致</option>
                      <option value="长度不一致">长度不一致</option>
                      <option value="多余字段">多余字段</option>
                      <option value="必录属性不一致">必录属性不一致</option>
                      <option value="默认值不一致">默认值不一致</option>
                      <option value="主键属性不一致">主键属性不一致</option>
                    </select>
                  </div>
                  <div className="filter-item">
                    <label>处理人：</label>
                    <input type="text" className="form-control" placeholder="请输入处理人" />
                  </div>
                </div>
              </div>
              
              <div className="results-table">
                <table className="data-table log-table">
                  <thead>
                    <tr>
                      <th>序号</th>
                      <th>表名</th>
                      <th>字段</th>
                      <th>差异信息</th>
                      <th>逻辑库值集</th>
                      <th>物理库值集</th>
                      <th>处理情况</th>
                      <th>处理人</th>
                      <th>处理时间</th>
                    </tr>
                  </thead>
                  <tbody>
                    {operationLogs.map((log, index) => (
                      <tr key={log.id}>
                        <td>{index + 1}</td>
                        <td>{log.tableName}</td>
                        <td>{log.fieldName}</td>
                        <td>{log.diffInfo}</td>
                        <td>{log.logicalValue}</td>
                        <td>{log.physicalValue}</td>
                        <td>
                          <span className={`process-status ${log.processStatus}`}>
                            {log.processStatus}
                          </span>
                        </td>
                        <td>{log.processor}</td>
                        <td>{log.processTime}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                
                {/* 分页 */}
                <div className="pagination">
                  <div className="pagination-info">
                    共 {operationLogs.length} 条记录，第 {logCurrentPage} / {Math.ceil(operationLogs.length / logPageSize)} 页
                  </div>
                  <div className="pagination-controls">
                    <button className="btn btn-sm">首页</button>
                    <button className="btn btn-sm">上一页</button>
                    <button className="btn btn-sm">下一页</button>
                    <button className="btn btn-sm">末页</button>
                    <select className="form-control">
                      <option>5条/页</option>
                      <option>10条/页</option>
                      <option>20条/页</option>
                    </select>
                  </div>
                </div>
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-default" onClick={() => setShowOperationLogModal(false)}>关闭</button>
            </div>
          </div>
        </div>
      )}

      {/* 操作日志弹框（列表项点击） */}
      {showItemOperationLogModal && (
        <div className="modal-overlay">
          <div className="modal modal-lg">
            <div className="modal-header">
              <h3>操作日志</h3>
              <button className="modal-close" onClick={() => setShowItemOperationLogModal(false)}>×</button>
            </div>
            <div className="modal-body">
              <div className="results-table">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>序号</th>
                      <th>表名</th>
                      <th>字段</th>
                      <th>差异信息</th>
                      <th>逻辑库值集</th>
                      <th>物理库值集</th>
                      <th>处理情况</th>
                      <th>处理人</th>
                      <th>处理时间</th>
                    </tr>
                  </thead>
                  <tbody>
                    {operationLogs.map((log, index) => (
                      <tr key={log.id}>
                        <td>{index + 1}</td>
                        <td>{log.tableName}</td>
                        <td>{log.fieldName}</td>
                        <td>{log.diffInfo}</td>
                        <td>{log.logicalValue}</td>
                        <td>{log.physicalValue}</td>
                        <td>
                          <span className={`process-status ${log.processStatus}`}>
                            {log.processStatus}
                          </span>
                        </td>
                        <td>{log.processor}</td>
                        <td>{log.processTime}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-primary">导出</button>
              <button className="btn btn-default" onClick={() => setShowItemOperationLogModal(false)}>关闭</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
});

export default Component;