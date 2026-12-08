# Create an editable dynamic QR code with n8n

**English** · [Español](README.es.md)

An n8n workflow that creates a dynamic QR code with the [herramient.as API](https://herramient.as/api-docs) and downloads it as a high-resolution PNG.

A dynamic QR code points to a short URL instead of directly to your destination, so you can change the destination after the code is printed. The printed code keeps working. See [dynamic QR codes on herramient.as](https://herramient.as/qr-dinamico).

- **Download:** [workflow.es.json](workflow.es.json) ([raw file](https://raw.githubusercontent.com/abistama/n8n-workflows/main/workflows/qr/create-dynamic-qr/workflow.es.json))
- **Workflow language:** Spanish (node names and the sticky note)
- **Credentials:** n8n Bearer Auth with a herramient.as API key

> [!IMPORTANT]
> This workflow creates a QR code in **trial** status. It does not activate it permanently and does not spend activation credits. After the trial period, the QR code stops redirecting until you activate it. Do not print it for long-term use until it is activated.

## What it does

| Node | Type | Purpose |
| --- | --- | --- |
| Inicio manual | Manual Trigger | Starts the workflow when you click **Execute workflow**. |
| Datos del QR | Edit Fields (Set) | Defines `title` and `url` for the QR code. |
| Crear QR dinámico | HTTP Request | `POST https://herramient.as/api/v1/qr/dinamicos` with `kind: "website"`, the title, the destination URL and a black square design. |
| Descargar PNG | HTTP Request | `GET https://herramient.as/api/v1/qr/dinamicos/{code}/imagen?format=png&size=1024` and returns the image as a binary file. |
| Instrucciones | Sticky Note | Setup notes inside the canvas. |

## Use cases

Dynamic QR codes are useful when the destination may change after printing:

- **Printed marketing material:** flyers, posters and catalogues that point to a campaign page you may replace later.
- **Product packaging:** link to manuals, recipes or support pages that change between product versions.
- **Restaurant menus:** a table QR that opens the current menu, even when the menu URL changes. See the [restaurant menu guide](https://herramient.as/guias/carta-restaurante-qr) (Spanish).
- **Business cards:** link to a profile or contact page you can update without reprinting cards.
- **Real estate signs:** point a sign to the current listing and reuse it for the next property.
- **Any printed material with a URL that may change:** see [how to change the link of a printed QR code](https://herramient.as/guias/cambiar-enlace-qr-impreso) (Spanish).

This workflow is a starting point. Replace the Manual Trigger and the Edit Fields node with your own data source, such as a spreadsheet row, a form submission or a CMS event, to create QR codes from other systems. Keep the quota and trial limits below in mind before creating QR codes in bulk.

## Requirements

- An n8n instance where you can import workflows and create credentials.
- A herramient.as API key. Create one in the [dashboard](https://herramient.as/dashboard) after signing in. See the [API documentation](https://herramient.as/api-docs).

The workflow uses the HTTP Request node (type version 4.2) and the Edit Fields node (type version 3.4). It has not been tested against a specific list of n8n versions.

## Import

1. Download [workflow.es.json](workflow.es.json).
2. In n8n, create a new workflow and choose **Import from File…** from the workflow menu. You can also paste the JSON onto the canvas, or use **Import from URL…** with the [raw file URL](https://raw.githubusercontent.com/abistama/n8n-workflows/main/workflows/qr/create-dynamic-qr/workflow.es.json).

## Configure

1. **Create the credential.** In n8n, create a **Bearer Auth** credential and paste your API key into **Bearer Token** without the `Bearer ` prefix.
2. **Select the credential** in both HTTP Request nodes: **Crear QR dinámico** and **Descargar PNG**. The nodes are already set to *Generic Credential Type → Bearer Auth*; only the credential selection is missing.
3. **Edit the QR data** in **Datos del QR**:
   - `title`: an internal name for the QR code (maximum 120 characters, according to the API documentation).
   - `url`: the destination URL. The template uses `https://example.com`.
4. **Optional: change the design.** The `design` object in **Crear QR dinámico** sets `style: "square"` and `color: "#000000"`. Other design options (style, eyes, colours, icon, logo) are listed in the [API documentation](https://herramient.as/api-docs).

## Run

Click **Execute workflow**. Each execution creates **a new QR code**. Running it twice with the same data creates two separate QR codes.

## Output

- **Crear QR dinámico** returns the JSON response from the API. According to the API documentation, it includes the QR `code`, the `short_url` encoded in the image, the `status` (`trial` until activated), `trial_ends_at` and a `manage_url`. Keep `code` or `short_url` if you want to update or activate the QR code later.
- **Descargar PNG** returns the QR image as binary data: a PNG 1024 pixels wide. Open the node output, go to the **Binary** tab and download the file, or connect another node to store it (for example in cloud storage or an email attachment).

## Limitations and costs

- **Trial period.** New dynamic QR codes are free to test for **3 days**. After that, scanning the code shows a pause page until the QR code is activated.
- **Activation is not automated.** Permanent activation is a one-time payment per QR code, with no subscription. This workflow never activates a QR code. You can activate it on herramient.as or, if you choose to, through the activation endpoint described in the API documentation, which spends a purchased credit. See [herramient.as/qr-dinamico](https://herramient.as/qr-dinamico) for current prices.
- **API quota.** Every request consumes API quota. At the time of writing, the API documentation lists 1 quota unit for creating a QR code and 3 units for downloading its image, so each execution of this workflow uses 4 units. Rate limits and quota per period are described in the [API documentation](https://herramient.as/api-docs); exceeding them returns HTTP 429.
- **One QR per run.** There is no deduplication. If you adapt the workflow to process many rows, every row creates a new QR code.
- **No editing step.** The workflow creates a QR code but does not change its destination later. The API provides an update endpoint for that; see the documentation.
- **Error handling.** The workflow has no retry or error branch. An invalid field returns HTTP 422, an invalid key returns 401, and a rate limit returns 429.

## API reference

- [API documentation](https://herramient.as/api-docs)
- [OpenAPI specification](https://herramient.as/api/v1/openapi.json)
- Endpoints used: `POST /api/v1/qr/dinamicos` and `GET /api/v1/qr/dinamicos/{code}/imagen`

## Further reading (Spanish)

- [Dynamic or static QR code](https://herramient.as/guias/qr-dinamico-o-estatico)
- [Changing the link of a printed QR code](https://herramient.as/guias/cambiar-enlace-qr-impreso)
- [How many times a QR code is scanned](https://herramient.as/guias/cuantas-veces-se-escanea-un-qr)
- [QR code for a restaurant menu](https://herramient.as/guias/carta-restaurante-qr)
