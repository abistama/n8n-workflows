# Contributing

Thank you for helping improve this collection. This guide explains how to add or change a workflow.

## What makes a good workflow

Prefer complete, useful automation scenarios over minimal API demonstrations. A good workflow solves a real task from start to finish, for example by taking data from a source, calling the API and delivering the result somewhere useful.

Every workflow must:

- Work when imported into n8n and configured with the user's own credentials.
- Use native n8n nodes and credentials where possible.
- Explain its setup in a sticky note inside the workflow.
- Make costs visible. **Any step that consumes paid credits or creates a financial obligation, such as activating a paid resource, must be documented in both READMEs and must not run unless the user deliberately configures it.** It must not run by default after import.

## Adding a workflow

1. **Create a directory** in the right product category, using lowercase English words separated by hyphens:

   ```text
   workflows/<category>/<workflow-name>/
   ```

   Create a new category only when you add its first workflow.

2. **Export the workflow from n8n.** Build and test it in n8n, then export it as JSON (**Download** in the workflow menu). Name the file after the language used in node names and notes: `workflow.es.json`, `workflow.en.json`, and so on.

3. **Remove instance-specific data and credentials.** Delete:

   - the root-level `id`, `versionId` and `meta` fields;
   - every node-level `credentials` object;
   - any `webhookId` and any pinned execution data (`pinData` must be `{}`).

   Keep node IDs, names, types, type versions, parameters, connections and settings. Keep the authentication declarations so users only need to select their credential, for example:

   ```json
   {
     "authentication": "genericCredentialType",
     "genericAuthType": "httpBearerAuth"
   }
   ```

   Make sure `active` is `false`, and that no API keys, tokens, passwords, personal data, internal hostnames, private IP addresses or private webhook URLs remain in any parameter or note. Use placeholder data such as `https://example.com`.

4. **Document it in English and Spanish.** Add `README.md` and `README.es.md` with a link to each other at the top. Use the [dynamic QR workflow](workflows/qr/create-dynamic-qr/README.md) as a model. Cover what it does, use cases, required credentials, import, configuration, execution, expected output, limitations and costs, and links to the relevant API documentation and the JSON file. Then add a row to the catalog in both root READMEs.

5. **Run the validator** with Node.js (no dependencies needed):

   ```sh
   node scripts/validate-workflows.mjs
   ```

   Fix every reported error. The validator is a static check; it does not replace testing the workflow in n8n or reviewing the file for secrets.

6. **Open a pull request.** Describe what the workflow does, how you tested it, and any step that uses paid credits or quota.

## Translations

A translated variant of an existing workflow goes in the same directory, for example `workflow.en.json` next to `workflow.es.json`. Only translate node names and notes; do not change the behaviour. Update both READMEs to list the new file.

## Changing an existing workflow

Keep changes minimal and explain them in the pull request. Do not change API requests, defaults or behaviour unless that is the purpose of the change.

## Documentation style

Write clear, factual documentation. Describe only features that exist, avoid marketing language, and do not include prices or limits that are not in the official [API documentation](https://herramient.as/api-docs). Link to the documentation instead of copying values that may change.

## Security

Never commit real credentials. If you find a security problem, follow [SECURITY.md](SECURITY.md) instead of opening a public issue.

## License

By contributing, you agree that your contributions are licensed under the [MIT License](LICENSE).
