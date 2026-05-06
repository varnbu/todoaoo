## 1. Architecture Design

```mermaid
graph TB
    subgraph "Frontend"
        A[React App]
        B[Auth Pages]
        C[Dashboard Page]
        D[Components]
    end
    
    subgraph "Supabase Backend"
        E[Auth Service]
        F[PostgreSQL Database]
        G[Row Level Security]
    end
    
    A --> B
    A --> C
    A --> D
    B --> E
    C --> F
    D --> F
    F --> G
```

## 2. Technology Description
- **Frontend**: React@18 + TypeScript + Tailwind CSS + Vite
- **Initialization Tool**: vite-init
- **Backend**: Supabase (Auth + Database)
- **State Management**: Zustand
- **Icons**: Lucide React
- **Router**: React Router DOM

## 3. Route Definitions
| Route | Purpose |
|-------|---------|
| /login | 登录页面 |
| /register | 注册页面 |
| / | 四象限主页面（需要认证） |

## 4. Data Model

### 4.1 Data Model Definition

```mermaid
erDiagram
    USERS {
        uuid id PK
        string email
        timestamp created_at
    }
    
    TASKS {
        uuid id PK
        uuid user_id FK
        string title
        text description
        boolean is_important
        boolean is_urgent
        boolean is_completed
        timestamp created_at
        timestamp updated_at
    }
    
    USERS ||--o{ TASKS : owns
```

### 4.2 Data Definition Language

```sql
-- 创建任务表
CREATE TABLE tasks (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    is_important BOOLEAN DEFAULT false NOT NULL,
    is_urgent BOOLEAN DEFAULT false NOT NULL,
    is_completed BOOLEAN DEFAULT false NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL
);

-- 启用行级安全
ALTER TABLE tasks ENABLE ROW LEVEL SECURITY;

-- 创建策略：用户只能查看自己的任务
CREATE POLICY "Users can view their own tasks"
ON tasks
FOR SELECT
USING (auth.uid() = user_id);

-- 创建策略：用户只能插入自己的任务
CREATE POLICY "Users can insert their own tasks"
ON tasks
FOR INSERT
WITH CHECK (auth.uid() = user_id);

-- 创建策略：用户只能更新自己的任务
CREATE POLICY "Users can update their own tasks"
ON tasks
FOR UPDATE
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);

-- 创建策略：用户只能删除自己的任务
CREATE POLICY "Users can delete their own tasks"
ON tasks
FOR DELETE
USING (auth.uid() = user_id);

-- 授权
GRANT ALL ON tasks TO authenticated;
```

## 5. Project Structure
```
/workspace
├── .trae/
│   └── documents/
│       ├── prd.md
│       └── arch.md
├── src/
│   ├── components/
│   │   ├── TaskCard.tsx
│   │   ├── TaskModal.tsx
│   │   └── Quadrant.tsx
│   ├── pages/
│   │   ├── Login.tsx
│   │   ├── Register.tsx
│   │   └── Dashboard.tsx
│   ├── hooks/
│   │   ├── useAuth.ts
│   │   └── useTasks.ts
│   ├── utils/
│   │   └── supabase.ts
│   ├── types/
│   │   └── index.ts
│   ├── App.tsx
│   ├── main.tsx
│   └── index.css
├── supabase/
│   └── migrations/
├── package.json
├── tsconfig.json
├── vite.config.ts
├── tailwind.config.js
└── postcss.config.js
```
