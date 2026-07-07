# Personal Tools

个人常用工具合集。项目现在是 Vite + React + TypeScript 的静态前端应用，所有工具逻辑都在浏览器里完成；Docker 容器只负责构建并用 Nginx 托管静态产物，适合放在 NAS 上长期运行。

## 已有工具

- 文本比较
  - 左右两栏输入
  - 点击比对后在输入区上方生成结果
  - 拆分视图与统一视图切换
  - 行级新增、删除、修改、未变统计
  - 智能、单词、字符三种差异高亮精度
  - 点击差异块后聚焦当前区别点
  - 当前差异块支持左侧合并到右侧、右侧合并到左侧
  - 忽略首尾空白
  - 忽略大小写
  - 只看差异
  - 交换左右文本、清空、复制摘要
- JSON 格式化
  - 格式化、压缩、校验
  - CodeMirror 编辑器行号与异常定位
  - 完整 JSON 树编辑视图
  - 复制输出、清空本地草稿
- YAML 格式化
  - 格式化、校验
  - CodeMirror 编辑器行号与异常定位
  - 复制输出、清空本地草稿

所有工具都会把当前内容自动保存到本地浏览器；刷新页面会恢复上次记录。点击对应工具里的“清空”会清掉该工具的本地草稿。

## 路由

- `/text-compare`：文本比较
- `/json`：JSON 格式化与树编辑
- `/yaml`：YAML 格式化
- `/`：默认进入文本比较

## 本地预览

安装依赖：

```bash
npm install
```

启动开发服务：

```bash
npm run dev
```

然后打开：

```text
http://localhost:8088
```

生产构建：

```bash
npm run build
```

本地预览生产构建：

```bash
npm run preview
```

## Docker 部署

构建并启动：

```bash
docker compose up -d --build
```

默认访问地址：

```text
http://你的NAS地址:8088
```

如果想换端口，例如映射到 `9000`：

```bash
APP_PORT=9000 docker compose up -d --build
```

查看状态：

```bash
docker compose ps
```

停止：

```bash
docker compose down
```

## 文件说明

- `src/`：前端应用源码
- `index.html`：Vite 应用入口
- `package.json`：本地开发、构建、测试脚本
- `Dockerfile`：Nginx 静态托管镜像
- `compose.yaml`：NAS 上推荐使用的 Docker Compose 启动文件
- `nginx.conf`：Nginx 配置，包含 SPA 路由 fallback
