import type { WorkflowMetrics } from "./WorkflowMetrics";

const SUMMARY_HEADER = `| Workflow | Runs | Success | p50 | p90 | Max | Trend (first → second half) |
| --- | --- | --- | --- | --- | --- | --- |`;

export class GitHubIssueContent {
	constructor(
		private readonly metrics: WorkflowMetrics[],
		public readonly title: string,
		public readonly assignees?: string[],
		public readonly labels?: string[],
	) {}

	get body(): string {
		const chunks: string[] = [];
		const rows = this.metrics
			.filter((metric) => !metric.isEmpty)
			.map((metric) => metric.summaryRow);
		if (rows.length > 0) {
			chunks.push([SUMMARY_HEADER, ...rows].join("\n"));
		}
		for (const metric of this.metrics) {
			const chart = metric.chartMarkdown;
			if (chart) {
				chunks.push(chart);
			}
		}
		return chunks.join("\n");
	}
}
