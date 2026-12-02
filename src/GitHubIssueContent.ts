import { MANAGED_MARKER } from "./IssueMarker";
import type { WorkflowMetrics } from "./WorkflowMetrics";

const SUMMARY_HEADER = `| Workflow | Runs | Success | p50 | p90 | Max | Trend (first → second half) |
| --- | --- | --- | --- | --- | --- | --- |`;

/**
 * The body of the issue that reports workflow metrics.
 *
 * `body` renders the summary table, one chart per workflow, and the marker that
 * identifies the issue as managed by this action. Pass `updatedAt` when the
 * issue is rewritten in place so readers can see when the report was refreshed.
 *
 * ```ts
 * const content = new GitHubIssueContent(metrics, "GitHub Workflow Metrics");
 * await repository.createIssue(content);
 * ```
 */
export class GitHubIssueContent {
	constructor(
		private readonly metrics: WorkflowMetrics[],
		public readonly title: string,
		public readonly assignees?: string[],
		public readonly labels?: string[],
		private readonly updatedAt?: Date,
	) {}

	get body(): string {
		const sections: string[] = [];
		if (this.updatedAt) {
			sections.push(`Updated on ${this.updatedAt.toDateString()}`);
		}
		const rows = this.metrics
			.filter((metric) => !metric.isEmpty)
			.map((metric) => metric.summaryRow);
		if (rows.length > 0) {
			sections.push([SUMMARY_HEADER, ...rows].join("\n"));
		}
		for (const metric of this.metrics) {
			const chart = metric.chartMarkdown.trim();
			if (chart) {
				sections.push(chart);
			}
		}
		sections.push(MANAGED_MARKER);
		return sections.join("\n\n");
	}
}
