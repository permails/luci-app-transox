# luci-app-transox

Modern refactoring of `luci-app-transmission` for OpenWrt.

[![License](https://img.shields.io/badge/license-Apache--2.0-blue.svg)](LICENSE)
[![OpenWrt](https://img.shields.io/badge/OpenWrt-21.02%2B%20%7C%2023.05%2B%20%7C%20SNAPSHOT-brightgreen.svg)](https://openwrt.org)

## Overview

`luci-app-transox` is a modern, high-performance refactoring of OpenWrt's classic `luci-app-transmission`. It replaces the outdated legacy Web interface with a sleek, responsive dark-mode management console while providing enterprise-grade security, strict HTTPS encryption, dual web server compatibility (`nginx` and `uhttpd`), and seamless single sign-on (SSO).

## Installation

### From OpenWrt Feeds / Buildroot

1. Clone `luci-app-transox` into your OpenWrt SDK or source tree:
```bash
git clone https://github.com/permails/luci-app-transox.git package/luci-app-transox
```

2. Select the package in `menuconfig`:
```text
LuCI -> 3. Applications -> luci-app-transox
```

3. Compile the package:
```bash
make package/luci-app-transox/compile V=s
```

## Maintainer

- **Maintainer**: `permails` <logo@permails.com>
- **Repository**: [https://github.com/permails/luci-app-transox](https://github.com/permails/luci-app-transox)

## License

Licensed under the Apache License, Version 2.0. See [Makefile](Makefile) for details.
