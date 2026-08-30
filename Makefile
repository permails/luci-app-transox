#
# Copyright (C) 2026 permails <logo@permails.com>
# Copyright (C) 2008-2026 The LuCI Team
#
# This is free software, licensed under the Apache License, Version 2.0 .
#

include $(TOPDIR)/rules.mk

LUCI_TITLE:=LuCI support for Transox (BitTorrent Downloader)
LUCI_DEPENDS:=+luci-base +transmission-daemon-openssl +curl
LUCI_PKGARCH:=all

PKG_VERSION:=1.26.8
PKG_RELEASE:=1
PKG_LICENSE:=Apache-2.0
PKG_MAINTAINER:=permails <logo@permails.com>

include $(TOPDIR)/feeds/luci/luci.mk

# call BuildPackage - OpenWrt buildroot signature
