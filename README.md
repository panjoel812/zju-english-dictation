<div align="center">

# ZED · ZJU English Dictation

按浙大课程词表练习听写、语境选词和句子填空。打开网页即可使用，无需注册。

**[开始默写](https://zju-english-dictation.panjoel.top/)** · [词库](https://zju-english-dictation.panjoel.top/gallery) · [小测](https://zju-english-dictation.panjoel.top/quiz) · [本地运行](#本地运行) · [反馈](https://github.com/panjoel812/zju-english-dictation/issues)

[![构建状态](https://github.com/panjoel812/zju-english-dictation/actions/workflows/e2e.yml/badge.svg?branch=master)](https://github.com/panjoel812/zju-english-dictation/actions/workflows/e2e.yml) [![Stars](https://img.shields.io/github/stars/panjoel812/zju-english-dictation?style=flat)](https://github.com/panjoel812/zju-english-dictation/stargazers) [![GPL-3.0](https://img.shields.io/badge/license-GPL--3.0-blue)](LICENSE)

</div>

[![桌面默写界面，听发音并根据「企业家」写出 entrepreneur](docs/assets/dictation.png)](https://zju-english-dictation.panjoel.top/)

## 练习方式

**单词默写**　选择词库和章节，听发音或看中文释义，输入拼写后按 Enter 核对。也可以在单词列表中搜索中英文，点击词条从该词开始练习。

**大学英语 III 小测**　覆盖 Unit 1–8，两种题型各 580 题，分别保存进度。按单元分组练习，每组最多 10 题，完成后可回顾错题或重新测试。

- [语境选词](https://zju-english-dictation.panjoel.top/meaning-in-context)　根据句意四选一。用 ↑ ↓ 切换选项，按 Enter 提交。
- [补全句子](https://zju-english-dictation.panjoel.top/sentence-completion)　根据首字母、中文释义和句意，输入完整单词。

<p align="center">
  <a href="docs/assets/word-list.png"><img src="docs/assets/word-list.png" width="31%" alt="手机端单词列表，可搜索词条或播放发音"></a>
  <a href="docs/assets/vocabulary.png"><img src="docs/assets/vocabulary.png" width="31%" alt="语境选词，选择符合句意的单词"></a>
  <a href="docs/assets/completion.png"><img src="docs/assets/completion.png" width="31%" alt="深色模式下的补全句子练习，提示首字母 c 和释义「电线」"></a>
</p>

练习记录和小测进度保存在当前浏览器，不会自动跨设备同步。顶部下载按钮可备份默写记录和错题，**不含小测进度**。在「设置 → 数据管理」中导入备份会覆盖现有默写记录。

## 课程词库

| 课程                                             | 范围                                       | 词条数 |
| ------------------------------------------------ | ------------------------------------------ | -----: |
| 大学英语 III                                     | Unit 1–8，每单元含 Reading 1、2            |    580 |
| 大学英语 IV                                      | Unit 1–8                                   |    720 |
| Book 1                                           | Unit 1–4、Unit 5–8                         |    540 |
| 浙大新文科英语                                   | Unit 1–8                                   |    770 |
| [浙大新工科英语](docs/engineering-vocabulary.md) | Unit 1–8，每单元含 Viewing 和 Reading 1、2 |    745 |
| [小语种](docs/minor-languages.md)                | 德语、西班牙语、法语、日语、韩语、俄语     |  7,914 |

按[词表文件](public/dicts)统计，未跨单元去重。词库页另提供四六级、雅思和托福词汇。

## 本地运行

使用 Node.js 24，在项目根目录执行以下命令，然后打开 [本地页面](http://127.0.0.1:5174/)。

```bash
npx --yes yarn@1.22.22 install --frozen-lockfile
npm run dev -- --host 127.0.0.1 --port 5174
```

运行 `npm run build` 生成静态文件，输出目录为 `build/`。词表校验、截图和部署步骤见[贡献指南](docs/CONTRIBUTING.md)。

## 来源与许可

ZED 基于 [Qwerty Learner](https://github.com/RealKai42/qwerty-learner) 开发，是个人学习项目，与浙江大学无官方关联。小测为根据课程词表编写的练习题。

感谢 `@HFanGDoDM` 提供新文科英语词表，感谢 `@SchurYoung` 提供新工科英语词表。六种小语种词表来自 [CC98 小语种课程单词默写器](https://www.cc98.org/topic/6549358)。

代码采用 [GPL-3.0](LICENSE) 许可。界面使用 [Liquid Glass UI](https://github.com/bilalgursen/liquid-glass)，背景照片由 Eberhard Grossgasteiger 拍摄。课程资料及发音资源归各自权利人所有。详见[第三方许可](public/third-party-notices.txt)。
