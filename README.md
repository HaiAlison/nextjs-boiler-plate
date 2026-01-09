This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Project Structure

```
mail-merge/
├── app/                          # Next.js App Router
│   ├── api/                      # API Routes
│   ├── (auth)/                   # Route groups
│   │   └── login/
│   │       ├── layout.tsx
│   │       └── page.tsx
│   ├── layout.tsx                # Root layout
│   └── page.tsx                  # Home page
├── lib/
│   ├── api/
│   │   └── client.ts             # API client configuration
│   └── services/                 # Service layer
│       ├── index.ts              # Export all services
│       └── *.ts                  # Service files
├── scripts/                      # Automation scripts
│   ├── create-page.js            # Create page routes
│   └── create-service.js         # Create services
└── public/                       # Static assets
```

## Available Scripts

### Development

```bash
npm run dev          # Start development server
npm run build        # Build for production
npm run start        # Start production server
npm run lint         # Run ESLint
```

### Code Generation

#### 1. Create Page Route

Tạo page route với layout và page component:

```bash
npm run create:app <route-path>
```

**Ví dụ:**
```bash
# Tạo route đơn giản
npm run create:app dashboard

# Tạo route lồng nhau
npm run create:app auth/login

# Tạo route với route groups (Next.js)
npm run create:app "(admin)/users"
```

**Output:**
- Tạo folder: `app/<route-path>/`
- Tạo file: `app/<route-path>/layout.tsx`
- Tạo file: `app/<route-path>/page.tsx`
- Access tại: `http://localhost:3000/<route-path>`

#### 2. Create Service

Tạo service với các API methods tùy chọn:

```bash
npm run create:service <service-name> [--methods=<method1>,<method2>]
```

**Available Methods:**
- `getAll` - Lấy tất cả records
- `getById` - Lấy một record theo ID
- `create` - Tạo record mới
- `update` - Cập nhật record
- `delete` - Xóa record

**Ví dụ:**
```bash
# Tạo service với TẤT CẢ methods (mặc định)
npm run create:service user

# Chỉ tạo getAll method
npm run create:service user --methods=getAll

# Tạo với getAll và create
npm run create:service user --methods=getAll,create

# Tạo với nhiều methods
npm run create:service email --methods=getAll,getById,update

# Tạo service với tên có dấu gạch ngang
npm run create:service mail-merge --methods=getAll,create
```

**Output:**
- Tạo file: `lib/services/<service-name>.ts`
- Tự động cập nhật: `lib/services/index.ts`
- Chỉ tạo các TypeScript interfaces cần thiết dựa trên methods được chọn

**Service file structure:**
```typescript
import { apiClient } from '@/lib/api/client';

const API_ENDPOINT = '/<service-name>';

export interface <ServiceName>Response {
  id: string;
  // ... other fields
}

export interface Create<ServiceName>Request {
  // ... fields
}

class <ServiceName>Service {
  async getAll(): Promise<<ServiceName>Response[]> { ... }
  async getById(id: string): Promise<<ServiceName>Response> { ... }
  async create(payload: Create<ServiceName>Request): Promise<<ServiceName>Response> { ... }
  async update(id: string, payload: Update<ServiceName>Request): Promise<<ServiceName>Response> { ... }
  async delete(id: string): Promise<void> { ... }
}

export const <serviceName>Service = new <ServiceName>Service();
```

## Usage Examples

### Using Services in Components

```typescript
// app/dashboard/page.tsx
import { userService } from '@/lib/services';

export default async function DashboardPage() {
  const users = await userService.getAll();
  
  return (
    <div>
      {users.map(user => (
        <div key={user.id}>{user.name}</div>
      ))}
    </div>
  );
}
```

### Using Services in Client Components

```typescript
'use client';

import { useEffect, useState } from 'react';
import { userService } from '@/lib/services';

export default function UserList() {
  const [users, setUsers] = useState([]);

  useEffect(() => {
    userService.getAll()
      .then(setUsers)
      .catch(console.error);
  }, []);

  return (
    <div>
      {users.map(user => (
        <div key={user.id}>{user.name}</div>
      ))}
    </div>
  );
}
```

### Using Services in API Routes

```typescript
// app/api/users/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { userService } from '@/lib/services';

export async function GET(request: NextRequest) {
  try {
    const users = await userService.getAll();
    return NextResponse.json(users);
  } catch (error) {
    return NextResponse.json(
      { error: 'Failed to fetch users' },
      { status: 500 }
    );
  }
}
```

## API Client Configuration

API client được cấu hình tại `lib/api/client.ts`. Bạn có thể:

- Thay đổi base URL thông qua environment variable `NEXT_PUBLIC_API_URL`
- Thêm authentication headers trong method `getAuthHeaders()`
- Customize error handling

```typescript
// lib/api/client.ts
const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || '/api';

// Thêm authentication
private getAuthHeaders(): Record<string, string> {
  const token = localStorage.getItem('token');
  if (token) {
    return { Authorization: `Bearer ${token}` };
  }
  return {};
}
```

## Environment Variables

Tạo file `.env.local` để cấu hình:

```env
NEXT_PUBLIC_API_URL=http://localhost:3000/api
```

## Best Practices

1. **Services**: Tất cả API calls nên đi qua service layer
2. **Types**: Luôn định nghĩa TypeScript interfaces cho requests và responses
3. **Error Handling**: Services đã có error handling cơ bản, có thể mở rộng thêm
4. **Route Groups**: Sử dụng route groups `(folder)` để tổ chức routes mà không ảnh hưởng URL structure

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.
- [Next.js App Router](https://nextjs.org/docs/app) - learn about the App Router.

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
