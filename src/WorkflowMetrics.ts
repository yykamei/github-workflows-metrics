import { Duration } from "./Duration";
import type { GitHubWorkflow } from "./GitHubWorkflow";
import type { GitHubWorkflowRun } from "./GitHubWorkflowRun";
import type { Input } from "./Input";
import { escapeTableCell } from "./MarkdownEscaping";
import { MermaidXYChart } from "./MermaidXYChart";

/**
 * Metrics for a single workflow: its chart and one row of the summary table.
 *
 * Build it from a workflow, its runs, and the action inputs, then read
 * `chartMarkdown` and `summaryRow`. `GitHubIssueContent` composes both into
 * the issue body, so the table and the chart always use the same runs and the
 * same outlier rule.
 *
 * ```ts
 * const metrics = new WorkflowMetrics(workflow, runs, input);
 * metrics.chartMarkdown;
 * metrics.summaryRow;
 * ```
 */
export class WorkflowMetrics {
	private readonly chart: MermaidXYChart;
	private readonly runs: GitHubWorkflowRun[];

	constructor(
		private readonly workflow: GitHubWorkflow,
		runs: GitHubWorkflowRun[],
		private readonly input: Input,
	) {
		this.chart = new MermaidXYChart(workflow, runs, input);
		this.runs = runs.filter((run) => !run.isOutlier);
	}

	get isEmpty(): boolean {
		return this.runs.length === 0;
	}

	get chartMarkdown(): string {
		return this.chart.visualize();
	}

	get summaryRow(): string {
		if (this.isEmpty) {
			return "";
		}
		const durations = this.runs
			.map((run) => run.duration.milliseconds)
			.toSorted((a, b) => a - b);
		const cells = [
			escapeTableCell(this.workflow.name),
			String(this.runs.length),
			this.successRate(),
			formatDuration(percentile(durations, 50)),
			formatDuration(percentile(durations, 90)),
			formatDuration(percentile(durations, 100)),
			this.trend(),
		];
		return `| ${cells.join(" | ")} |`;
	}

	private successRate(): string {
		if (this.input.status) {
			return "—";
		}
		const successes = this.runs.filter(
			(run) => run.parameters.conclusion === "success",
		).length;
		return `${Math.round((successes / this.runs.length) * 100)}%`;
	}

	private trend(): string {
		if (this.runs.length < 4) {
			return "—";
		}
		const half = Math.floor(this.runs.length / 2);
		const sorted = this.runs.toSorted(
			(a, b) => a.date.getTime() - b.date.getTime(),
		);
		const first = average(
			sorted.slice(0, half).map((run) => run.duration.milliseconds),
		);
		const second = average(
			sorted
				.slice(sorted.length - half)
				.map((run) => run.duration.milliseconds),
		);
		if (first === 0) {
			return "—";
		}
		const change = Math.round(((second - first) / first) * 100);
		return `${change >= 0 ? "+" : ""}${change}%`;
	}
}

const percentile = (sorted: number[], p: number): number => {
	const index = Math.ceil((p / 100) * sorted.length) - 1;
	return sorted[Math.max(index, 0)] ?? 0;
};

const formatDuration = (milliseconds: number): string => {
	return new Duration(milliseconds).toHumanReadableFormat();
};

const average = (values: number[]): number => {
	return values.reduce((a, b) => a + b, 0) / values.length;
};
