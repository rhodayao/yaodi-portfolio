# 把 rhodayao.cn 绑定到 Cloudflare Pages

当前状态：

- 域名 `rhodayao.cn` 已在腾讯云购买并实名认证
- DNS 仍在腾讯云 DNSPod
- 域名还没有 A / CNAME 记录，所以现在打开是空白的
- 前端静态包已准备好：`yaodi-portfolio-pages.zip`

下面按顺序做，大约 15–30 分钟。

---

## 第 1 步：把域名接入 Cloudflare

1. 打开 <https://dash.cloudflare.com/>
2. 注册/登录 Cloudflare
3. 点击 **Add a site**
4. 输入 `rhodayao.cn`
5. 选择 **Free** 计划
6. Cloudflare 会显示两个 nameserver，例如：

```text
ada.ns.cloudflare.com
bob.ns.cloudflare.com
```

先复制这两个地址。

---

## 第 2 步：在腾讯云修改 DNS 服务器

注意：这里不是添加 A 记录，而是**修改 DNS 服务器**。

1. 打开腾讯云控制台 → 域名注册 → 我的域名
2. 找到 `rhodayao.cn` → 管理
3. 找到 **DNS 服务器 / DNS 解析**
4. 选择 **自定义 DNS 服务器**
5. 删除原来的：

```text
raisins.dnspod.net
frederic.dnspod.net
```

6. 填入 Cloudflare 给你的两个 nameserver
7. 保存

等待 Cloudflare 后台显示域名状态为 **Active**。
通常几分钟到 24 小时，期间可以继续做第 3 步。

> Cloudflare 不需要 ICP 备案；域名实名认证完成后即可使用。

---

## 第 3 步：创建 Cloudflare Pages 项目

1. Cloudflare 后台 → **Workers & Pages**
2. **Create** → **Pages** → **Upload assets**
3. 项目名填：

```text
rhodayao-portfolio
```

4. 上传：

```text
portfolio-website/yaodi-portfolio-pages.zip
```

如果页面不接受 zip，先解压，再把解压后的文件夹拖进去。

5. 点击 **Deploy site**
6. 先得到一个临时网址：

```text
https://rhodayao-portfolio.pages.dev
```

打开检查首页是否正常。

---

## 第 4 步：绑定 rhodayao.cn

等第 2 步的域名状态变成 **Active** 后：

1. 进入 Pages 项目 `rhodayao-portfolio`
2. **Custom domains**
3. **Set up a custom domain**
4. 输入：

```text
rhodayao.cn
```

5. 再添加一次：

```text
www.rhodayao.cn
```

因为域名已经托管在 Cloudflare，Cloudflare 会自动创建 DNS 记录并签发 HTTPS 证书，不需要手动加 CNAME。

等自定义域名状态变成 **Active**，打开：

```text
https://rhodayao.cn
https://www.rhodayao.cn
```

---

## 第 5 步：检查

用手机和无痕窗口打开：

- [ ] `https://rhodayao.cn` 能打开首页
- [ ] 顶部导航、作品列表正常
- [ ] 点开 `/work/bown-ai` 等详情页能打开
- [ ] 手机端显示正常
- [ ] 地址栏是 HTTPS 小锁

把网址发给 HR 即可：

```text
https://rhodayao.cn
```

---

## 重要说明

这个 Pages 包是**纯前端**：

- ✅ 首页、作品、动效、手机端都正常
- ❌ `/admin` 页面能打开，但不能登录保存
- ❌ 不能在线修改内容

如果需要在线后台，需要另外把 Cloudflare Worker + KV 部署起来，步骤见 [CLOUDFLARE.md](CLOUDFLARE.md)。

## 以后怎么更新

修改内容或样式后重新打包：

```bash
cd /Users/yaodi/Documents/deepseek-harness/default-workspace/portfolio-website
npm run package:pages
```

然后到 Cloudflare Pages 项目里重新上传新的 `yaodi-portfolio-pages.zip`。

---

## 常见问题

**Q：Cloudflare 一直显示 Pending Nameserver Update？**
A：DNS 服务器修改还没生效。检查腾讯云是否保存成功，或用 `dig NS rhodayao.cn` 查看是否已经变成 Cloudflare 的 nameserver。

**Q：Custom domain 添加失败？**
A：确认 Cloudflare 域名状态是 Active，而不是 Pending。必须先完成第 2 步。

**Q：根域名和 www 都要添加吗？**
A：建议都添加，HR 输入哪个都能打开。

**Q：会不会影响域名续费？**
A：不会。域名仍在腾讯云续费，只是 DNS 交给 Cloudflare 管理。

**Q：国内访问速度怎么样？**
A：Cloudflare Pages 在国内的访问速度不稳定，但通常可以打开。如果以后主要面向国内 HR，且访问明显慢，可以再考虑腾讯云香港服务器或 EdgeOne 方案。
