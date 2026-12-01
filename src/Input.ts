import { getInput, type InputOptions } from "@actions/core";
import { context } from "@actions/github";
import type { WorkflowStatus } from "./APIClient";

export type RangeString = "7days" | "14days" | "30days";
export type AggregateString = "average" | "median" | "min" | "max";
export type ModeString = "create" | "update";

export class Input {
	constructor(
		private readonly ctx: typeof context = context,
		private readonly getInputFn: (
			name: string,
			options?: InputOptions,
		) => string = getInput,
	) {}

	get owner(): string {
		return this.ctx.repo.owner;
	}

	get repo(): string {
		return this.ctx.repo.repo;
	}

	get label(): string {
		const label = this.getInputFn("label").trim();
		if (label.length === 0) {
			throw new Error("label must not be empty");
		}
		return label;
	}

	get issueAuthor(): string | null {
		const author = this.getInputFn("issue-author").trim();
		return author.length > 0 ? author : null;
	}

	get mode(): ModeString {
		const s = this.getInputFn("mode");
		switch (s) {
			case "create":
			case "update":
				return s;
			default:
				throw new Error("mode must be one of create or update");
		}
	}

	get only(): string[] | null {
		const only = this.getInputFn("only");
		if (only.length === 0) {
			return null;
		}
		return only.split(/\s*,\s*/);
	}

	get excludePullRequests(): boolean {
		return this.getBoolean("exclude-pull-requests");
	}

	get includeQueueTime(): boolean {
		return this.getBoolean("include-queue-time");
	}

	private getBoolean(name: string): boolean {
		const s = this.getInputFn(name);
		switch (s) {
			case "true":
				return true;
			case "false":
			case "":
				return false;
			default:
				throw new Error(`${name} must be true or false`);
		}
	}

	get status(): WorkflowStatus | undefined {
		const s = this.getInputFn("status");
		switch (s) {
			case "queued":
				return s;
			case "in_progress":
				return s;
			case "completed":
				return s;
			case "action_required":
				return s;
			case "cancelled":
				return s;
			case "failure":
				return s;
			case "neutral":
				return s;
			case "skipped":
				return s;
			case "stale":
				return s;
			case "success":
				return s;
			case "timed_out":
				return s;
			case "requested":
				return s;
			case "waiting":
				return s;
			case "pending":
				return s;
			default:
				return undefined;
		}
	}

	get range(): RangeString {
		const s = this.getInputFn("range");
		switch (s) {
			case "7days":
				return s;
			case "14days":
				return s;
			case "30days":
				return s;
			default:
				throw new Error("range must be one of 7days, 14days, or 30days");
		}
	}

	get aggregate(): AggregateString {
		const s = this.getInputFn("aggregate");
		switch (s) {
			case "average":
				return s;
			case "median":
				return s;
			case "min":
				return s;
			case "max":
				return s;
			default:
				throw new Error("range must be one of average, median, min, or max");
		}
	}

	get token(): string {
		return this.getInputFn("token", { required: true });
	}
}
