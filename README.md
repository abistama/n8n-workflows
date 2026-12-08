# herramient.as n8n workflows

**English** · [Español](README.es.md)

Ready-to-import [n8n](https://n8n.io) workflow templates for the [herramient.as](https://herramient.as) API. Each workflow is a plain JSON export that you can import into your own n8n instance, connect to your API key and run.

## What is herramient.as

[herramient.as](https://herramient.as) is a platform of online tools and APIs for professionals and developers. Some products, such as dynamic QR codes, are paid with one-time payments and credits rather than subscriptions. The API is documented at [herramient.as/api-docs](https://herramient.as/api-docs).

The workflows in this repository are open source. The herramient.as API they call is a separate service with its own terms, quotas and pricing.

## Available workflows

| Workflow | Category | What it does | Language | Docs | JSON |
| --- | --- | --- | --- | --- | --- |
| Create an editable dynamic QR code | QR | Creates a dynamic QR code through the API and downloads it as a 1024 px PNG | Spanish | [EN](workflows/qr/create-dynamic-qr/README.md) · [ES](workflows/qr/create-dynamic-qr/README.es.md) | [workflow.es.json](workflows/qr/create-dynamic-qr/workflow.es.json) ([raw](https://raw.githubusercontent.com/abistama/n8n-workflows/main/workflows/qr/create-dynamic-qr/workflow.es.json)) |

The language column refers to the node names and notes inside the workflow. Documentation is available in English and Spanish.

## Quick start

1. Download the workflow JSON from the table above.
2. In n8n, open **Workflows**, create a new workflow, and choose **Import from File…** from the workflow menu. You can also paste the JSON directly onto the canvas, or use **Import from URL…** with the raw link.
3. Configure the API credential (see below) and select it in every HTTP Request node.
4. Read the sticky note in the workflow and the workflow's README, edit the input fields, and run it.

Workflows are imported inactive and without credentials.

## API key and credentials

The workflows use n8n's built-in **Bearer Auth** credential. No custom nodes are required.

1. Sign in at [herramient.as](https://herramient.as) and create an API key in the [dashboard](https://herramient.as/dashboard). See [the API documentation](https://herramient.as/api-docs) for details.
2. In n8n, create a credential of type **Bearer Auth**.
3. Paste the API key into the **Bearer Token** field without the `Bearer ` prefix. n8n adds the prefix.
4. Open each HTTP Request node in the workflow and select that credential.

The API key is stored in your n8n instance. Never paste it into a node parameter, a sticky note or a workflow you share.

API requests count against your quota. Each endpoint has a documented cost in quota units, and exceeding a rate limit returns HTTP 429 with a `Retry-After` header. Check the [API documentation](https://herramient.as/api-docs) for the current limits.

## Links

- API documentation: <https://herramient.as/api-docs>
- OpenAPI specification: <https://herramient.as/api/v1/openapi.json>
- Dynamic QR codes: <https://herramient.as/qr-dinamico>
- Guides (Spanish):
  - [Dynamic or static QR code](https://herramient.as/guias/qr-dinamico-o-estatico)
  - [Changing the link of a printed QR code](https://herramient.as/guias/cambiar-enlace-qr-impreso)
  - [How many times a QR code is scanned](https://herramient.as/guias/cuantas-veces-se-escanea-un-qr)
  - [QR code for a restaurant menu](https://herramient.as/guias/carta-restaurante-qr)

## Repository layout

```text
workflows/<category>/<workflow-name>/
├── README.md           English documentation
├── README.es.md        Spanish documentation
└── workflow.<lang>.json
scripts/validate-workflows.mjs   Static checks for workflow files
```

Each workflow JSON file name includes its language, for example `workflow.es.json`. A translated variant of a workflow lives in the same directory as `workflow.en.json`.

## Validation

Every workflow file is checked by a dependency-free Node.js script, locally and in GitHub Actions:

```sh
node scripts/validate-workflows.mjs
```

It checks JSON syntax, required fields, unique node IDs and names, connections, instance metadata, embedded credentials and common secret formats, pinned data, the inactive flag, and HTTPS for herramient.as API calls. It is a static check. It does not run workflows, call the API or guarantee that every secret is detected.

## Contributing

Contributions are welcome. Read [CONTRIBUTING.md](CONTRIBUTING.md) for the conventions for new workflows, and [SECURITY.md](SECURITY.md) for reporting security issues.

## License

The workflows, scripts and documentation in this repository are released under the [MIT License](LICENSE). The license does not cover access to the herramient.as API or any other external service.
