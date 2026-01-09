'use client';

import React, { useState, useEffect, useRef } from 'react';
import { Table, Checkbox, Button, Space } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { UserResponse } from '@/lib/services/user';

interface UsersTableProps {
  users: UserResponse[];
  loading?: boolean;
}

const UsersTable: React.FC<UsersTableProps> = ({ users, loading = false }) => {
  const [selectedRowKeys, setSelectedRowKeys] = useState<React.Key[]>([]);
  const [selectAll, setSelectAll] = useState(false);
  const [tableHeight, setTableHeight] = useState(600);
  const tableContainerRef = useRef<HTMLDivElement>(null);

  // Calculate table height dynamically based on viewport
  useEffect(() => {
    const calculateHeight = () => {
      if (tableContainerRef.current) {
        const windowHeight = window.innerHeight;
        const headerHeight = 100; // Approximate height of header/controls
        const padding = 48; // Padding top and bottom
        const calculatedHeight = windowHeight - headerHeight - padding;
        setTableHeight(Math.max(400, calculatedHeight)); // Min height 400px
      }
    };

    calculateHeight();
    window.addEventListener('resize', calculateHeight);
    return () => window.removeEventListener('resize', calculateHeight);
  }, []);

  const columns: ColumnsType<UserResponse> = [
    {
      title: 'Identifier',
      dataIndex: 'identifier',
      key: 'identifier',
    },
    {
      title: 'Gender',
      dataIndex: 'gender',
      key: 'gender',
      render: (gender: number) => gender === 1 ? 'Male' : 'Female',
    },
    {
      title: 'Raising Amount',
      dataIndex: 'raising_amount',
      key: 'raising_amount',
    },
  ];

  // Handle select all
  const handleSelectAll = () => {
    if (selectAll) {
      setSelectedRowKeys([]);
      setSelectAll(false);
    } else {
      const allKeys = users.map(user => user.identifier);
      setSelectedRowKeys(allKeys);
      setSelectAll(true);
    }
  };

  // Handle row selection
  const rowSelection = {
    selectedRowKeys,
    onChange: (selectedKeys: React.Key[]) => {
      setSelectedRowKeys(selectedKeys);
      setSelectAll(selectedKeys.length === users.length && users.length > 0);
    },
    onSelectAll: (selected: boolean) => {
      if (selected) {
        const allKeys = users.map(user => user.identifier);
        setSelectedRowKeys(allKeys);
        setSelectAll(true);
      } else {
        setSelectedRowKeys([]);
        setSelectAll(false);
      }
    },
  };

  // Get selected users
  const selectedUsers = users.filter(user => selectedRowKeys.includes(user.identifier));

  return (
    <div ref={tableContainerRef}>
      <Space style={{ marginBottom: 16 }}>
        <Checkbox
          checked={selectAll}
          indeterminate={
            selectedRowKeys.length > 0 && selectedRowKeys.length < users.length
          }
          onChange={handleSelectAll}
        >
          Select All ({selectedRowKeys.length}/{users.length})
        </Checkbox>
        {selectedRowKeys.length > 0 && (
          <Button
            type="primary"
            danger
            onClick={() => {
              console.log('Selected users:', selectedUsers);
              alert(`Selected ${selectedRowKeys.length} user(s)`);
            }}
          >
            Action on Selected ({selectedRowKeys.length})
          </Button>
        )}
      </Space>

      <Table
        rowSelection={rowSelection}
        columns={columns}
        dataSource={users}
        rowKey="identifier"
        loading={loading}
        bordered
        virtual
        scroll={{ 
          x: 200,
          y: tableHeight
        }}
        pagination={false}
        size="small"

      />
    </div>
  );
};

export default UsersTable;

