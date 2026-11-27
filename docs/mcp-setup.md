# MCP setup: GitHub and Jira/Confluence

`.mcp.json` in the repository root defines two remote MCP servers for everyone. It contains
**no credentials** — only a placeholder that is filled from each developer's environment.

```json
{
  "mcpServers": {
    "github": {
      "type": "http",
      "url": "https://api.githubcopilot.com/mcp/",
      "headers": { "Authorization": "Bearer ${GITHUB_PAT}" }
    },
    "atlassian": {
      "type": "http",
      "url": "https://mcp.atlassian.com/v2/mcp"
    }
  }
}
```

Claude Code expands `${VAR}` (and `${VAR:-default}`) from the environment when it starts.
If a variable is not set, the literal text stays and `claude mcp list` shows a warning.

## Approving project servers

Servers from a project's `.mcp.json` are not trusted automatically. On the first start in
the repository, Claude Code asks each developer which of them to enable. To revisit that
choice: `claude mcp reset-project-choices`.

We deliberately do **not** set `enableAllProjectMcpServers` in the shared settings: a change
to `.mcp.json` in a PR should not silently connect every developer to a new server.

## GitHub

1. Create a **fine-grained personal access token** limited to the repositories you work on.
   Start read-only (contents, pull requests, issues: read). Add write scopes only when the
   team agrees Claude should, e.g., comment on issues.
2. Export it in your shell profile or a local secrets manager — **not** in the repository:

   ```bash
   export GITHUB_PAT="…"        # e.g. in ~/.zshrc, or via your password manager's CLI
   ```

3. Restart Claude Code, run `/mcp`, check that `github` is connected.

Even with a token that could push, `git push` from the terminal still goes through the
permission rules. MCP tools have their own permission names (`mcp__github__…`); add `ask`
or `deny` rules for write tools if your token has write scopes.

## Jira and Confluence (Atlassian)

The Atlassian remote MCP server uses **OAuth 2.1 in the browser**, so there is no token in
any file.

1. Start Claude Code in the repository, accept the `atlassian` server.
2. Run `/mcp`, select `atlassian`, authenticate in the browser with your work account.
3. Claude can now read tickets (`/spec-to-tasks PROJ-123`) and Confluence pages, limited to
   what your Atlassian account can see.

Notes:

- Your Atlassian admin may need to allow the MCP server for your site first.
- API-token authentication exists but must be enabled by an admin and offers fewer tools.
  If you use it, put the header in your **personal** config
  (`claude mcp add … --scope user`), never in `.mcp.json`.
- If you use the sandbox, the Atlassian docs list additional domains to allow
  (`api.media.atlassian.com`, `*.frontend.public.atl-paas.net`).

## Personal servers

Servers only you use go into your user scope (`claude mcp add --scope user …`) and stay out
of the repository. Team-wide servers are added via PR to `.mcp.json`, reviewed by the
security owners.

## Troubleshooting

| Symptom                                | Check                                                        |
| -------------------------------------- | ------------------------------------------------------------ |
| `github` fails with 401                | `echo ${GITHUB_PAT:+set}` in the shell you started from      |
| Server not listed in `/mcp`            | You declined it earlier → `claude mcp reset-project-choices` |
| Atlassian asks to log in every session | Complete the browser flow from `/mcp`, not from a link       |
| Warning about unexpanded `${…}`        | Variable missing in the environment Claude was started in    |
