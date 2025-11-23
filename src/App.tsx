/**
 * BaseDocEditor 主应用
 */

import React, { useEffect } from 'react';
import { Layout, Select, Button, Toast, Typography, Divider } from '@douyinfe/semi-ui';
import { IconRefresh } from '@douyinfe/semi-icons';
import { useTableData } from './hooks/useTableData';
import { useChangeTracking } from './hooks/useChangeTracking';
import { useDocumentSync } from './hooks/useDocumentSync';
import { DocumentRenderer } from './components/DocumentRenderer';
import { SyncPanel } from './components/SyncPanel';
import { clearExpiredDrafts } from './utils/draftStorage';
import './App.css';

const { Header, Content, Footer } = Layout;
const { Title, Text } = Typography;

export default function App() {
  // 数据管理
  const {
    tables,
    currentTable,
    records,
    fields,
    loading,
    error,
    selectTable,
    reload
  } = useTableData();

  // 修改追踪
  const {
    changes,
    trackChange,
    undoChange,
    clearChanges,
    getPendingChanges,
    markAsSynced,
    changeCount,
    hasChanges
  } = useChangeTracking();

  // 同步管理
  const {
    syncing,
    syncResult,
    syncChanges,
    clearSyncResult
  } = useDocumentSync();

  // 清理过期草稿
  useEffect(() => {
    clearExpiredDrafts();
  }, []);

  // 处理字段编辑
  const handleFieldEdit = (
    recordId: string,
    fieldId: string,
    fieldName: string,
    oldValue: any,
    newValue: any
  ) => {
    // 检查值是否真的改变了
    if (JSON.stringify(oldValue) === JSON.stringify(newValue)) {
      return;
    }

    trackChange(recordId, fieldId, fieldName, oldValue, newValue);
    Toast.success(`已修改字段: ${fieldName}`);
  };

  // 处理同步
  const handleSync = async () => {
    if (!currentTable) {
      Toast.error('请先选择表格');
      return;
    }

    const pendingChanges = getPendingChanges();
    if (pendingChanges.length === 0) {
      Toast.warning('没有需要同步的修改');
      return;
    }

    const success = await syncChanges(currentTable, pendingChanges);
    
    if (success) {
      // 标记所有修改为已同步
      pendingChanges.forEach(change => {
        const key = `${change.recordId}:${change.fieldId}`;
        markAsSynced(key);
      });
      
      Toast.success('同步成功！');
      
      // 清空修改记录
      setTimeout(() => {
        clearChanges();
        clearSyncResult();
        reload(); // 重新加载表格数据
      }, 2000);
    }
  };

  // 处理撤销
  const handleUndo = (key: string) => {
    undoChange(key);
    Toast.info('已撤销修改');
  };

  // 处理清空
  const handleClear = () => {
    clearChanges();
  };

  // 错误处理
  useEffect(() => {
    if (error) {
      Toast.error(error);
    }
  }, [error]);

  return (
    <Layout className="app-layout">
      <Header className="app-header">
        <div className="header-content">
          <div className="header-left">
            <Title heading={4} style={{ margin: 0 }}>
              📝 BaseDocEditor
            </Title>
            <Text type="tertiary" size="small">文档化编辑器</Text>
          </div>
          <div className="header-right">
            <Select
              placeholder="选择表格"
              style={{ width: 200 }}
              value={currentTable ? tables.find(t => t.id)?.id : undefined}
              onChange={(value) => selectTable(value as string)}
              loading={loading}
            >
              {tables.map(table => (
                <Select.Option key={table.id} value={table.id}>
                  {table.name}
                </Select.Option>
              ))}
            </Select>
            <Button
              icon={<IconRefresh />}
              onClick={reload}
              loading={loading}
              disabled={!currentTable}
            >
              刷新
            </Button>
          </div>
        </div>
        {hasChanges && (
          <div className="header-badge">
            <Text type="warning" strong>有 {changeCount} 个未同步的修改</Text>
          </div>
        )}
      </Header>

      <Content className="app-content">
        <div className="content-main">
          <DocumentRenderer
            records={records}
            fields={fields}
            changes={changes}
            loading={loading}
            onFieldEdit={handleFieldEdit}
          />
        </div>

        {hasChanges && (
          <div className="content-sidebar">
            <SyncPanel
              changes={getPendingChanges()}
              syncing={syncing}
              syncResult={syncResult}
              onSync={handleSync}
              onUndo={handleUndo}
              onClear={handleClear}
            />
          </div>
        )}
      </Content>

      <Footer className="app-footer">
        <Text type="tertiary" size="small">
          BaseDocEditor v1.0.0 | 将多维表格数据渲染为可编辑文档
        </Text>
      </Footer>
    </Layout>
  );
}
