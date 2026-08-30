# luci-app-transox

Modern, high-performance LuCI management application and Web UI for BitTorrent client powered by Transmission on OpenWrt.

[![License](https://img.shields.io/badge/license-Apache--2.0-blue.svg)](LICENSE)
[![OpenWrt](https://img.shields.io/badge/OpenWrt-21.02%2B%20%7C%2023.05%2B%20%7C%20SNAPSHOT-brightgreen.svg)](https://openwrt.org)

## Features

- **Transmission 4.x Engine**: High performance, lightweight resource footprint, full PT/BT compatibility.
- **Modern Web Console**: Elevated dark-themed single-page management application (SPA) with real-time speed charts and task inspection.
- **Strict HTTPS Architecture**: Out-of-the-box secure SSL/TLS gateway on dedicated port with automatic HTTP-to-HTTPS upgrade (Error 497).
- **Dual Web Server Support**: Fully compatible with both `uhttpd` (isolated instance) and `nginx` environments.
- **Dynamic Certificate Synchronization**: Automatically follows and inherits OpenWrt / ACME / custom domain SSL certificates with zero user configuration.
- **Smart Partition Auto-Detection**: Autonomously detects and mounts external USB drives, hard disks, NVMe, and EMMC storage partitions (`>= 4GB`).
- **Seamless Single Sign-On (SSO)**: One-click secure token login from OpenWrt LuCI interface with automatic URL cleanup.
- **Internationalization (i18n)**: Full multilingual support (English, Simplified Chinese, Traditional Chinese, and 40+ languages).

## Installation

### From OpenWrt Feeds / Buildroot

1. Clone or copy `luci-app-transox` into your OpenWrt SDK or source tree:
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
