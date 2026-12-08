# Security policy

## Scope

This policy covers the contents of this repository: workflow JSON files, documentation and the validation script. Examples of relevant problems include:

- A committed API key, token, password or other credential.
- Personal data or private infrastructure details (hostnames, IP addresses, webhook URLs) in a workflow file.
- A workflow that sends data somewhere unexpected, or that spends credits or creates a financial obligation without the user deliberately configuring it.
- A flaw in the validation script that lets one of the problems above pass unnoticed.

Problems with the herramient.as service or API itself are outside the scope of this repository. Report them through the contact options on [herramient.as](https://herramient.as).

## Reporting a vulnerability

Please do not open a public issue or pull request for security problems.

Report them privately through GitHub's **Report a vulnerability** button in the repository's **Security** tab ([private vulnerability reporting](https://docs.github.com/en/code-security/security-advisories/guidance-on-reporting-and-writing-information-about-vulnerabilities/privately-reporting-a-security-vulnerability)). Include:

- the affected file and field, or a description of the affected behaviour;
- steps to reproduce, if applicable;
- the potential impact.

Do not include real credentials or personal data in the report.

## If you exposed your own credential

If you committed or shared your own API key by mistake, revoke it and create a new one in the [herramient.as dashboard](https://herramient.as/dashboard) immediately. Removing it from a later commit does not remove it from Git history or from copies that may already exist.

## Using these workflows safely

- Store API keys only in n8n credentials, never in node parameters or notes.
- Review a workflow before running it, especially any step that calls a paid endpoint.
- Do not share exported workflows that still contain `credentials` objects or pinned execution data.
