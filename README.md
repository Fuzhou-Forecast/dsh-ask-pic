<p align="center">
  <img src="icon.svg" width="88" height="88" alt="AskPic icon">
</p>

<h1 align="center">AskPic · dsh-ask-pic</h1>

<p align="center"><strong>问答有图，回答更清楚。</strong><br>
Add images to <code>ask_user_question</code> custom answers in DeepSeek Harness.</p>

<p align="center">
  <a href="LICENSE"><img alt="MIT License" src="https://img.shields.io/badge/license-MIT-green.svg"></a>
  <img alt="DSH 0.3.0-rc.4" src="https://img.shields.io/badge/DSH-0.3.0--rc.4-4d6bfe.svg">
  <img alt="No dependencies" src="https://img.shields.io/badge/dependencies-0-brightgreen.svg">
</p>

> DSH = DeepSeek Harness。AskPic 是一个小型 DSH 插件：当模型用 `ask_user_question` 提问时，你可以在提问卡片下方给自定义回答附上截图或图片。

## 为什么是 AskPic

DSH 的 `ask_user_question` 卡片支持选项和自定义文字，但自由回答默认只有文本。遇到「你说的是哪个按钮？」「这个界面哪里不对？」这类问题，一张图往往比一百字更清楚。

AskPic 给提问卡片加了一条「**回答附图**」栏，把截图带进自定义回答，同时不重写原卡片，也不改 `ask_user_question` 的答案协议。

## 功能

- 在可作答的通用 `ask_user_question` 卡片下方显示「回答附图」栏。
- 点击「添加图片」选择 PNG / JPEG / WebP / GIF，或直接粘贴截图，也可以把图片拖进来。
- 缩略图可点击放大核对；上传失败时可点缩略图重试，或移除后重选。
- 提交回答时先上传并发送补充图片，再结算原生回答；下一步模型能同时看到回答文字与图片。
- 支持带多道题的批次；每批最多 8 张图片。
- 跟随中英文界面、明暗主题与宿主的间距 / 圆角 / 颜色 token。
- 无第三方依赖、无构建步骤、无遥测。

## 安装

**在 DSH 中（推荐）**：打开「插件」→「添加插件」，输入下面的地址并安装，然后启用 **AskPic**：

```text
https://github.com/Fuzhou-Forecast/dsh-ask-pic
```

**命令行**：

```sh
dsh plugin --profile desktop add github:Fuzhou-Forecast/dsh-ask-pic
```

安装后在插件页确认 **AskPic** 已启用。插件会跟随 DSH 的当前 profile 生效；不需要额外配置。

**环境要求**：DSH `0.3.0-rc.4`（`engines.dsh: ^0.3.0-rc.4`）。实现依赖该版本的内置提问卡片组件注册形态，升级 DSH 后可能需要适配（见下文）。

## 怎么用

1. 模型发起 `ask_user_question` 提问时，卡片下方会出现「回答附图」栏。
2. 点击「添加图片」选图，或在卡片内按 `Ctrl+V` 粘贴截图 / 直接拖入图片。
3. 照常在原卡片里选择选项或填写自定义回答，然后使用原卡片的提交按钮。
4. 提交前，AskPic 会先上传图片，再把它们作为一条补充用户消息发到当前会话；随后原生回答照常结算。下一步模型会同时看到工具返回的回答和补充图片。

> 原生提交按钮仍要求至少选择一个选项或填写自定义文字；图片是附在回答上的，不能单独当作回答提交。
> 尚未提交的图片选择只保存在当前页面内存中，刷新页面或重载插件会丢失。

## 工作方式

- 只包装 `kind === 'question'` 且在更早的意图专用接管（如审批卡片）之后仍未被认领的可作答卡片；`plan-review`、专用审批卡片和只读回看卡片保持原样。
- 不改写 `ask_user_question` 的答案协议，也不把图片塞进 `custom` 文本。图片通过 DSH 现有的 `fileUpload.uploadImage` 附件通道上传，再用现有的 `session.prompt(content, 'steer')` 作为补充消息送达。因此仍走宿主的图片校验、模型能力检查和会话持久化。
- 为了把附图栏放在原卡片旁边、同时不重写整个 `QuestionComposer`，插件从运行时的 slot 表读取原生插件注册的 `QuestionComposer` 并复用它（不修改 app.asar，也不复制一份旧版卡片）。这个接入点依赖 DSH `0.3.0-rc.4` 的内部组件注册形态，不是稳定的公开扩展点；升级 DSH 后如原组件或插槽发生变化，需要按新版本适配。
- 图片归属当前会话，会上传到 DSH 配置的附件存储；只会在提交本次回答时随消息发送给模型。AskPic 本身不发起其他网络请求，也不收集遥测。
- 回答批次里的多道题共用这一栏图片（随整批回答提交）；图片以提交时的界面语言给出一句中性补充说明。

## 兼容性与边界

| 项目 | 说明 |
|---|---|
| DSH | `0.3.0-rc.4`；`engines.dsh: ^0.3.0-rc.4` |
| 图片格式 | PNG、JPEG、WebP、GIF |
| 数量 | 每次提问最多 8 张 |
| 模型 | 当前模型需支持图片输入；否则宿主会拒绝补充消息并在卡片里显示错误 |
| 未提交的图片 | 只保存在页面内存，不跨刷新恢复 |
| 其他提问意图 | `plan-review`、审批专用卡片、只读回看卡片不显示这条附图栏 |
| 回答顺序 | 补充图片消息先 `steer`，原生回答随后结算；它不会伪造或改写工具结果 |

## 开发

插件只有普通 JavaScript 文件，不需要安装依赖或编译：

```sh
node --check client.js
node --check index.js
```

目录结构：

```text
dsh-ask-pic/
├─ client.js          # 浏览器端：slot 接管、附图栏、上传与 steer
├─ index.js           # Host 占位半
├─ cordis.patch.yml   # 插入 dsh-ask-pic 行
├─ locale/            # 插件管理器的标题与描述
├─ icon.svg           # 原创图标
├─ README.md          # 使用与实现说明
└─ CHANGELOG.md       # 版本记录
```

问题反馈与 PR 欢迎在 [Issues](https://github.com/Fuzhou-Forecast/dsh-ask-pic/issues) 提出。

## License

[MIT](LICENSE) © 2026 Fuzhou-Forecast
