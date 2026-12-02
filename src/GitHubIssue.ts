import { isManagedIssueBody } from "./IssueMarker";

type IssueParameters = {
	readonly id: number;
	readonly url: string;
	readonly number: number;
	readonly state: string;
	readonly title: string;
	readonly body: string;
	readonly author?: string;
	readonly authorType?: string;
};

/**
 * An issue returned by the GitHub REST API.
 *
 * `isManagedBy` tells whether this action owns the issue: the body must end
 * with the managed marker, and the author must be a bot unless an explicit
 * login is given for tokens that author issues as a user.
 *
 * ```ts
 * const issue = new GitHubIssue(parameters);
 * if (issue.isManagedBy(null)) {
 *   await repository.closeIssue(issue);
 * }
 * ```
 */
export class GitHubIssue {
	constructor(public readonly parameters: IssueParameters) {}

	isManagedBy(expectedAuthor: string | null): boolean {
		if (!isManagedIssueBody(this.parameters.body)) {
			return false;
		}
		if (expectedAuthor) {
			return (
				(this.parameters.author ?? "").toLowerCase() ===
				expectedAuthor.toLowerCase()
			);
		}
		return this.parameters.authorType === "Bot";
	}
}
