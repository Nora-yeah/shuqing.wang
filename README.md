# shuqing.wang

王舒晴个人网站静态版。

## 本地预览

在项目目录运行：

```bash
python3 -m http.server 4173
```

然后打开：

```text
http://localhost:4173
```

## 更新生活笔记

1. 在 `content/posts/` 新建一篇 `.md` 文件。
2. 在 `content/posts.json` 里新增这篇文章的标题、摘要、频道、日期和文件路径。
3. 刷新 `notes.html`，文章会出现在对应频道里。

目前支持的频道包括：`城市漫游`、`阅读笔记`、`产品之外`、`长期主义`、`旅行碎片`。
