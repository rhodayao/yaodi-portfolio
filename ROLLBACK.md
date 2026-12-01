# 版本回退指南

本仓库所有改动都有 Git 版本记录，随时可以回退到任意历史状态。

## 版本节点（Tag）

| Tag | 提交 | 说明 |
| --- | --- | --- |
| `v0.8-resume-content` | `2a884d2` | 按最新简历更新专业技能 / 工作经历，提升文字可读性 |
| `v0.9-layout-tweak` | `012be4b` | 首屏字间距、「经历」标题、作品区改为首图卡片布局 |
| `v1.0-about-merge` | 当前 main | 「关于我」+「工作经历」合并为个人资料 + 时间线模块 |

查看标签：

```bash
cd /Users/yaodi/Documents/deepseek-harness/default-workspace/portfolio-website
git tag -n
```

## 代码回退

### 方式 A：临时查看旧版本（不动 main）

```bash
git checkout v0.9-layout-tweak
# 查看/构建完后回到最新
git checkout main
```

### 方式 B：把线上恢复到旧版本（推荐，不改写历史）

```bash
# 例：回退到合并模块之前的版本
git revert --no-commit v1.0-about-merge..HEAD
git commit -m "Revert about/experience merge"
git push origin main
```

Cloudflare 绑定 GitHub 时，push 后会自动重新部署，线上即恢复。

### 方式 C：Workers 控制台一键回退

Cloudflare Dashboard → Workers → `rhodayao-portfolio` → **Versions** →
选择之前的一次部署 → **Rollback**。
不需要动 Git，几秒恢复线上 Worker。

## 内容（后台数据）回退

线上内容存在 Cloudflare KV，与代码分开：

- 每次在 `/admin` 保存，Worker 会自动保留最近 10 份备份（键名前缀 `backup:`）
- 查看备份：

```bash
npx wrangler kv key find --binding=PORTFOLIO_KV "backup:" --remote
```

- 取回某个备份内容：

```bash
npx wrangler kv key get --binding=PORTFOLIO_KV "backup:<时间戳>" --remote > restore.json
```

- 把 `restore.json` 内容重新粘贴/保存到后台，或用：

```bash
npx wrangler kv key put --binding=PORTFOLIO_KV "content" --path=restore.json --remote
```

代码层的内容种子在 `shared/content.json`，同样随上面的 Git tag 一起回退。

## 静态包回退

`yaodi-portfolio-pages.zip` 是构建产物（不进 Git）。
需要旧版 zip 时切到对应 tag 再执行：

```bash
git checkout <tag>
npm run package:pages
git checkout main
```

## 建议的后续习惯

- 每次完成一个完整改动就提交一次，重要节点打 tag：

```bash
git tag -a v1.1-xxx -m "说明"
git push origin --tags
```
