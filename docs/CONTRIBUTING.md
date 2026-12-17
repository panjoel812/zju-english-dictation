# 参与 ZED

[提交问题](https://github.com/panjoel812/zju-english-dictation/issues)时，请注明课程、单元、章节和词条。纠错请附上原文、建议写法和可核对的出处。界面问题请附设备、浏览器和复现步骤。提交补丁时请说明改动范围和验证结果。

## 本地开发

按[本地运行](../README.md#本地运行)安装依赖。macOS 用户也可以在安装后双击[启动脚本](../scripts/start-qwerty-learner.command)。

- 词表在 [public/dicts](../public/dicts)，词库入口在 [dictionary.ts](../src/resources/dictionary.ts)。导入数据放在 [scripts/data](../scripts/data)。
- 修改单词或释义时，检查关联例句、题目答案和词性，保留原词条的顺序。新工科和小语种的导入方式见[新工科词表](engineering-vocabulary.md)和[小语种词表](minor-languages.md)。
- 默写设置、键盘操作及相关检查见[练习说明](practice-controls.md)。

## 校验与构建

在仓库根目录运行与改动相关的检查。

| 命令                        | 检查内容                             |
| --------------------------- | ------------------------------------ |
| `npm run test:engineering`  | 新工科词表和课程词性标注             |
| `npm run test:liberal-arts` | 新文科词表的导入、分组和缩写处理     |
| `npm run test:book1`        | Book 1 上、下半册的词条和释义        |
| `npm run test:quiz-data`    | 两套小测题库及其与课程词表的对应关系 |
| `npm run lint`              | 代码规范                             |
| `npm run build`             | 生成静态站点                         |

构建完成后，运行 `npx vite preview --host 127.0.0.1 --port 4173` 预览。部署时发布 `build/`，前端路由应回退到 `index.html`，参见 [vercel.json](../vercel.json)。

## 浏览器检查与截图

启动本地服务并安装 Google Chrome 后，在另一个终端运行以下命令。默认地址为 `http://127.0.0.1:5174`，可通过 `TEST_URL` 指定其他地址。

```bash
npm run test:dictation
npm run test:gallery
npm run test:quiz
npm run screenshots:readme
```

[截图脚本](../scripts/capture-readme.mjs)使用独立的浏览器环境，更新 [docs/assets](assets) 下的桌面默写、手机单词列表、语境选词和补全句子截图。提交前请检查字体、题干和控件是否显示完整。
