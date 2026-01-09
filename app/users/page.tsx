'use client';

import React, { useEffect, useState } from 'react';
import { Typography, Alert } from 'antd';
import { userService, UserResponse } from '@/lib/services/user';
import UsersTable from './components/UsersTable';

const { Title } = Typography;

export default function UsersPage() {
  const [users, setUsers] = useState<UserResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        setLoading(true);
        setError(null);
        const data = await userService.getAll();
        setUsers(data);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load users');
        console.error('Error fetching users:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchUsers();
  }, []);

  if (error) {
    return (
      <div style={{ padding: 24 }}>
        <Title level={2}>Users</Title>
        <Alert
          message="Error"
          description={error}
          type="error"
          showIcon
          style={{ marginTop: 16 }}
        />
      </div>
    );
  }

  return (
    <div style={{ padding: 24 }}>
      <Title level={2}>Users</Title>
      <UsersTable users={users} loading={loading} />
    </div>
  );
}
