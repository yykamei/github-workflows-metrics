/**
 * Escapes untrusted text before it is embedded in the Markdown fragments of an
 * issue body.
 *
 * `escapeTableCell` neutralizes HTML, code spans, link syntax, and table cell
 * separators so a workflow name cannot alter the generated report.
 * `escapeMermaidTitle` keeps a value inside a Mermaid title instead of letting
 * it close the chart.
 *
 * ```ts
 * const row = `| ${escapeTableCell(workflow.name)} |`;
 * const chart = `    title "${escapeMermaidTitle(workflow.name)}"`;
 * ```
 */
export const escapeTableCell = (value: string): string => {
	return value
		.replace(/&/g, "&amp;")
		.replace(/</g, "&lt;")
		.replace(/>/g, "&gt;")
		.replace(/@/g, "&#64;")
		.replace(/`/g, "&#96;")
		.replace(/\\/g, "\\\\")
		.replace(/\|/g, "\\|")
		.replace(/\[/g, "\\[")
		.replace(/\]/g, "\\]")
		.replace(/[\r\n]+/g, " ");
};

export const escapeMermaidTitle = (value: string): string => {
	return value
		.replace(/\\/g, "\\\\")
		.replace(/"/g, '\\"')
		.replace(/[\r\n]+/g, " ");
};
