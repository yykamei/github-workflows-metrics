import { describe, expect, it } from "vitest";
import { GitHubIssue } from "../src/GitHubIssue";

const makeIssue = (overrides: {
	body: string;
	author?: string;
	authorType?: string;
}) => {
	return new GitHubIssue({
		id: 234,
		url: "https://github.com/yykamei/test-repo/issue/234",
		number: 2340,
		state: "open",
		title: "test",
		...overrides,
	});
};

describe("GitHubIssue", () => {
	it("should initialize", () => {
		const issue = new GitHubIssue({
			id: 234,
			url: "https://github.com/yykamei/test-repo/issue/234",
			number: 2340,
			state: "open",
			title: "test",
			body: "body",
		});
		expect(issue.parameters.id).toEqual(234);
		expect(issue.parameters.url).toEqual(
			"https://github.com/yykamei/test-repo/issue/234",
		);
		expect(issue.parameters.number).toEqual(2340);
		expect(issue.parameters.state).toEqual("open");
		expect(issue.parameters.title).toEqual("test");
		expect(issue.parameters.body).toEqual("body");
	});

	it("should detect an issue managed by a bot", () => {
		const managed = makeIssue({
			body: "body\n\n<!-- managed-by: github-workflows-metrics -->",
			author: "github-actions[bot]",
			authorType: "Bot",
		});
		expect(managed.isManagedBy(null)).toBe(true);
	});

	it("should not detect an issue created by a person", () => {
		const notManaged = makeIssue({
			body: "body\n\n<!-- managed-by: github-workflows-metrics -->",
			author: "yykamei",
			authorType: "User",
		});
		expect(notManaged.isManagedBy(null)).toBe(false);
	});

	it("should detect an issue managed by the expected author", () => {
		const managed = makeIssue({
			body: "body\n\n<!-- managed-by: github-workflows-metrics -->",
			author: "yykamei",
			authorType: "User",
		});
		expect(managed.isManagedBy("yykamei")).toBe(true);
		expect(managed.isManagedBy("YYKAMEI")).toBe(true);
		expect(managed.isManagedBy("someone-else")).toBe(false);
	});

	it("should not detect a marker that is not at the end", () => {
		const notManaged = makeIssue({
			body: "<!-- managed-by: github-workflows-metrics -->\n\nbody",
			author: "github-actions[bot]",
			authorType: "Bot",
		});
		expect(notManaged.isManagedBy(null)).toBe(false);
	});

	it("should not detect an issue without the marker", () => {
		const notManaged = makeIssue({
			body: "body",
			author: "github-actions[bot]",
			authorType: "Bot",
		});
		expect(notManaged.isManagedBy(null)).toBe(false);
	});
});
