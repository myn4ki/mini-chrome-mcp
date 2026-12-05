// Smoke test: khởi chạy server.mjs như một MCP client thật và gọi cả 3 tool
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";

const url = process.argv[2] ?? "https://example.com";
const client = new Client({ name: "smoke-test", version: "1.0.0" });
await client.connect(new StdioClientTransport({ command: "node", args: ["server.mjs"] }));

const { tools } = await client.listTools();
console.log("Tools:", tools.map((t) => t.name).join(", "));

const fail = (msg) => { console.error("FAIL:", msg); process.exitCode = 1; };

const open = await client.callTool({ name: "open_url", arguments: { url } });
open.isError ? fail(open.content[0].text) : console.log("open_url:", open.content[0].text);

const text = await client.callTool({ name: "get_text", arguments: {} });
text.isError ? fail(text.content[0].text) : console.log("get_text:", text.content[0].text.slice(0, 80).replace(/\n/g, " "));

const shot = await client.callTool({ name: "screenshot", arguments: {} });
shot.isError || shot.content[0].type !== "image" ? fail("screenshot") : console.log("screenshot: PNG base64,", shot.content[0].data.length, "ký tự");

await client.close();
console.log(process.exitCode ? "SMOKE TEST FAILED" : "SMOKE TEST PASSED");
