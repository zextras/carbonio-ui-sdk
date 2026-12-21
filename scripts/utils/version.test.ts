/*
 * SPDX-FileCopyrightText: 2026 Zextras <https://www.zextras.com>
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { assertReleaseVersion, readReleaseTags, resolveVersion, versionOfTag } from './version';

const packageName = 'carbonio-tasks-ui';

// Jenkins sets TAG_NAME on the build of a tag, and the functions read it by default
beforeEach((): void => {
	vi.stubEnv('TAG_NAME', undefined);
});

afterEach((): void => {
	vi.unstubAllEnvs();
});

describe('versionOfTag', () => {
	it('should read the version of a vX.Y.Z tag', () => {
		expect(versionOfTag('v1.2.3')).toBe('1.2.3');
	});

	it('should read the version of a tag prefixed with the package name', () => {
		expect(versionOfTag('carbonio-tasks-ui-v0.3.0', packageName)).toBe('0.3.0');
	});

	it('should read the version of a vX.Y.Z tag when the package has a name', () => {
		expect(versionOfTag('v1.2.3', packageName)).toBe('1.2.3');
	});

	it('should ignore the tag of another package', () => {
		expect(versionOfTag('carbonio-search-ui-v0.2.0', packageName)).toBeUndefined();
	});

	it('should ignore a prefixed tag when the package has no name', () => {
		expect(versionOfTag('undefined-v1.2.3')).toBeUndefined();
	});

	it.each([
		['a pre-release tag', 'v1.2.3-rc.1'],
		['a devel tag', 'v1.2.3-devel.4'],
		['a tag with build metadata', 'v1.2.3+abc'],
		['a tag with leading zeros', 'v01.2.3'],
		['a tag with two numbers', 'v1.2'],
		['a tag with four numbers', 'v1.2.3.4'],
		['a tag without the v', '1.2.3'],
		['a tag that is not a version', 'vnext'],
		['an empty tag', '']
	])('should ignore %s', (_description, tag) => {
		expect(versionOfTag(tag)).toBeUndefined();
	});
});

describe('resolveVersion', () => {
	const placeholder = '0.0.0';

	it('should keep the version of package.json when it is not the placeholder', () => {
		const tags = { head: ['v1.3.0'], merged: ['v1.3.0', 'v1.2.3'] };
		expect(resolveVersion('1.2.3', undefined, () => tags)).toBe('1.2.3');
	});

	it('should not read the tags when package.json does not declare the placeholder', () => {
		const readTags = vi.fn(() => ({ head: ['v1.3.0'], merged: ['v1.3.0'] }));
		resolveVersion('1.2.3', undefined, readTags);
		expect(readTags).not.toHaveBeenCalled();
	});

	it.each([
		['a pre-release placeholder', '0.0.0-semantically-released'],
		['a version that is not valid', 'dev'],
		['a version lower than the latest release', '1.0.0']
	])('should keep %s declared in package.json', (_description, declared) => {
		const tags = { head: [], merged: ['v3.1.0'] };
		expect(resolveVersion(declared, undefined, () => tags)).toBe(declared);
	});

	it('should take the version of the release tag of the commit', () => {
		const tags = { head: ['v1.3.0'], merged: ['v1.3.0', 'v1.2.3'] };
		expect(resolveVersion(placeholder, undefined, () => tags)).toBe('1.3.0');
	});

	it('should take the latest release among the ancestors when the commit has no release tag', () => {
		const tags = { head: [], merged: ['v1.2.2', 'v1.2.3', 'v1.1.0'] };
		expect(resolveVersion(placeholder, undefined, () => tags)).toBe('1.2.3');
	});

	it('should order the releases by version and not by name', () => {
		const tags = { head: [], merged: ['v1.0.9', 'v1.0.10'] };
		expect(resolveVersion(placeholder, undefined, () => tags)).toBe('1.0.10');
	});

	it('should consider only the releases of its own package', () => {
		const tags = {
			head: ['carbonio-search-ui-v0.9.0'],
			merged: ['carbonio-search-ui-v0.9.0', 'carbonio-tasks-ui-v0.2.15']
		};
		expect(resolveVersion(placeholder, packageName, () => tags)).toBe('0.2.15');
	});

	it('should skip a pre-release tag on the commit', () => {
		const tags = { head: ['v1.3.0-rc.1'], merged: ['v1.3.0-rc.1', 'v1.2.3'] };
		expect(resolveVersion(placeholder, undefined, () => tags)).toBe('1.2.3');
	});

	it('should keep the placeholder when there are no release tags', () => {
		expect(resolveVersion(placeholder, undefined, () => ({ head: [], merged: [] }))).toBe(
			placeholder
		);
	});
});

describe('readReleaseTags', () => {
	const listTags =
		(head: string[], merged: string[]) =>
		(args: string): string[] =>
			args === '--points-at HEAD' ? head : merged;

	it('should read the tags of the commit and of its ancestors from git', () => {
		const tags = readReleaseTags(undefined, listTags(['v1.2.3'], ['v1.2.3', 'v1.2.2']));
		expect(tags).toEqual({ head: ['v1.2.3'], merged: ['v1.2.3', 'v1.2.2'] });
	});

	it('should keep only the tag that triggered the CI build when the commit has several', () => {
		const tags = readReleaseTags('v1.2.3', listTags(['v1.2.3', 'v1.2.4'], ['v1.2.3', 'v1.2.4']));
		expect(tags.head).toEqual(['v1.2.3']);
	});

	it('should ignore a TAG_NAME that is not a tag of the commit', () => {
		const tags = readReleaseTags('v9.9.9', listTags([], ['v1.2.3']));
		expect(tags.head).toEqual([]);
	});

	it('should fall back to the tags of the commit when TAG_NAME is not one of them', () => {
		const tags = readReleaseTags('v9.9.9', listTags(['v1.2.4'], ['v1.2.4', 'v1.2.3']));
		expect(tags.head).toEqual(['v1.2.4']);
	});
});

describe('assertReleaseVersion', () => {
	it('should accept the version of the tag that triggered the CI build', () => {
		expect(() => assertReleaseVersion('1.2.3', undefined, 'v1.2.3')).not.toThrow();
	});

	it('should fail when the version to build is not the one of the tag that triggered the CI build', () => {
		expect(() => assertReleaseVersion('1.2.2', undefined, 'v1.2.3')).toThrow(
			'TAG_NAME is v1.2.3, which expects version 1.2.3, but the version to build is 1.2.2'
		);
	});

	it('should fail when package.json declares a version other than the one of the tag', () => {
		expect(() => assertReleaseVersion('1.2.2', undefined, 'v1.2.3')).toThrow(
			'package.json must declare 1.2.3, or 0.0.0 with the tag on the checked-out commit'
		);
	});

	it('should accept any version when the build was not triggered by a tag', () => {
		expect(() => assertReleaseVersion('1.2.2', undefined, undefined)).not.toThrow();
	});

	it('should accept any version when the tag is not a release tag', () => {
		expect(() => assertReleaseVersion('1.2.2', undefined, 'v1.2.3-rc.1')).not.toThrow();
	});

	it('should accept any version when the tag is a release of another package', () => {
		expect(() =>
			assertReleaseVersion('0.2.15', packageName, 'carbonio-search-ui-v0.2.0')
		).not.toThrow();
	});
});
