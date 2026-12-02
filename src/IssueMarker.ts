/**
 * Marker appended to every generated issue and matched when the action looks
 * for the issue to update or close.
 *
 * The marker alone is not proof of ownership because its text is public, so
 * `GitHubIssue.isManagedBy` also checks who authored the issue. Matching the
 * body instead of a stored issue number keeps the check stateless, and the
 * author check keeps working with GitHub App installation tokens, which cannot
 * query `GET /user`.
 *
 * ```ts
 * const body = `${report}\n\n${MANAGED_MARKER}`;
 * isManagedIssueBody(body); // true
 * ```
 */
export const MANAGED_MARKER = "<!-- managed-by: github-workflows-metrics -->";

export const isManagedIssueBody = (body: string): boolean => {
	return body.trimEnd().endsWith(MANAGED_MARKER);
};
