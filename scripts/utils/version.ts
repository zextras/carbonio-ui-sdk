/*
 * SPDX-FileCopyrightText: 2026 Zextras <https://www.zextras.com>
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */

import { execSync } from 'node:child_process';
import semver from 'semver';

export type ReleaseTags = {
	/** Tags of the commit being built: the one that triggered the CI build, if any, or all of them */
	head: string[];
	/** Tags of the commit being built and of its ancestors */
	merged: string[];
};

/**
 * The version a release tag names: `v1.2.3` or, in a repository that releases several packages,
 * `<name>-v1.2.3`. Undefined for any other tag, pre-release tags (`v1.2.3-rc.1`) included.
 */
export const versionOfTag = (tag: string, name?: string): string | undefined => {
	const prefixes = name ? [`${name}-v`, 'v'] : ['v'];
	const prefix = prefixes.find((candidate) => tag.startsWith(candidate));
	const version = prefix === undefined ? '' : tag.slice(prefix.length);
	return /^\d+\.\d+\.\d+$/.test(version) ? (semver.valid(version) ?? undefined) : undefined;
};

const highestVersion = (tags: string[], name?: string): string | undefined =>
	semver.rsort(
		tags
			.map((tag) => versionOfTag(tag, name))
			.filter((version): version is string => version !== undefined)
	)[0];

const gitTags = (args: string): string[] => {
	try {
		return execSync(`git tag ${args}`, { stdio: ['ignore', 'pipe', 'ignore'] })
			.toString()
			.split('\n')
			.map((tag) => tag.trim())
			.filter((tag) => tag !== '');
	} catch {
		return [];
	}
};

export const readReleaseTags = (
	tagName: string | undefined = process.env.TAG_NAME,
	listTags: (args: string) => string[] = gitTags
): ReleaseTags => {
	const head = listTags('--points-at HEAD');
	return {
		// TAG_NAME only picks one of the tags git reports on the commit: alone it proves nothing
		head: tagName !== undefined && head.includes(tagName) ? [tagName] : head,
		merged: listTags('--merged HEAD')
	};
};

/** The version a repository that releases without a release commit keeps in package.json */
export const PLACEHOLDER_VERSION = '0.0.0';

/**
 * The version to build. It is the one package.json declares, unless that is the placeholder: then
 * it comes from the release tags, which are read only in that case:
 * - on a release commit, the version its tag names;
 * - otherwise the latest released version among the ancestors, like the one a release commit
 *   would have left in package.json;
 * - the placeholder itself when the package has no release yet.
 */
export const resolveVersion = (
	declared: string,
	name: string | undefined,
	readTags: () => ReleaseTags = readReleaseTags
): string => {
	if (declared !== PLACEHOLDER_VERSION) {
		return declared;
	}
	const tags = readTags();
	return highestVersion(tags.head, name) ?? highestVersion(tags.merged, name) ?? declared;
};

/**
 * Fails when the CI build of a release tag of this package would not build the version of that
 * tag. Either git does not report the tag on the checked-out commit, so the package would carry
 * the version of an earlier release, or package.json declares another version.
 */
export const assertReleaseVersion = (
	version: string,
	name: string | undefined,
	tagName: string | undefined = process.env.TAG_NAME
): void => {
	const expected = tagName === undefined ? undefined : versionOfTag(tagName, name);
	if (expected !== undefined && expected !== version) {
		throw new Error(
			`TAG_NAME is ${tagName}, which expects version ${expected}, but the version to build is ${version}: ` +
				`package.json must declare ${expected}, or ${PLACEHOLDER_VERSION} with the tag on the checked-out commit (fetch the tags of the repository).`
		);
	}
};
