---
name: spec-to-tasks
description: Turn a feature spec, ticket text or ticket key into an ordered, reviewable task list with acceptance criteria. Use when someone hands over a spec and asks how to build it.
argument-hint: '[spec file, ticket key or pasted text]'
context: fork
agent: planner
---

Create an implementation plan for: $ARGUMENTS

Steps:

1. If the argument is a file path, read it. If it looks like a ticket key and the Atlassian
   MCP server is connected, read the ticket. Otherwise treat the argument as the spec text.
2. Follow the planner's output format exactly.
3. If there are open questions that change the design, return only those.

The plan is a proposal. A human approves it before implementation starts.
