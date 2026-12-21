<!--
SPDX-FileCopyrightText: 2021 Zextras <https://www.zextras.com>

SPDX-License-Identifier: AGPL-3.0-only
-->
<div align="center">
  <h1>Carbonio UI SDK</h1>
</div>

<p align="center">
  <a href="https://github.com/zextras/carbonio-ui-sdk/graphs/contributors" alt="Contributors">
  <img src="https://img.shields.io/github/contributors/zextras/carbonio-ui-sdk" /></a>
  <a href="https://github.com/zextras/carbonio-ui-sdk/pulse" alt="Activity">
  <img src="https://img.shields.io/github/commit-activity/m/zextras/carbonio-ui-sdk" /></a>
  <img src="https://img.shields.io/badge/license-AGPL%203-green" alt="License AGPL 3">
  <img src="https://img.shields.io/badge/project-carbonio-informational" alt="Project Carbonio">
  <a href="https://twitter.com/intent/follow?screen_name=zextras">
  <img src="https://img.shields.io/twitter/follow/zextras?style=social&logo=twitter" alt="Follow on Twitter"></a>
</p>

The Carbonio UI SDK is a collection of node scripts used for the development of Carbonio UI modules.

<h2>Getting started</h2>

Install SDK using [`pnpm`](https://www.npmjs.com/package/@zextras/carbonio-ui-sdk):

```
pnpm add @zextras/carbonio-ui-sdk
```

Build and deploy your app:

```
sdk install (-h <HOST_NAME> | -f <LOCAL_FOLDER> | -c <CONTAINER_NAME> | -k <POD_NAME> [--namespace <NAMESPACE>])
```

Build your app

```
sdk build
```

<i>The output will be placed under the `dist ` directory</i>

Deploy the app in the machine

```
sdk deploy (-h <HOST_NAME> | -f <LOCAL_FOLDER> | -c <CONTAINER_NAME> | -k <POD_NAME> [--namespace <NAMESPACE>])
```

Run your app in watch mode, proxying against a Carbonio instance

```
sdk watch -h <HOST_NAME>
```

<h2>Package version</h2>

The version written in `component.json` and in the `PKGBUILD` is the one `package.json` declares.

A repository that releases without a release commit declares the placeholder `0.0.0`: the version
then comes from the release tags of the repository, which are read from git only in this case:

- on a commit with a release tag, the version of that tag; when there are several, the one that
  triggered the CI build (`TAG_NAME`) is used;
- on any other commit, the latest release among its ancestors;
- without release tags, `0.0.0`.

A release tag is `vX.Y.Z` or, in a repository that releases several packages,
`<carbonio.name>-vX.Y.Z`. Tags with a suffix after the three numbers, such as `v1.2.3-rc.1`, are
not release tags: the version is never taken from them.

`sdk build` fails if `TAG_NAME` names a release of the package but the version to build is
another one: `package.json` declares a different version, or it declares the placeholder and git
does not report that tag on the checked-out commit.

<h2>Contributing</h2>

All contributions are accepted! Please refer to the CONTRIBUTING file, if
present, for more details on how to contribute. If the repository has a Code of
Conduct, we kindly ask to follow that one too.

<h2>License</h2>

Released under the AGPL-3.0-only license as specified here: LICENSES/AGPL-3.0-only.txt.
