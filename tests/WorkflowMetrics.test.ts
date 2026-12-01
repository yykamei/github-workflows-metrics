import { context } from "@actions/github";
import { describe, expect, it, vi } from "vitest";
import { DateTime } from "../src/DateTime";
import { GitHubWorkflow } from "../src/GitHubWorkflow";
import { GitHubWorkflowRun } from "../src/GitHubWorkflowRun";
import { Input } from "../src/Input";
import { WorkflowMetrics } from "../src/WorkflowMetrics";

const makeInput = (status: string): Input => {
	vi.spyOn(context, "repo", "get").mockReturnValue({
		owner: "yykamei",
		repo: "test-repo",
	});
	const getInput = vi.fn((key: string) => {
		switch (key) {
			case "status":
				return status;
			case "include-queue-time":
				return "";
			case "aggregate":
				return "average";
			default:
				throw new Error("Unsupported key");
		}
	});
	return new Input(context, getInput);
};

const makeRun = (
	createdAt: string,
	updatedAt: string,
	conclusion: string,
): GitHubWorkflowRun => {
	return new GitHubWorkflowRun({
		id: 123,
		runNumber: 200,
		name: null,
		displayTitle: "abc",
		path: "abc.yml",
		event: "push",
		conclusion,
		workflowId: 88,
		createdAt: new DateTime(createdAt),
		updatedAt: new DateTime(updatedAt),
		runStartedAt: new DateTime(createdAt),
	});
};

describe("WorkflowMetrics", () => {
	it("should summarize the runs", () => {
		const metrics = new WorkflowMetrics(
			new GitHubWorkflow(88, "ABC", "abc.yml"),
			[
				makeRun("2024-02-19T08:00:00Z", "2024-02-19T08:01:40Z", "success"),
				makeRun("2024-02-20T08:00:00Z", "2024-02-20T08:03:20Z", "success"),
				makeRun("2024-02-21T08:00:00Z", "2024-02-21T08:05:00Z", "failure"),
				makeRun("2024-02-22T08:00:00Z", "2024-02-22T08:06:40Z", "success"),
				makeRun("2024-02-23T08:00:00Z", "2024-02-23T08:08:20Z", "success"),
			],
			makeInput(""),
		);
		expect(metrics.summaryRow).toEqual(
			"| ABC | 5 | 80% | 5m 0s | 8m 20s | 8m 20s | +200% |",
		);
		expect(metrics.isEmpty).toBe(false);
	});

	it("should not show the success rate when status is specified", () => {
		const metrics = new WorkflowMetrics(
			new GitHubWorkflow(88, "ABC", "abc.yml"),
			[makeRun("2024-02-19T08:00:00Z", "2024-02-19T08:01:40Z", "failure")],
			makeInput("failure"),
		);
		expect(metrics.summaryRow).toEqual(
			"| ABC | 1 | — | 1m 40s | 1m 40s | 1m 40s | — |",
		);
	});

	it("should escape the workflow name for a table cell", () => {
		const metrics = new WorkflowMetrics(
			new GitHubWorkflow(88, "A | B", "abc.yml"),
			[makeRun("2024-02-19T08:00:00Z", "2024-02-19T08:01:40Z", "success")],
			makeInput(""),
		);
		expect(metrics.summaryRow).toEqual(
			"| A \\| B | 1 | 100% | 1m 40s | 1m 40s | 1m 40s | — |",
		);
	});

	it("should not show a trend with too few runs", () => {
		const metrics = new WorkflowMetrics(
			new GitHubWorkflow(88, "ABC", "abc.yml"),
			[
				makeRun("2024-02-19T08:00:00Z", "2024-02-19T08:01:40Z", "success"),
				makeRun("2024-02-20T08:00:00Z", "2024-02-20T08:03:20Z", "success"),
				makeRun("2024-02-21T08:00:00Z", "2024-02-21T08:05:00Z", "success"),
			],
			makeInput(""),
		);
		expect(metrics.summaryRow).toEqual(
			"| ABC | 3 | 100% | 3m 20s | 5m 0s | 5m 0s | — |",
		);
	});

	it("should escape HTML and Markdown in the workflow name", () => {
		const metrics = new WorkflowMetrics(
			new GitHubWorkflow(
				88,
				`<a href="https://example.com">x</a> & <!-- hi --> \`code\` | [link](https://example.com) @yykamei`,
				"abc.yml",
			),
			[makeRun("2024-02-19T08:00:00Z", "2024-02-19T08:01:40Z", "success")],
			makeInput(""),
		);
		expect(metrics.summaryRow).toEqual(
			`| &lt;a href="https://example.com"&gt;x&lt;/a&gt; &amp; &lt;!-- hi --&gt; &#96;code&#96; \\| \\[link\\](https://example.com) &#64;yykamei | 1 | 100% | 1m 40s | 1m 40s | 1m 40s | — |`,
		);
	});

	it("should be empty when all runs are outliers", () => {
		const metrics = new WorkflowMetrics(
			new GitHubWorkflow(88, "ABC", "abc.yml"),
			[makeRun("2024-02-19T00:00:00Z", "2024-02-19T07:00:00Z", "success")],
			makeInput(""),
		);
		expect(metrics.isEmpty).toBe(true);
		expect(metrics.chartMarkdown).toEqual("");
	});
});
