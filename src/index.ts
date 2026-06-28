#!/usr/bin/env node
/**
 * @upcify/mcp — Model Context Protocol server for Upcify.
 *
 * Exposes barcode lookup, catalog search, product fetch, and trusted-partner
 * ingest as MCP tools so AI agents (Claude Desktop, etc.) can use Upcify directly.
 *
 * Config via env:
 *   UPCIFY_API_KEY   — your Upcify API key (required for lookups + ingest)
 *   UPCIFY_BASE_URL  — API origin (default https://upcify.net)
 *
 * Run: `npx @upcify/mcp` (stdio transport).
 */
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";
import { Upcify, UpcifyError } from "@upcify/sdk";

const upcify = new Upcify({
  apiKey: process.env.UPCIFY_API_KEY,
  baseUrl: process.env.UPCIFY_BASE_URL,
});

const server = new McpServer({ name: "upcify", version: "0.1.0" });

type ToolResult = { content: { type: "text"; text: string }[]; isError?: boolean };

/** Run an SDK call and shape it into an MCP tool result (JSON text, errors flagged). */
async function run(fn: () => Promise<unknown>): Promise<ToolResult> {
  try {
    const data = await fn();
    return { content: [{ type: "text", text: JSON.stringify(data, null, 2) }] };
  } catch (err) {
    const message =
      err instanceof UpcifyError
        ? `Upcify error ${err.status} (${err.code}): ${err.message}`
        : `Error: ${(err as Error).message}`;
    return { content: [{ type: "text", text: message }], isError: true };
  }
}

server.tool(
  "lookup_barcode",
  "Look up a product by barcode (UPC, EAN, ISBN, or GTIN). Returns the product if found.",
  { barcode: z.string().describe("The barcode to resolve, e.g. 028400090728") },
  ({ barcode }) => run(() => upcify.lookup(barcode)),
);

server.tool(
  "search_products",
  "Search the Upcify catalog by product name or brand. Returns matching products from the database.",
  {
    query: z.string().describe("Search text (product name or brand)"),
    limit: z.number().int().min(1).max(100).optional().describe("Max results (default 20)"),
  },
  ({ query, limit }) => run(() => upcify.search(query, limit != null ? { limit } : {})),
);

server.tool(
  "get_product",
  "Fetch a stored product by barcode (no live aggregation — database only).",
  { barcode: z.string().describe("The barcode to fetch") },
  ({ barcode }) => run(() => upcify.getProduct(barcode)),
);

server.tool(
  "ingest_product",
  "Contribute product data to Upcify (requires an ingest-scoped API key). Empty fields never overwrite existing data.",
  {
    barcode: z.string().describe("UPC/EAN/ISBN/GTIN"),
    title: z.string().describe("Product title"),
    brand: z.string().optional(),
    category: z.string().optional(),
    description: z.string().optional(),
    imageUrls: z.array(z.string().url()).optional().describe("https image URLs"),
    attributes: z.record(z.string()).optional().describe("Extra key/value attributes"),
  },
  (input) => run(() => upcify.ingest(input)),
);

const transport = new StdioServerTransport();
await server.connect(transport);
