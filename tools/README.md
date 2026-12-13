# 开发工具（不是程序本身）

- `build_dict.py`：从 ECDICT 生成 `dict.js`。
  1. 下载 https://raw.githubusercontent.com/skywind3000/ECDICT/master/ecdict.csv
  2. `python3 tools/build_dict.py ecdict.csv dict.js`
- `test*.js`：用 Playwright 做的测试。先在仓库根目录运行 `python3 -m http.server 8765`，再 `node tools/test.js`。
  - `test.js` 基本流程（找生词、单词本、复习、离线缓存）
  - `test2.js` 中英对照和点词发音（会真的请求谷歌翻译）
  - `test3.js` 翻译备用服务（模拟谷歌失败）
  - `test4.js` 备份导入合并
  - `test5.js` 账号同步：用 `fakefb.js` 模拟 Firebase，两部设备、两个用户
