import type { GitHubWorkflow } from "./GitHubWorkflow";
import type { GitHubWorkflowRun } from "./GitHubWorkflowRun";
import type { AggregateString, Input } from "./Input";

const MAX_QUEUE_TIME_SECONDS = 60 * 60 * 6;

type DailySamples = {
	durations: number[];
	waiting: number[];
};

export class MermaidXYChart {
	constructor(
		private readonly workflow: GitHubWorkflow,
		private readonly runs: GitHubWorkflowRun[],
		private readonly input: Input,
	) {}

	visualize(): string {
		const includeQueueTime = this.input.includeQueueTime;
		const samples: Map<string, DailySamples> = new Map();
		for (const run of this.runs) {
			if (run.isOutlier) {
				continue;
			}
			const waiting = run.waitingDuration;
			if (
				includeQueueTime &&
				(!waiting || waiting.toSeconds() > MAX_QUEUE_TIME_SECONDS)
			) {
				continue;
			}
			const date = run.date.toLocaleDateString("en-CA", {
				month: "short",
				day: "numeric",
			});
			const sample = samples.get(date) ?? { durations: [], waiting: [] };
			sample.durations.push(run.duration.toSeconds());
			if (waiting) {
				sample.waiting.push(waiting.toSeconds());
			}
			samples.set(date, sample);
		}
		if (samples.size === 0) {
			return "";
		}
		const xAxis: string[] = [];
		const durations: number[] = [];
		const waiting: number[] = [];
		for (const [date, sample] of samples) {
			xAxis.unshift(`"${date}"`);
			durations.unshift(aggregate(this.input.aggregate, sample.durations));
			if (includeQueueTime) {
				waiting.unshift(aggregate(this.input.aggregate, sample.waiting));
			}
		}
		const status = this.input.status ? ` for status=${this.input.status}` : "";
		const yAxisTitle = includeQueueTime
			? `Duration (${this.input.aggregate} in seconds; line: queue wait)`
			: `Duration (${this.input.aggregate} in seconds)`;
		// NOTE: When drawing the chart, if the minimum and maximum values of the y-axis are the same as the actual minimum and maximum values,
		//       the transition of the chart tends to be extreme. To avoid this, allow margins for the minimum and maximum values on the y-axis
		const values = includeQueueTime ? [...durations, ...waiting] : durations;
		const yAxisMin = Math.floor(Math.min(...values) * 0.8);
		const yAxisMax = Math.floor(Math.max(...values) * 1.2);
		const plot = includeQueueTime
			? `    bar "run" [${durations.join(",")}]
    line "queue" [${waiting.join(",")}]`
			: `    bar [${durations.join(",")}]`;
		return `
\`\`\`mermaid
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
    title "${escapeMermaidTitle(this.workflow.name)} (${escapeMermaidTitle(this.workflow.path)}${status})"
    x-axis [${xAxis.join(",")}]
    y-axis "${yAxisTitle}" ${yAxisMin} --> ${yAxisMax}
${plot}
\`\`\`
`;
	}
}

const escapeMermaidTitle = (value: string): string => {
	return value
		.replace(/\\/g, "\\\\")
		.replace(/"/g, '\\"')
		.replace(/[\r\n]+/g, " ");
};

const aggregate = (method: AggregateString, seconds: number[]): number => {
	switch (method) {
		case "average":
			return getAverage(seconds);
		case "median":
			return getMedian(seconds);
		case "min":
			return getMin(seconds);
		case "max":
			return getMax(seconds);
	}
};

const getAverage = (seconds: number[]): number => {
	const sum = seconds.reduce((a, b) => a + b, 0);
	return Math.round(sum / seconds.length);
};
const getMedian = (seconds: number[]): number => {
	const sortedSeconds = seconds.toSorted();
	const mid = Math.floor(sortedSeconds.length / 2);
	// @ts-expect-error
	return sortedSeconds[mid];
};
const getMin = (seconds: number[]) => Math.min(...seconds);
const getMax = (seconds: number[]) => Math.max(...seconds);
