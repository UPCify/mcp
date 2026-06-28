# @upcify/mcp

A [Model Context Protocol](https://modelcontextprotocol.io) server for [Upcify](https://upcify.net). Gives AI agents barcode lookup, catalog search, product fetch, and trusted-partner ingest as tools — built on [`@upcify/sdk`](https://www.npmjs.com/package/@upcify/sdk).

## Tools

| Tool              | Description                                  |
| ----------------- | -------------------------------------------- |
| `lookup_barcode`  | Resolve a UPC/EAN/ISBN/GTIN to a product.    |
| `search_products` | Search the catalog by name/brand.            |
| `get_product`     | Fetch a stored product by barcode.           |
| `ingest_product`  | Contribute product data (ingest-scoped key). |

## Setup (Claude Desktop)

Add to `claude_desktop_config.json`:

```json
{
  "mcpServers": {
    "upcify": {
      "command": "npx",
      "args": ["-y", "@upcify/mcp"],
      "env": { "UPCIFY_API_KEY": "your_key_here" }
    }
  }
}
```

## Config

| Env               | Default              | Notes                                  |
| ----------------- | -------------------- | -------------------------------------- |
| `UPCIFY_API_KEY`  | —                    | Required for metered lookups + ingest. |
| `UPCIFY_BASE_URL` | `https://upcify.net` | Override the API origin.               |

Get a key from your [Upcify dashboard](https://upcify.net/dashboard).
