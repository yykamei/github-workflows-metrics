import { warning } from "@actions/core";
import { GitHubAPIClient } from "./GitHubAPIClient";
import type { GitHubIssue } from "./GitHubIssue";
import { GitHubIssueContent } from "./GitHubIssueContent";
import { GitHubRepository } from "./GitHubRepository";
import { Input } from "./Input";
import { WorkflowMetrics } from "./WorkflowMetrics";

const main = async () => {
	const now = new Date();
	const input = new Input();
	const mode = input.mode;
	const apiClient = new GitHubAPIClient(input.token);
	const repository = new GitHubRepository(input.owner, input.repo, apiClient);
	const workflows = await repository.getWorkflows(input.only);
	const metrics = await Promise.all(
		workflows.map(async (w) => {
			const runs = await repository.getWorkflowRuns(w, {
				status: input.status,
				created: input.range,
				excludePullRequests: input.excludePullRequests,
			});
			return new WorkflowMetrics(w, runs, input);
		}),
	);
	const issueContent = new GitHubIssueContent(
		metrics,
		mode === "update"
			? "GitHub Workflow Metrics"
			: `GitHub Workflow Metrics on ${now.toDateString()}`,
		[],
		[input.label],
		mode === "update" ? now : undefined,
	);
	const managedIssues = (await repository.getIssues([input.label])).filter(
		(issue) => issue.isManagedBy(input.issueAuthor),
	);
	const closeIssues = async (issues: GitHubIssue[]): Promise<void> => {
		for (const issue of issues) {
			await repository.closeIssue(issue);
		}
	};
	const target = managedIssues[0];
	if (mode === "update" && target) {
		await repository.updateIssue(target, issueContent);
		await closeIssues(managedIssues.slice(1));
	} else {
		if (mode === "update") {
			warning(
				"No managed issue found; creating a new one. Check label and issue-author.",
			);
		}
		await repository.createIssue(issueContent);
		await closeIssues(managedIssues);
	}
};

export default main;
