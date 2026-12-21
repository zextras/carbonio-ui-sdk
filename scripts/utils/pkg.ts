/*
 * SPDX-FileCopyrightText: 2021 Zextras <https://www.zextras.com>
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */

import { readFileSync } from 'node:fs';
import path from 'node:path';

import { resolveVersion } from './version';

export type CarbonioPkg = {
	name: string;
	version: string;
	description: string;
	carbonio: {
		name?: string;
		type: string;
		priority: number;
		attrKey?: string;
		icon?: string;
		display: string;
	};
	sdk?: {
		svgr?: boolean;
	};
};

const declaredPkg = JSON.parse(
	readFileSync(path.resolve(process.cwd(), 'package.json'), 'utf-8')
) as CarbonioPkg;

// A package.json that declares the placeholder version takes the version from the release tags
export const pkg: CarbonioPkg = {
	...declaredPkg,
	version: resolveVersion(declaredPkg.version, declaredPkg.carbonio?.name)
};
