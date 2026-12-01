# GitHub Workflows Metrics

GitHub Workflows Metrics is a GitHub Action to measure duration of GitHub Workflows.
This will display charts for each GitHub Workflow, similar to the one shown below, on a GitHub issue.

```mermaid
---
config:
    xyChart:
        width: 900
        xAxis:
            labelPadding: 16
            labelFontSize: 8
        yAxis:
            titlePadding: 16
---
xychart-beta
    title "CI (.github/workflows/ci.yml for status=success)"
    x-axis ["Mar 6", "Mar 9", "Mar 10", "Mar 11", "Mar 12", "Mar 13", "Mar 14", "Mar 15", "Mar 16", "Mar 17", "Mar 21", "Mar 23", "Mar 24", "Mar 28", "Mar 29", "Mar 30", "Apr 3"]
    y-axis "Duration (average in seconds)" 29 --> 82
    bar [38, 39, 37, 42,41, 43, 37, 46, 38,41, 43, 38, 39, 54, 41, 42, 69]
```

## Motivation

When running CI with GitHub Actions, it's difficult to see the trend of GitHub workflow execution times.
Wouldn't it be easier to measure the results of efforts to shorten CI execution times
if this trend could be understood at a glance through a chart?
This Action was created with that motivation in mind.

## Usage

You should define a workflow like this:

```yaml
name: GitHub Workflows Metrics
on:
  workflow_dispatch:
  schedule:
    - cron: "30 10 * * *"
permissions:
  actions: read
  issues: write
jobs:
  metrics:
    runs-on: ubuntu-latest
    steps:
      - uses: yykamei/github-workflows-metrics@main
        with:
          only: ci.yml
          status: success
```

## Inputs

| Name                  | Description                                                                                      | Required | Default                  |
| --------------------- | ------------------------------------------------------------------------------------------------ | -------- | ------------------------ |
| range                 | The range of time to measure the workflows. This can be: 7days, 14days, 30days                   | false    | 30days                   |
| aggregate             | Determines how the workflow metrics should be aggregated. This can be: average, median, min, max | false    | average                  |
| only                  | Only the specified workflows will be measured. This is supposed to be comma-separated list       | false    | ""                       |
| status                | Only the workflows with the specified status will be measured.                                   | false    | ""                       |
| exclude-pull-requests | Exclude workflow runs triggered by pull requests from the metrics                                | false    | false                    |
| include-queue-time    | Show the time spent waiting for a runner as a line over the duration bars                        | false    | false                    |
| label                 | The label for GitHub issues that the GitHub Action creates                                       | false    | github-workflows-metrics |
| issue-author          | The login that authors the issue. Leave empty to accept only bot accounts                        | false    | ""                       |
| mode                  | Determines how the issue is managed. This can be: create, update                                 | false    | create                   |
| token                 | The GitHub token used to create an authenticated client                                          | false    | ${{ github.token }}      |

## Summary table

The issue also shows a table with one row per measured workflow: the number of runs, the success rate,
the 50th, 90th, and maximum duration, and how the average duration in the second half of the period
compares with the first half. Runs longer than 6 hours are excluded from both the table and the charts,
and the success rate is not shown when `status` is specified.

## Issue management

Every issue created by this action ends with an invisible
`<!-- managed-by: github-workflows-metrics -->` marker. The action only updates or closes issues that carry
the marker, have the configured label, and are authored by a bot account, so issues you create with the
same label are left alone. When you pass a personal access token as `token`, set `issue-author` to the
token's login so the action can recognize its own issue; the author is then that user instead of a bot.
Issues created by earlier versions have no marker and stay open until you close them.

By default, the action creates a new issue and then closes the previous one. With `mode: update`, it
keeps a single issue whose title has no date and rewrites its title and body on every run; earlier
versions of the body remain in the issue's edit history.

## Caveat

GitHub Workflows Metrics calculates the duration of each GitHub workflow using `run_started_at` and `updated_at` via
[List workflow runs for a workflow](https://docs.github.com/en/rest/actions/workflow-runs?apiVersion=2022-11-28#list-workflow-runs-for-a-workflow). To obtain an accurate duration,
[Get workflow run usage](https://docs.github.com/en/rest/actions/workflow-runs?apiVersion=2022-11-28#get-workflow-run-usage) should ideally be used.
However, [Get workflow run usage](https://docs.github.com/en/rest/actions/workflow-runs?apiVersion=2022-11-28#get-workflow-run-usage) consumes more rate limit points on GitHub.
Consequently, using [Get workflow run usage](https://docs.github.com/en/rest/actions/workflow-runs?apiVersion=2022-11-28#get-workflow-run-usage) would quickly reach GitHub's rate limit.
Therefore, GitHub Workflows Metrics relies on `run_started_at` and `updated_at`
for calculating duration to avoid this limitation.

When `include-queue-time` is enabled, the time between `created_at` and `run_started_at` is drawn as a
line over the duration bars. Runs without `run_started_at` and runs that waited more than 6 hours are
excluded from the chart so that a single long wait does not flatten the bars.

## Contributing

Please take a look at the [CONTRIBUTING.md](CONTRIBUTING.md). It's always a pleasure to receive any contributions 😄
