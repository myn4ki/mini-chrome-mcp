// mini-chrome-mcp: MCP server tối giản điều khiển Chrome đang chạy (qua CDP)
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";
import puppeteer from "puppeteer-core";

const BROWSER_URL = process.env.CHROME_URL ?? "http://127.0.0.1:9222";
let browser;

async function getPage() {
  if (!browser || !browser.connected) {
    browser = await puppeteer.connect({ browserURL: BROWSER_URL, defaultViewport: null });
  }
  const pages = await browser.pages();
  return pages.at(-1) ?? (await browser.newPage());
}

const server = new McpServer({ name: "mini-chrome", version: "0.1.0" });

server.registerTool(
  "open_url",
  { description: "Mở một URL trong tab hiện tại", inputSchema: { url: z.string().url() } },
  async ({ url }) => {
    const page = await getPage();
    await page.goto(url, { waitUntil: "domcontentloaded" });
    return { content: [{ type: "text", text: `Đã mở: ${await page.title()} (${page.url()})` }] };
  }
);

server.registerTool(
  "get_text",
  { description: "Lấy chữ hiển thị của trang hiện tại (cắt 5000 ký tự)", inputSchema: {} },
  async () => {
    const page = await getPage();
    const text = await page.evaluate(() => document.body?.innerText ?? "");
    return { content: [{ type: "text", text: text.slice(0, 5000) }] };
  }
);

server.registerTool(
  "screenshot",
  { description: "Chụp màn hình tab hiện tại", inputSchema: {} },
  async () => {
    const page = await getPage();
    const data = await page.screenshot({ encoding: "base64", type: "png" });
    return { content: [{ type: "image", data, mimeType: "image/png" }] };
  }
);

await server.connect(new StdioServerTransport());
