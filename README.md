# mini-chrome-mcp

MCP server tối giản: điều khiển một cửa sổ Chrome đang chạy qua Chrome DevTools Protocol. Ba tool — `open_url`, `get_text`, `screenshot` — nói chuyện với client MCP qua stdio.

[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
[![Node.js](https://img.shields.io/badge/node-%3E%3D20-339933.svg)](https://nodejs.org)
[![MCP](https://img.shields.io/badge/protocol-MCP-111111.svg)](https://modelcontextprotocol.io)

## Việc server làm

Server không tự mở Chrome. Nó gắn vào Chrome đã bật cổng debug `9222`, rồi dùng tab cuối cùng (hoặc mở tab mới nếu chưa có tab nào). Mọi tool chạy trên tab đó.

```
Client MCP  --stdio-->  mini-chrome-mcp  --CDP-->  Chrome :9222
```

## Yêu cầu

- Node.js 20 trở lên
- Google Chrome

## Cài đặt

```bash
git clone https://github.com/myn4ki/mini-chrome-mcp.git
cd mini-chrome-mcp
npm install
```

## Mở Chrome

Dùng profile riêng. Cổng debug trên profile mặc định vừa dễ bị Chrome mới chặn, vừa để server đụng vào phiên đang đăng nhập.

Giữ cửa sổ này mở suốt lúc server chạy. Kiểm tra bằng cách mở `http://127.0.0.1:9222/json/version`: JSON phải có `webSocketDebuggerUrl`.

**Windows (PowerShell)**

```powershell
& "C:\Program Files\Google\Chrome\Application\chrome.exe" --remote-debugging-port=9222 --user-data-dir="$env:TEMP\chrome-mcp"
```

**macOS**

```bash
"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --remote-debugging-port=9222 --user-data-dir="/tmp/chrome-mcp"
```

**Linux**

```bash
google-chrome --remote-debugging-port=9222 --user-data-dir="/tmp/chrome-mcp"
```

## Tool

| Tool | Tham số | Kết quả |
| --- | --- | --- |
| `open_url` | `url` — URL hợp lệ | Text: tiêu đề và URL vừa mở |
| `get_text` | không | Chữ đang hiển thị, cắt còn 5000 ký tự |
| `screenshot` | không | Ảnh PNG của tab hiện tại |

`open_url` chờ tới `DOMContentLoaded` rồi trả về tiêu đề trang.

## Cấu hình client

Thay `<đường-dẫn-tuyệt-đối>` bằng đường dẫn thật tới `server.mjs`. Chrome phải đang lắng nghe cổng 9222 trước khi client gọi tool.

**Grok Build** — `.grok/config.toml`

```toml
[mcp_servers.mini-chrome]
command = "node"
args = ["<đường-dẫn-tuyệt-đối>/server.mjs"]
```

**Claude Code** — `.mcp.json`

```json
{
  "mcpServers": {
    "mini-chrome": {
      "command": "node",
      "args": ["<đường-dẫn-tuyệt-đối>/server.mjs"]
    }
  }
}
```

## Biến môi trường

| Biến | Mặc định | Ý nghĩa |
| --- | --- | --- |
| `CHROME_URL` | `http://127.0.0.1:9222` | Địa chỉ Chrome DevTools để server kết nối |

Ví dụ trỏ sang cổng khác:

```bash
CHROME_URL=http://127.0.0.1:9333 node server.mjs
```

Trên PowerShell:

```powershell
$env:CHROME_URL = "http://127.0.0.1:9333"
node server.mjs
```

## Chạy thử

```bash
npm start
```

```bash
npm test -- https://example.com
```

Test khởi động `server.mjs` như một MCP client, gọi cả ba tool, và in `SMOKE TEST PASSED` khi đạt.

## Bảo mật

Cổng 9222 cho phép mọi chương trình trên máy đọc và điều khiển Chrome: mở trang, lấy nội dung, chụp màn hình. Chỉ dùng profile riêng. Không forward cổng này ra mạng, không gắn vào Chrome đang đăng nhập tài khoản cá nhân.

## Giấy phép

[MIT](LICENSE) © 2026 Mynaki
