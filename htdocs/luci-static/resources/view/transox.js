/**
 * Transox - Modern BitTorrent Management Interface for LuCI
 * Copyright (C) 2026 permails <logo@permails.com>
 * Licensed under the Apache License, Version 2.0
 */

'use strict';
'require dom';
'require form';
'require fs';
'require poll';
'require rpc';
'require session';
'require tools.widgets as widgets';
'require uci';
'require ui';
'require view';

var callServiceList = rpc.declare({
	object: 'service',
	method: 'list',
	params: [ 'name' ],
	expect: { '': {} }
});

var sharedCssId = 'transox-shared-css';
var toastNode = null;
var toastTimer = null;

function ensureSharedCss() {
	var existing = document.getElementById(sharedCssId);
	if (existing) {
		return Promise.resolve();
	}
	return new Promise(function(resolve) {
		var link = E('link', {
			'id': sharedCssId,
			'rel': 'stylesheet',
			'href': L.resource('view/transox/transox.css')
		});
		var done = function() { resolve(); };
		link.addEventListener('load', done, { once: true });
		link.addEventListener('error', done, { once: true });
		document.head.appendChild(link);
	});
}

function showToast(message, type, delayMs) {
	var variant = type || 'info';
	var timeout = (delayMs === undefined) ? 3500 : delayMs;

	if (toastTimer) {
		window.clearTimeout(toastTimer);
		toastTimer = null;
	}

	if (!toastNode || !toastNode.isConnected) {
		toastNode = E('div', { 'class': 'tx-toast' });
		document.body.appendChild(toastNode);
	}

	toastNode.className = 'tx-toast tx-toast-' + variant;
	dom.content(toastNode, message);

	if (timeout > 0) {
		toastTimer = window.setTimeout(function() {
			if (toastNode && toastNode.parentNode) {
				toastNode.parentNode.removeChild(toastNode);
			}
			toastNode = null;
			toastTimer = null;
		}, timeout);
	}
}

function createRequestGate() {
	var seq = 0;
	return {
		next: function() { return ++seq; },
		isLatest: function(id) { return id === seq; },
		invalidate: function() { seq++; }
	};
}

function stripAnsi(text) {
	return String(text || '').replace(/\x1b\[[0-9;]*[A-Za-z]/g, '');
}

function stripSyslogPrefix(line) {
	return String(line || '').replace(/^[A-Z][a-z]{2}\s+\d+\s+\d{2}:\d{2}:\d{2}\s+\S+\s+(?:daemon|user|kern|local\d)\.\w+\s+/, '');
}

function resetTabIfCrossPage() {
	try {
		var navEntries = window.performance && window.performance.getEntriesByType
			? window.performance.getEntriesByType('navigation')
			: null;
		var isReload = navEntries && navEntries[0] && navEntries[0].type === 'reload';
		var refPath = '';
		if (document.referrer) {
			try {
				refPath = new URL(document.referrer).pathname;
			} catch (e) {
				refPath = '';
			}
		}
		if (!isReload && refPath !== window.location.pathname) {
			session.setLocalData('tab', null);
		}
	} catch (e) {}
}

function bindTopMenuTabReset() {
	if (window._transox_menu_reset_bound) return;
	window._transox_menu_reset_bound = true;
	document.addEventListener('click', function(ev) {
		var link = ev.target && ev.target.closest ? ev.target.closest('#maincontent ul.tabs a, header nav a, .nav a') : null;
		if (link && link.getAttribute('href') && link.getAttribute('href').indexOf('transox') !== -1) {
			session.setLocalData('tab', null);
		}
	}, true);
}

function checkTransmissionRunning() {
	var serviceErr = null;
	return callServiceList('transmission').then(function(data) {
		var s = (data && data.transmission) ? data.transmission : data;
		var instances = (s && s.instances) ? s.instances : {};
		for (var k in instances) {
			if (instances[k] && instances[k].running) {
				return true;
			}
		}
		return fs.exec('/usr/bin/transox-service', ['status']).then(function(res) {
			var r = JSON.parse((res.stdout || '').trim());
			return !!r.running;
		});
	}).catch(function(err) {
		serviceErr = err;
		return fs.exec('/usr/bin/transox-service', ['status']).then(function(res) {
			var r = JSON.parse((res.stdout || '').trim());
			return !!r.running;
		}).catch(function(execErr) {
			throw (execErr || serviceErr || new Error('status unavailable'));
		});
	});
}

function fetchServiceStats() {
	return fs.exec('/usr/bin/transox-service', ['stats']).then(function(res) {
		var r = JSON.parse((res.stdout || '').trim());
		return {
			running: !!r.running,
			statsAvailable: !!r.statsAvailable,
			downloadingCount: parseInt(r.downloadingCount, 10) || 0,
			completedCount: parseInt(r.completedCount, 10) || 0
		};
	}).catch(function() {
		return checkTransmissionRunning().then(function(running) {
			return {
				running: running,
				statsAvailable: false,
				downloadingCount: 0,
				completedCount: 0
			};
		});
	});
}

function fetchFirewallStatus(port) {
	var args = port ? ['status', String(port)] : ['status'];
	return fs.exec('/usr/bin/transox-firewall', args).then(function(res) {
		var parsed = JSON.parse((res.stdout || '').trim());
		return {
			open: !!parsed.open,
			port: String(parsed.port || port || '9091')
		};
	});
}

function setFlagBool(o) {
	o.enabled = 'true';
	o.disabled = 'false';
}

function parseAvailablePartitions(dfOutput) {
	var lines = (dfOutput || '').trim().split('\n');
	var partitions = [];
	var minBlocks = 4 * 1024 * 1024;
	var excludedMounts = ['/rom', '/tmp', '/overlay', '/', '/dev', '/sys', '/proc', '/run', '/var'];

	for (var i = 1; i < lines.length; i++) {
		var line = lines[i].trim();
		if (!line) continue;
		var parts = line.split(/\s+/);
		if (parts.length < 6) continue;

		var fsName = parts[0];
		var total1k = parseInt(parts[1], 10) || 0;
		var avail1k = parseInt(parts[3], 10) || 0;
		var mountPoint = parts[5];

		if (excludedMounts.indexOf(mountPoint) !== -1 ||
			mountPoint.startsWith('/tmp') ||
			mountPoint.startsWith('/sys') ||
			mountPoint.startsWith('/proc') ||
			mountPoint.startsWith('/dev')) {
			continue;
		}
		if (fsName.startsWith('overlay') || fsName.startsWith('tmpfs') || fsName === 'none' || fsName.startsWith('devpts')) {
			continue;
		}

		if (total1k >= minBlocks) {
			var totalGB = (total1k / (1024 * 1024)).toFixed(1);
			var availGB = (avail1k / (1024 * 1024)).toFixed(1);
			var devBasename = fsName.split('/').pop();
			var targetDir = mountPoint.replace(/\/+$/, '') + '/download';

			var typeTag = _('Storage');
			var pri = 4;
			if (mountPoint.indexOf('hdd') !== -1 || devBasename.indexOf('nvme') !== -1) {
				typeTag = 'HDD';
				pri = 1;
			} else if (mountPoint.indexOf('udisk') !== -1) {
				typeTag = 'U-Disk';
				pri = 2;
			} else if (mountPoint.indexOf('emmc') !== -1 || devBasename.indexOf('mmcblk') !== -1) {
				typeTag = 'eMMC';
				pri = 3;
			} else if (devBasename.indexOf('sd') !== -1) {
				typeTag = 'HDD';
				pri = 1;
			}

			partitions.push({
				fs: fsName,
				dev: devBasename,
				mount: mountPoint,
				targetDir: targetDir,
				total1k: total1k,
				avail1k: avail1k,
				totalGB: totalGB,
				availGB: availGB,
				typeTag: typeTag,
				priority: pri,
				attrLabel: _('%s GB free / %s GB · %s').format(availGB, totalGB, typeTag)
			});
		}
	}

	partitions.sort(function(a, b) {
		if (a.priority !== b.priority) {
			return a.priority - b.priority;
		}
		return b.total1k - a.total1k;
	});

	return partitions;
}

function buildWebConsoleUrl(sectionId) {
	var webPort = uci.get('transmission', sectionId, 'web_port') || uci.get_first('transmission', 'transmission', 'web_port') || '9091';
	var webUser = uci.get('transmission', sectionId, 'web_username') || uci.get_first('transmission', 'transmission', 'web_username') || 'transox';
	var webPass = uci.get('transmission', sectionId, 'web_password') || uci.get_first('transmission', 'transmission', 'web_password') || '';
	var token = '';
	if (webUser && webPass) {
		try {
			token = btoa(unescape(encodeURIComponent(webUser + ':' + webPass)));
		} catch (e) {
			token = btoa(webUser + ':' + webPass);
		}
	}
	var curLang = (window.L && window.L.env && window.L.env.lang) || uci.get('luci', 'main', 'lang') || document.documentElement.lang || 'auto';
	var queryParams = [];
	if (token) queryParams.push('token=' + encodeURIComponent(token));
	if (curLang) queryParams.push('lang=' + encodeURIComponent(curLang));
	var qs = queryParams.length > 0 ? ('?' + queryParams.join('&')) : '';
	return 'https://' + window.location.hostname + ':' + webPort + '/transmission/web/' + qs;
}

var CBIDownloadDirectory = form.ListValue.extend({
	renderWidget: function(section_id, option_index, cfgvalue) {
		var selectNode = form.ListValue.prototype.renderWidget.apply(this, arguments);
		var attrMap = this.attrMap || {};
		var currentVal = cfgvalue || uci.get('transmission', section_id, 'download_dir') || '';
		var initialAttr = attrMap[currentVal] || '';

		var badgeNode = E('span', {
			'id': 'transox_dir_attr_badge',
			'class': 'tx-req-tag'
		}, initialAttr);

		selectNode.addEventListener('change', function(ev) {
			var val = ev.target.value;
			dom.content(badgeNode, attrMap[val] || '');
		});

		return E('div', { 'class': 'tx-input-row' }, [
			selectNode,
			E('div', { 'class': 'tx-right-meta' }, [ badgeNode ])
		]);
	}
});

return view.extend({
	load: function() {
		resetTabIfCrossPage();
		bindTopMenuTabReset();

		return Promise.all([
			ensureSharedCss(),
			uci.load('transmission'),
			uci.load('firewall'),
			uci.load('luci'),
			fs.exec('/bin/df', ['-k']).catch(function() { return { stdout: '' }; }),
			fetchServiceStats().then(function(st) {
				return {
					running: st.running,
					statsAvailable: st.statsAvailable,
					downloadingCount: st.downloadingCount,
					completedCount: st.completedCount,
					error: false
				};
			}).catch(function() {
				return { running: false, statsAvailable: false, downloadingCount: 0, completedCount: 0, error: true };
			}),
			fetchFirewallStatus().then(function(fw) {
				return { open: fw.open, port: fw.port, error: false };
			}).catch(function() {
				return { open: false, port: '9091', error: true };
			})
		]);
	},

	render: function(res) {
		var self = this;
		var dfOutput = (res[4] && res[4].stdout) || '';
		var partitions = parseAvailablePartitions(dfOutput);
		var initService = res[5] || { running: false, error: false };
		var initFirewall = res[6] || { open: false, port: '9091', error: false };

		var sectionId = null;
		var sections = uci.sections('transmission', 'transmission') || [];
		if (sections.length > 0) {
			sectionId = sections[0]['.name'];
		}

		var state = {
			running: !!initService.running,
			serviceError: !!initService.error,
			statsAvailable: !!initService.statsAvailable,
			downloadingCount: initService.downloadingCount || 0,
			completedCount: initService.completedCount || 0,
			fwOpen: !!initFirewall.open,
			fwPort: String(initFirewall.port || uci.get('transmission', sectionId, 'web_port') || '9091'),
			fwError: !!initFirewall.error,
			actionBusy: false,
			pollInFlight: false,
			transientBanner: null,
			transientTimer: null,
			partitions: partitions
		};

		var logGate = createRequestGate();
		var logPollInFlight = false;
		var logAutoScroll = true;

		var m = new form.Map(
			'transmission',
			_('BTDownloader'),
			_('Lightweight BitTorrent download engine with a dedicated HTTPS Web console.')
		);

		var s = m.section(form.TypedSection, 'transmission');
		s.anonymous = true;
		s.addremove = false;

		s.tab('overview', _('Overview'));
		s.tab('general', _('General Settings'));
		s.tab('bandwidth', _('Bandwidth & Peers'));
		s.tab('advanced', _('Advanced & Scheduling'));
		s.tab('log', _('System Log'));

		// Register lightweight DummyValue placeholders so LuCI keeps overview & log tabs visible
		var o_overview = s.taboption('overview', form.DummyValue, '_overview');
		o_overview.rawhtml = true;
		o_overview.render = function() { return E('div', { 'class': 'tx-overview-mount' }); };

		var o_log = s.taboption('log', form.DummyValue, '_log');
		o_log.rawhtml = true;
		o_log.render = function() { return E('div', { 'class': 'tx-log-mount' }); };

		// --- Tab 2: General Settings ---
		var o = s.taboption('general', CBIDownloadDirectory, 'download_dir', _('Download directory'));
		o.rmempty = false;
		o.attrMap = {};

		var currentDir = uci.get_first('transmission', 'transmission', 'download_dir') || '';
		var hasConfiguredMatch = false;

		if (partitions.length > 0) {
			o.default = partitions[0].targetDir;
			partitions.forEach(function(p) {
				o.value(p.targetDir, p.targetDir);
				o.attrMap[p.targetDir] = p.attrLabel;
				if (currentDir === p.targetDir || currentDir === p.mount) {
					hasConfiguredMatch = true;
				}
			});

			if (currentDir && !hasConfiguredMatch && !currentDir.startsWith('/tmp') && !currentDir.startsWith('/rom') && !currentDir.startsWith('/overlay') && currentDir !== '/') {
				o.value(currentDir, currentDir);
				o.attrMap[currentDir] = _('Custom Path');
			}

			o.description = _('External USB, TF/SD, or eMMC partition (>= 4 GB).');
		} else {
			o.value('', _('None (No storage partition >= 4GB found)'));
			o.attrMap[''] = '';
			o.description = _('Connect a storage partition (>= 4 GB).');
		}

		o = s.taboption('general', widgets.UserSelect, 'user', _('Run daemon as user'),
			_('System user for the background downloader.')
		);
		o.default = 'transmission';

		o = s.taboption('general', widgets.GroupSelect, 'group', _('Run daemon as group'),
			_('System group for the background downloader.')
		);
		o.default = 'transmission';

		var o_web_port = s.taboption('general', form.Value, 'web_port', _('Web Console Port'),
			_('Dedicated HTTPS port for the Web console.')
		);
		o_web_port.datatype = 'port';
		o_web_port.default = '9091';
		o_web_port.placeholder = '9091';
		o_web_port.rmempty = false;
		o_web_port.write = function(sec_id, formvalue) {
			uci.set('transmission', sec_id, 'web_port', formvalue);
			var rules = uci.sections('firewall', 'rule') || [];
			for (var i = 0; i < rules.length; i++) {
				if (rules[i].name === 'Allow-Transox-Web' || rules[i].name === 'Allow-Transmission-Web') {
					uci.set('firewall', rules[i]['.name'], 'dest_port', String(formvalue));
				}
			}
		};

		o = s.taboption('general', form.Value, 'web_username', _('Web Login Username'),
			_('Username for Web console authentication.')
		);
		o.placeholder = 'transox';
		o.default = 'transox';

		o = s.taboption('general', form.Value, 'web_password', _('Web Login Password'),
			_('Password for Web console authentication.')
		);
		o.password = true;

		// --- Tab 3: Bandwidth & Peers ---
		o = s.taboption('bandwidth', form.Flag, 'speed_limit_down_enabled', _('Enable Download Speed Limit'),
			_('Startup default; adjustable live in Web console.')
		);
		setFlagBool(o);
		o = s.taboption('bandwidth', form.Value, 'speed_limit_down', _('Download Speed Limit'), 'KB/s');
		o.datatype = 'uinteger';
		o.depends('speed_limit_down_enabled', 'true');

		o = s.taboption('bandwidth', form.Flag, 'speed_limit_up_enabled', _('Enable Upload Speed Limit'),
			_('Startup default; adjustable live in Web console.')
		);
		setFlagBool(o);
		o = s.taboption('bandwidth', form.Value, 'speed_limit_up', _('Upload Speed Limit'), 'KB/s');
		o.datatype = 'uinteger';
		o.depends('speed_limit_up_enabled', 'true');

		o = s.taboption('bandwidth', form.Flag, 'alt_speed_enabled', _('Enable Alternative Speed Limit'),
			_('Startup default turtle mode.')
		);
		setFlagBool(o);
		o = s.taboption('bandwidth', form.Value, 'alt_speed_down', _('Alt Download Speed'), 'KB/s');
		o.datatype = 'uinteger';
		o.depends('alt_speed_enabled', 'true');
		o = s.taboption('bandwidth', form.Value, 'alt_speed_up', _('Alt Upload Speed'), 'KB/s');
		o.datatype = 'uinteger';
		o.depends('alt_speed_enabled', 'true');

		o = s.taboption('bandwidth', form.Value, 'peer_limit_global', _('Global Peer Limit'));
		o.datatype = 'uinteger';
		o.default = '240';

		o = s.taboption('bandwidth', form.Value, 'peer_limit_per_torrent', _('Peer Limit Per Torrent'));
		o.datatype = 'uinteger';
		o.default = '60';

		o = s.taboption('bandwidth', form.Value, 'upload_slots_per_torrent', _('Upload Slots Per Torrent'));
		o.datatype = 'uinteger';
		o.default = '14';

		o = s.taboption('bandwidth', form.Value, 'peer_port', _('Peer Listening Port'));
		o.datatype = 'port';
		o.default = '51413';

		o = s.taboption('bandwidth', form.Flag, 'peer_port_random_on_start', _('Random Peer Port On Start'));
		setFlagBool(o);

		o = s.taboption('bandwidth', form.Flag, 'port_forwarding_enabled', _('Port Forwarding (UPnP / NAT-PMP)'));
		setFlagBool(o);
		o.default = 'true';

		o = s.taboption('bandwidth', form.Flag, 'dht_enabled', _('Enable DHT'));
		setFlagBool(o);
		o.default = 'true';

		o = s.taboption('bandwidth', form.Flag, 'pex_enabled', _('Enable Peer Exchange (PEX)'));
		setFlagBool(o);
		o.default = 'true';

		o = s.taboption('bandwidth', form.Flag, 'utp_enabled', _('Enable µTP Protocol'));
		setFlagBool(o);
		o.default = 'true';

		o = s.taboption('bandwidth', form.Flag, 'lpd_enabled', _('Enable Local Peer Discovery (LPD)'));
		setFlagBool(o);

		o = s.taboption('bandwidth', form.ListValue, 'encryption', _('Encryption Mode'));
		o.value('0', _('Prefer unencrypted'));
		o.value('1', _('Prefer encrypted'));
		o.value('2', _('Require encrypted'));
		o.default = '1';

		o = s.taboption('bandwidth', form.Flag, 'download_queue_enabled', _('Enable Download Queue'));
		setFlagBool(o);
		o = s.taboption('bandwidth', form.Value, 'download_queue_size', _('Max Active Downloads'));
		o.datatype = 'uinteger';
		o.depends('download_queue_enabled', 'true');
		o.default = '4';

		o = s.taboption('bandwidth', form.Flag, 'seed_queue_enabled', _('Enable Seed Queue'));
		setFlagBool(o);
		o = s.taboption('bandwidth', form.Value, 'seed_queue_size', _('Max Active Seeds'));
		o.datatype = 'uinteger';
		o.depends('seed_queue_enabled', 'true');

		// --- Tab 4: Advanced & Scheduling ---
		o = s.taboption('advanced', form.Value, 'config_dir', _('Config file directory'));
		o.default = '/etc/transmission';

		o = s.taboption('advanced', form.Value, 'web_home', _('Custom Web UI directory'),
			_('Path for third-party Web UI.')
		);
		o.placeholder = '/usr/share/transmission/public_html';

		o = s.taboption('advanced', form.ListValue, 'preallocation', _('Disk Preallocation'));
		o.value('0', _('Off'));
		o.value('1', _('Fast'));
		o.value('2', _('Full'));
		o.default = '1';

		o = s.taboption('advanced', form.Flag, 'rename_partial_files', _('Append .part to incomplete files'));
		setFlagBool(o);
		o.default = 'true';

		o = s.taboption('advanced', form.Flag, 'start_added_torrents', _('Automatically start added torrents'));
		setFlagBool(o);
		o.default = 'true';

		o = s.taboption('advanced', form.Flag, 'incomplete_dir_enabled', _('Enable Incomplete Directory'));
		setFlagBool(o);
		o = s.taboption('advanced', form.Value, 'incomplete_dir', _('Incomplete Directory'));
		o.depends('incomplete_dir_enabled', 'true');

		o = s.taboption('advanced', form.Flag, 'watch_dir_enabled', _('Enable Watch Directory'));
		setFlagBool(o);
		o = s.taboption('advanced', form.Value, 'watch_dir', _('Watch Directory'));
		o.depends('watch_dir_enabled', 'true');

		o = s.taboption('advanced', form.Flag, 'alt_speed_time_enabled', _('Enable Alternative Speed Timing'));
		setFlagBool(o);
		o = s.taboption('advanced', form.Value, 'alt_speed_time_begin', _('Alt Speed Begin Time'), _('Minutes from midnight (0-1439).'));
		o.datatype = 'range(0,1439)';
		o.depends('alt_speed_time_enabled', 'true');
		o = s.taboption('advanced', form.Value, 'alt_speed_time_end', _('Alt Speed End Time'), _('Minutes from midnight (0-1439).'));
		o.datatype = 'range(0,1439)';
		o.depends('alt_speed_time_enabled', 'true');

		o = s.taboption('advanced', form.Flag, 'ratio_limit_enabled', _('Enable Seed Ratio Limit'));
		setFlagBool(o);
		o = s.taboption('advanced', form.Value, 'ratio_limit', _('Seed Ratio Limit'));
		o.datatype = 'ufloat';
		o.depends('ratio_limit_enabled', 'true');

		o = s.taboption('advanced', form.Flag, 'idle_seeding_limit_enabled', _('Enable Idle Seeding Limit'));
		setFlagBool(o);
		o = s.taboption('advanced', form.Value, 'idle_seeding_limit', _('Idle Seeding Limit (Minutes)'));
		o.datatype = 'uinteger';
		o.depends('idle_seeding_limit_enabled', 'true');

		o = s.taboption('advanced', form.Value, 'cache_size_mb', _('Cache Size in MB'));
		o.datatype = 'uinteger';
		o.default = '4';

		o = s.taboption('advanced', form.ListValue, 'message_level', _('Message Logging Level'));
		o.value('0', _('None'));
		o.value('1', _('Error'));
		o.value('2', _('Info'));
		o.value('3', _('Debug'));
		o.default = '1';

		// --- Refs for live updates ---
		var refs = {
			titleBadge: null,
			headerPill: null,
			btnStart: null,
			btnStop: null,
			btnRestart: null,
			btnOpenWeb: null,
			engineCard: null,
			engineDot: null,
			engineMain: null,
			engineSub: null,
			taskCard: null,
			taskDot: null,
			taskMain: null,
			taskSub: null,
			webCard: null,
			webDot: null,
			webMain: null,
			webSub: null,
			fwCard: null,
			fwDot: null,
			fwMain: null,
			fwSub: null,
			fwBtn: null,
			banner: null,
			logTextarea: null,
			logCountPill: null,
			logLevelSelect: null,
			logFilterInput: null
		};

		function setTransientBanner(text, variant, durationMs) {
			if (state.transientTimer) {
				window.clearTimeout(state.transientTimer);
				state.transientTimer = null;
			}
			state.transientBanner = { text: text, variant: variant };
			renderBanner();
			if (durationMs > 0) {
				state.transientTimer = window.setTimeout(function() {
					state.transientBanner = null;
					state.transientTimer = null;
					renderBanner();
				}, durationMs);
			}
		}

		function renderBanner() {
			if (!refs.banner) return;
			if (state.transientBanner) {
				refs.banner.className = 'tx-status-banner tx-banner-' + state.transientBanner.variant;
				dom.content(refs.banner, E('span', {}, state.transientBanner.text));
				return;
			}

			var webPort = uci.get_first('transmission', 'transmission', 'web_port') || '9091';
			var peerPort = uci.get_first('transmission', 'transmission', 'peer_port') || '51413';

			if (state.serviceError) {
				refs.banner.className = 'tx-status-banner tx-banner-warn';
				dom.content(refs.banner, E('span', {}, _('Unable to query service status. Retrying automatically.')));
			} else if (!state.running) {
				refs.banner.className = 'tx-status-banner tx-banner-err';
				dom.content(refs.banner, E('span', {}, _('Service is stopped. Start the service to enable downloads and the Web console.')));
			} else if (state.fwOpen) {
				refs.banner.className = 'tx-status-banner tx-banner-warn';
				dom.content(refs.banner, E('span', {}, _('Service is running, and WAN access is open on port %s.').format(state.fwPort || webPort)));
			} else {
				refs.banner.className = 'tx-status-banner tx-banner-ok';
				dom.content(refs.banner, E('span', {}, _('Service is running normally. Web console: HTTPS :%s · Peer port: %s · LAN only.').format(webPort, peerPort)));
			}
		}

		function applyState(force) {
			if (!force && (!refs.titleBadge || !refs.titleBadge.isConnected)) {
				return;
			}

			var webPort = uci.get_first('transmission', 'transmission', 'web_port') || '9091';
			var webUser = uci.get_first('transmission', 'transmission', 'web_username') || 'transox';
			var peerPort = uci.get_first('transmission', 'transmission', 'peer_port') || '51413';
			var dhtEnabled = uci.get_first('transmission', 'transmission', 'dht_enabled') !== 'false';
			var webUrl = buildWebConsoleUrl(sectionId);

			// Title badge
			if (refs.titleBadge) {
				refs.titleBadge.className = 'tx-dot tx-dot-title ' + (state.running ? 'tx-dot-ok' : 'tx-dot-err');
				dom.content(refs.titleBadge, state.running ? _('Running') : _('Stopped'));
			}

			// Mutually exclusive toolbar buttons
			if (refs.btnStart) {
				refs.btnStart.style.display = state.running ? 'none' : '';
				refs.btnStart.disabled = state.actionBusy;
			}
			if (refs.btnStop) {
				refs.btnStop.style.display = state.running ? '' : 'none';
				refs.btnStop.disabled = state.actionBusy;
			}
			if (refs.btnRestart) {
				refs.btnRestart.style.display = state.running ? '' : 'none';
				refs.btnRestart.disabled = state.actionBusy;
			}
			if (refs.btnOpenWeb) {
				refs.btnOpenWeb.style.display = state.running ? '' : 'none';
				refs.btnOpenWeb.setAttribute('href', webUrl);
			}

			// Summary Card 1: Download Engine
			if (refs.engineCard) {
				refs.engineCard.className = 'tx-summary-card ' + (state.running ? 'tx-card-ok' : 'tx-card-err');
				refs.engineDot.className = 'tx-dot ' + (state.running ? 'tx-dot-ok' : 'tx-dot-err');
				dom.content(refs.engineDot, state.running ? _('Running') : _('Stopped'));
				dom.content(refs.engineMain, _('Port %s').format(peerPort));
				dom.content(refs.engineSub, dhtEnabled ? _('DHT enabled') : _('DHT disabled'));
			}

			// Summary Card 2: Download Tasks
			if (refs.taskCard) {
				var taskActive = state.running && state.statsAvailable;
				refs.taskCard.className = 'tx-summary-card ' + (taskActive ? 'tx-card-info' : '');
				refs.taskDot.className = 'tx-dot ' + (taskActive ? 'tx-dot-info' : 'tx-dot-neutral');
				dom.content(refs.taskDot, taskActive ? _('Synced') : _('Offline'));
				dom.content(refs.taskMain, _('Downloading: %d').format(taskActive ? state.downloadingCount : 0));
				dom.content(refs.taskSub, _('Completed: %d').format(taskActive ? state.completedCount : 0));
			}

			// Summary Card 2: Download Tasks
			refs.taskDot = E('span', { 'class': 'tx-dot tx-dot-neutral' });
			refs.taskMain = E('div', { 'class': 'tx-card-main' });
			refs.taskSub = E('div', { 'class': 'tx-card-sub' });
			refs.taskCard = E('div', { 'class': 'tx-summary-card' }, [
				E('div', { 'class': 'tx-card-head' }, [
					E('span', { 'class': 'tx-card-title' }, _('Download Tasks')),
					refs.taskDot
				]),
				E('div', { 'class': 'tx-card-body' }, [
					refs.taskMain,
					E('div', { 'class': 'tx-card-foot' }, [ refs.taskSub ])
				])
			]);

			// Summary Card 3: Web Console
			if (refs.webCard) {
				refs.webCard.className = 'tx-summary-card ' + (state.running ? 'tx-card-info' : '');
				refs.webDot.className = 'tx-dot ' + (state.running ? 'tx-dot-info' : 'tx-dot-neutral');
				dom.content(refs.webDot, state.running ? _('Ready') : _('Offline'));
				dom.content(refs.webMain, 'HTTPS :' + webPort);
				dom.content(refs.webSub, _('User: %s').format(webUser));
			}

			// Summary Card 3: WAN Access
			if (refs.fwCard) {
				refs.fwCard.className = 'tx-summary-card ' + (state.fwOpen ? 'tx-card-warn' : 'tx-card-ok');
				refs.fwDot.className = 'tx-dot ' + (state.fwOpen ? 'tx-dot-warn' : 'tx-dot-ok');
				dom.content(refs.fwDot, state.fwOpen ? _('Open') : _('Closed'));
				dom.content(refs.fwMain, state.fwOpen ? _('Public access') : _('LAN only'));
				dom.content(refs.fwSub, state.fwError ? _('Status unavailable') : '');
			}
			if (refs.fwBtn) {
				refs.fwBtn.className = 'btn cbi-button ' + (state.fwOpen ? 'cbi-button-reset' : 'cbi-button-action');
				refs.fwBtn.disabled = state.actionBusy;
				dom.content(refs.fwBtn, state.fwOpen ? _('Close Port') : _('Open Port'));
			}

			renderBanner();
		}

		function runServiceAction(targetAction) {
			if (state.actionBusy) return;
			state.actionBusy = true;
			applyState(true);

			var modalTitle = targetAction === 'stop'
				? _('Stopping Transox Service')
				: (targetAction === 'restart' ? _('Restarting Transox Service') : _('Starting Transox Service'));

			var secondsLeft = 3;
			var progressText = E('p', {}, _('Applying service configuration (%ds)...').format(secondsLeft));
			ui.showModal(modalTitle, [
				E('p', { 'class': 'spinning' }, _('Please wait while Transox service is being updated...')),
				progressText
			]);

			var countdownTimer = window.setInterval(function() {
				secondsLeft--;
				if (secondsLeft > 0) {
					dom.content(progressText, _('Applying service configuration (%ds)...').format(secondsLeft));
				}
			}, 1000);

			var execPromise = fs.exec('/usr/bin/transox-service', [targetAction]);
			var delayPromise = new Promise(function(resolve) {
				window.setTimeout(resolve, 2500);
			});

			Promise.all([execPromise, delayPromise]).then(function(resArray) {
				window.clearInterval(countdownTimer);
				ui.hideModal();

				var execRes = resArray[0] || {};
				var result = {};
				try {
					result = JSON.parse((execRes.stdout || '').trim());
				} catch (e) {}

				state.running = (result.running !== undefined) ? !!result.running : (targetAction !== 'stop');
				state.serviceError = false;
				state.statsAvailable = false;
				state.actionBusy = false;

				var okMsg = targetAction === 'stop'
					? _('Service stopped.')
					: (targetAction === 'restart' ? _('Service restarted.') : _('Service started.'));
				setTransientBanner(okMsg, state.running ? 'ok' : 'warn', 4500);
				applyState(true);

				if (state.running) {
					fetchServiceStats().then(function(st) {
						state.running = st.running;
						state.statsAvailable = st.statsAvailable;
						state.downloadingCount = st.downloadingCount;
						state.completedCount = st.completedCount;
						applyState(false);
					}).catch(function() {});
				}
			}).catch(function(err) {
				window.clearInterval(countdownTimer);
				ui.hideModal();
				state.actionBusy = false;
				var errMsg = _('Service action failed: %s').format((err && err.message) || _('Unknown error'));
				setTransientBanner(errMsg, 'err', 6000);
				showToast(errMsg, 'err', 5000);
				checkTransmissionRunning().then(function(running) {
					state.running = running;
					state.serviceError = false;
					applyState(true);
				}).catch(function() {
					state.serviceError = true;
					applyState(true);
				});
			});
		}

		function runFirewallAction() {
			if (state.actionBusy) return;
			state.actionBusy = true;
			applyState(true);

			var portInput = document.querySelector('#cbi-transmission input[name$=".web_port"]');
			var currentPort = (portInput && portInput.value && String(portInput.value).trim())
				? String(portInput.value).trim()
				: (uci.get_first('transmission', 'transmission', 'web_port') || state.fwPort || '9091');
			var targetAction = state.fwOpen ? 'close' : 'open';

			var secondsLeft = 3;
			var progressText = E('p', {}, _('Reloading firewall and applying network changes (%ds)...').format(secondsLeft));
			ui.showModal(_('Applying Firewall Configuration'), [
				E('p', { 'class': 'spinning' }, _('Please wait while firewall configuration is being applied...')),
				progressText
			]);

			var countdownTimer = window.setInterval(function() {
				secondsLeft--;
				if (secondsLeft > 0) {
					dom.content(progressText, _('Reloading firewall and applying network changes (%ds)...').format(secondsLeft));
				}
			}, 1000);

			var execPromise = fs.exec('/usr/bin/transox-firewall', [targetAction, currentPort]);
			var delayPromise = new Promise(function(resolve) {
				window.setTimeout(resolve, 2500);
			});

			Promise.all([execPromise, delayPromise]).then(function(resArray) {
				window.clearInterval(countdownTimer);
				ui.hideModal();

				var execRes = resArray[0] || {};
				var result = {};
				try {
					result = JSON.parse((execRes.stdout || '').trim());
				} catch (e) {}

				if (execRes.code !== 0 || result.success === false) {
					var failMsg = _('Failed to update firewall rule: %s').format(result.error || execRes.stderr || _('Unknown error'));
					setTransientBanner(failMsg, 'err', 6000);
					showToast(failMsg, 'err', 5000);
					state.actionBusy = false;
					fetchFirewallStatus(currentPort).then(function(fw) {
						state.fwOpen = fw.open;
						state.fwPort = fw.port;
						state.fwError = false;
						applyState(true);
					}).catch(function() {
						state.fwError = true;
						applyState(true);
					});
					return;
				}

				state.fwOpen = (result.open !== undefined) ? !!result.open : (targetAction === 'open');
				state.fwPort = String(result.port || currentPort);
				state.fwError = false;
				state.actionBusy = false;
				setTransientBanner(
					state.fwOpen
						? _('Firewall port %s opened for WAN access.').format(state.fwPort)
						: _('Firewall port %s closed. Restricted to LAN.').format(state.fwPort),
					state.fwOpen ? 'warn' : 'ok',
					4500
				);
				applyState(true);
			}).catch(function(err) {
				window.clearInterval(countdownTimer);
				ui.hideModal();
				state.actionBusy = false;
				var errMsg = _('Failed to update firewall rule: %s').format((err && err.message) || _('Unknown error'));
				setTransientBanner(errMsg, 'err', 6000);
				showToast(errMsg, 'err', 5000);
				applyState(true);
			});
		}

		function buildOverviewNode() {
			refs.btnStart = E('button', {
				'id': 'btn_start_transox',
				'class': 'btn cbi-button cbi-button-action',
				'type': 'button',
				'click': function() { runServiceAction('start'); }
			}, _('Start Service'));

			refs.btnStop = E('button', {
				'id': 'btn_stop_transox',
				'class': 'btn cbi-button cbi-button-negative',
				'type': 'button',
				'click': function() { runServiceAction('stop'); }
			}, _('Stop Service'));

			refs.btnRestart = E('button', {
				'id': 'btn_restart_transox',
				'class': 'btn cbi-button cbi-button-neutral',
				'type': 'button',
				'click': function() { runServiceAction('restart'); }
			}, _('Restart'));

			refs.btnOpenWeb = E('a', {
				'id': 'btn_open_transox_web',
				'class': 'btn cbi-button cbi-button-action',
				'href': buildWebConsoleUrl(sectionId),
				'target': '_blank',
				'rel': 'noreferrer'
			}, _('Download Console'));

			// Summary Card 1: Engine
			refs.engineDot = E('span', { 'class': 'tx-dot tx-dot-neutral' });
			refs.engineMain = E('div', { 'class': 'tx-card-main' });
			refs.engineSub = E('div', { 'class': 'tx-card-sub' });
			refs.engineCard = E('div', { 'class': 'tx-summary-card' }, [
				E('div', { 'class': 'tx-card-head' }, [
					E('span', { 'class': 'tx-card-title' }, _('Download Engine')),
					refs.engineDot
				]),
				E('div', { 'class': 'tx-card-body' }, [
					refs.engineMain,
					E('div', { 'class': 'tx-card-foot' }, [ refs.engineSub ])
				])
			]);

			// Summary Card 2: Download Tasks
			refs.taskDot = E('span', { 'class': 'tx-dot tx-dot-neutral' });
			refs.taskMain = E('div', { 'class': 'tx-card-main' });
			refs.taskSub = E('div', { 'class': 'tx-card-sub' });
			refs.taskCard = E('div', { 'class': 'tx-summary-card' }, [
				E('div', { 'class': 'tx-card-head' }, [
					E('span', { 'class': 'tx-card-title' }, _('Download Tasks')),
					refs.taskDot
				]),
				E('div', { 'class': 'tx-card-body' }, [
					refs.taskMain,
					E('div', { 'class': 'tx-card-foot' }, [ refs.taskSub ])
				])
			]);

			// Summary Card 3: Web Console
			refs.webDot = E('span', { 'class': 'tx-dot tx-dot-neutral' });
			refs.webMain = E('div', { 'class': 'tx-card-main' });
			refs.webSub = E('div', { 'class': 'tx-card-sub' });
			refs.webCard = E('div', { 'class': 'tx-summary-card' }, [
				E('div', { 'class': 'tx-card-head' }, [
					E('span', { 'class': 'tx-card-title' }, _('Web Console')),
					refs.webDot
				]),
				E('div', { 'class': 'tx-card-body' }, [
					refs.webMain,
					E('div', { 'class': 'tx-card-foot' }, [ refs.webSub ])
				])
			]);

			// Summary Card 3: Firewall
			refs.fwDot = E('span', { 'class': 'tx-dot tx-dot-neutral' });
			refs.fwMain = E('div', { 'class': 'tx-card-main' });
			refs.fwSub = E('div', { 'class': 'tx-card-sub' });
			refs.fwBtn = E('button', {
				'id': 'btn_toggle_transox_firewall',
				'class': 'btn cbi-button cbi-button-action',
				'type': 'button',
				'click': runFirewallAction
			}, _('Open Port'));
			refs.fwCard = E('div', { 'class': 'tx-summary-card' }, [
				E('div', { 'class': 'tx-card-head' }, [
					E('span', { 'class': 'tx-card-title' }, _('WAN Access')),
					refs.fwDot
				]),
				E('div', { 'class': 'tx-card-body' }, [
					refs.fwMain,
					E('div', { 'class': 'tx-card-foot' }, [ refs.fwSub, refs.fwBtn ])
				])
			]);

			refs.banner = E('div', { 'class': 'tx-status-banner' });

			// Panel 1: Service Status
			var statusBox = E('div', { 'class': 'tx-outer-box' }, [
				E('div', { 'class': 'tx-panel' }, [
					E('div', { 'class': 'tx-header-bar' }, [
						E('div', { 'class': 'tx-header-left' }, [
							E('h3', {}, _('Service Status'))
						]),
						E('div', { 'class': 'tx-toolbar' }, [
							refs.btnStart,
							refs.btnStop,
							refs.btnRestart,
							refs.btnOpenWeb
						])
					]),
					E('div', { 'class': 'tx-summary-grid' }, [
						refs.engineCard,
						refs.taskCard,
						refs.webCard,
						refs.fwCard
					]),
					refs.banner
				])
			]);

			// Panel 2: Storage Partitions Table
			var configuredDir = uci.get_first('transmission', 'transmission', 'download_dir') || '';
			var rows = [
				E('tr', { 'class': 'tr table-titles' }, [
					E('th', { 'class': 'th' }, _('Target Directory')),
					E('th', { 'class': 'th' }, _('Type')),
					E('th', { 'class': 'th' }, _('Free / Total')),
					E('th', { 'class': 'th' }, _('Status'))
				])
			];

			if (state.partitions.length === 0) {
				rows.push(E('tr', { 'class': 'tr placeholder' }, [
					E('td', { 'class': 'td', 'colspan': '4' }, _('No storage partition >= 4 GB detected.'))
				]));
			} else {
				state.partitions.forEach(function(p) {
					var isActive = (configuredDir === p.targetDir || configuredDir === p.mount);
					rows.push(E('tr', { 'class': 'tr' }, [
						E('td', { 'class': 'td tx-mono', 'data-title': _('Target Directory') }, p.targetDir),
						E('td', { 'class': 'td tx-nowrap', 'data-title': _('Type') }, E('span', { 'class': 'tx-tag tx-tag-neutral' }, p.typeTag)),
						E('td', { 'class': 'td tx-nowrap', 'data-title': _('Free / Total') }, _('%s GB / %s GB').format(p.availGB, p.totalGB)),
						E('td', { 'class': 'td tx-nowrap', 'data-title': _('Status') },
							isActive
								? E('span', { 'class': 'tx-tag tx-tag-ok' }, _('Selected'))
								: E('span', { 'class': 'tx-tag tx-tag-neutral' }, _('Available'))
						)
					]));
				});
			}

			var storageBox = E('div', { 'class': 'tx-outer-box' }, [
				E('div', { 'class': 'tx-panel-head' }, [
					E('span', {}, _('Storage Partitions')),
					E('span', { 'class': 'tx-count-pill' }, String(state.partitions.length))
				]),
				E('div', { 'class': 'tx-panel-body' }, [
					E('table', { 'class': 'table' }, rows)
				])
			]);

			return E('div', { 'class': 'tx-tab-stack tx-overview-root' }, [
				statusBox,
				storageBox
			]);
		}

		function loadLogs(isManual) {
			if (!refs.logTextarea || !refs.logTextarea.isConnected) return Promise.resolve();
			var ticket = logGate.next();
			logPollInFlight = true;

			return Promise.all([
				fs.read('/var/log/transox.log').catch(function() { return ''; }),
				fs.read('/var/log/transmission.log').catch(function() { return ''; }),
				fs.exec('/sbin/logread', ['-e', 'transmission-daemon', '-l', '150'])
			]).then(function(results) {
				if (!logGate.isLatest(ticket)) return;
				var fileLog = (results[0] || '') + '\n' + (results[1] || '');
				var daemonLog = (results[2] && results[2].stdout) || '';
				var rawLines = (fileLog + '\n' + daemonLog).split('\n');

				var levelFilter = (refs.logLevelSelect && refs.logLevelSelect.value) || 'all';
				var keyword = ((refs.logFilterInput && refs.logFilterInput.value) || '').trim().toLowerCase();

				var seen = {};
				var filtered = [];
				for (var i = 0; i < rawLines.length; i++) {
					var clean = stripSyslogPrefix(stripAnsi(rawLines[i])).trim();
					if (!clean || seen[clean]) continue;
					seen[clean] = true;

					if (levelFilter !== 'all') {
						var low = clean.toLowerCase();
						if (levelFilter === 'error' && low.indexOf('err') === -1 && low.indexOf('fail') === -1) continue;
						if (levelFilter === 'warn' && low.indexOf('warn') === -1) continue;
						if (levelFilter === 'info' && low.indexOf('info') === -1) continue;
						if (levelFilter === 'debug' && low.indexOf('debug') === -1 && low.indexOf('trace') === -1) continue;
					}
					if (keyword && clean.toLowerCase().indexOf(keyword) === -1) continue;
					filtered.push(clean);
				}

				var ta = refs.logTextarea;
				var nearBottom = (ta.scrollHeight - ta.scrollTop - ta.clientHeight) < 24;
				ta.value = filtered.length > 0 ? filtered.join('\n') : _('No log entries recorded.');
				if (refs.logCountPill) {
					dom.content(refs.logCountPill, String(filtered.length));
				}
				if (logAutoScroll && nearBottom) {
					ta.scrollTop = ta.scrollHeight;
				}
			}).catch(function() {
				if (!logGate.isLatest(ticket)) return;
				if (isManual) {
					showToast(_('Unable to read system log for Transox.'), 'warn', 4000);
				}
				if (!refs.logTextarea.value) {
					refs.logTextarea.value = _('Unable to read system log for Transox.');
				}
			}).finally(function() {
				if (logGate.isLatest(ticket)) {
					logPollInFlight = false;
				}
			});
		}

		function buildLogNode() {
			refs.logCountPill = E('span', { 'class': 'tx-count-pill' }, '0');
			refs.logLevelSelect = E('select', {
				'class': 'cbi-input-select',
				'change': function() { loadLogs(false); }
			}, [
				E('option', { 'value': 'all' }, _('All levels')),
				E('option', { 'value': 'error' }, _('Error')),
				E('option', { 'value': 'warn' }, _('Warning')),
				E('option', { 'value': 'info' }, _('Info')),
				E('option', { 'value': 'debug' }, _('Debug'))
			]);

			refs.logFilterInput = E('input', {
				'type': 'text',
				'class': 'cbi-input-text',
				'placeholder': _('Filter keywords...'),
				'input': function() { loadLogs(false); }
			});

			refs.logTextarea = E('textarea', {
				'id': 'transox_syslog',
				'class': 'tx-log-textarea',
				'readonly': 'readonly',
				'wrap': 'off'
			});

			var autoScrollCheck = E('input', {
				'type': 'checkbox',
				'checked': 'checked',
				'change': function(ev) { logAutoScroll = !!ev.target.checked; }
			});

			var refreshBtn = E('button', {
				'class': 'btn cbi-button cbi-button-neutral',
				'type': 'button',
				'click': function() { loadLogs(true); }
			}, _('Refresh'));

			var bottomBtn = E('button', {
				'class': 'btn cbi-button cbi-button-neutral',
				'type': 'button',
				'click': function() { refs.logTextarea.scrollTop = refs.logTextarea.scrollHeight; }
			}, _('Bottom'));

			var topBtn = E('button', {
				'class': 'btn cbi-button cbi-button-neutral',
				'type': 'button',
				'click': function() { refs.logTextarea.scrollTop = 0; }
			}, _('Top'));

			var clearBtn = E('button', {
				'class': 'btn cbi-button cbi-button-reset',
				'type': 'button',
				'click': function() {
					fs.exec('/usr/bin/transox-service', ['clear-log']).then(function() {
						refs.logTextarea.value = _('No log entries recorded.');
						dom.content(refs.logCountPill, '0');
						showToast(_('Log cleared.'), 'ok', 3000);
					}).catch(function() {
						showToast(_('Failed to clear log.'), 'err', 4000);
					});
				}
			}, _('Clear Log'));

			return E('div', { 'class': 'tx-outer-box tx-log-root' }, [
				E('div', { 'class': 'tx-log-card' }, [
					E('div', { 'class': 'tx-log-head' }, [
						E('div', { 'class': 'tx-header-left' }, [
							E('h3', {}, _('System Log')),
							refs.logCountPill
						]),
						E('div', { 'class': 'tx-log-toolbar' }, [
							refs.logLevelSelect,
							refs.logFilterInput,
							E('label', { 'class': 'tx-log-autoscroll' }, [
								autoScrollCheck,
								E('span', {}, _('Auto-scroll'))
							]),
							refreshBtn,
							bottomBtn,
							topBtn,
							clearBtn
						])
					]),
					E('div', { 'class': 'tx-log-body' }, [
						refs.logTextarea
					])
				])
			]);
		}

		function groupTabFields(mapNode, tabName, groups) {
			var tabEl = mapNode.querySelector('div[data-tab="' + tabName + '"]');
			if (!tabEl || tabEl.querySelector('.tx-outer-box')) return;

			var allValues = Array.prototype.slice.call(tabEl.querySelectorAll(':scope > .cbi-value'));
			if (allValues.length === 0) return;

			var byOption = {};
			allValues.forEach(function(row) {
				var id = row.id || '';
				var parts = id.split('-');
				var opt = parts[parts.length - 1];
				if (opt) byOption[opt] = row;
			});

			var wrapper = E('div', { 'class': 'tx-outer-box' });
			var stack = E('div', { 'class': 'tx-tab-grouped' });
			var placed = {};

			groups.forEach(function(g) {
				var body = E('div', { 'class': 'tx-form-card-body' });
				var count = 0;
				g.fields.forEach(function(name) {
					var row = byOption[name];
					if (row) {
						body.appendChild(row);
						placed[name] = true;
						count++;
					}
				});
				if (count > 0) {
					stack.appendChild(E('div', { 'class': 'tx-form-card' }, [
						E('div', { 'class': 'tx-form-card-head' }, [
							E('div', { 'class': 'tx-form-card-title' }, g.title),
							g.desc ? E('div', { 'class': 'tx-form-card-desc' }, g.desc) : ''
						]),
						body
					]));
				}
			});

			// Any leftover ungrouped fields stay visible inside a fallback card
			var extraBody = E('div', { 'class': 'tx-form-card-body' });
			var extraCount = 0;
			allValues.forEach(function(row) {
				var id = row.id || '';
				var parts = id.split('-');
				var opt = parts[parts.length - 1];
				if (!placed[opt] && row.parentNode === tabEl) {
					extraBody.appendChild(row);
					extraCount++;
				}
			});
			if (extraCount > 0) {
				stack.appendChild(E('div', { 'class': 'tx-form-card' }, [ extraBody ]));
			}

			wrapper.appendChild(stack);
			tabEl.appendChild(wrapper);
		}

		function syncPageActions(mapNode) {
			var actions = document.querySelector('.cbi-page-actions');
			if (!actions || !mapNode) return;
			var overviewTab = mapNode.querySelector('div[data-tab="overview"]');
			var logTab = mapNode.querySelector('div[data-tab="log"]');
			var hide = (overviewTab && overviewTab.getAttribute('data-tab-active') === 'true') ||
			           (logTab && logTab.getAttribute('data-tab-active') === 'true');
			actions.style.display = hide ? 'none' : '';
		}

		function enhanceMap(mapNode) {
			if (!mapNode) return mapNode;

			// 1. Title Card with inline total status badge
			var h2 = mapNode.querySelector(':scope > h2');
			var descr = mapNode.querySelector(':scope > .cbi-map-descr');
			if (h2 && !mapNode.querySelector('.tx-title-box')) {
				refs.titleBadge = E('span', {
					'id': 'transox_service_badge',
					'class': 'tx-dot tx-dot-title tx-dot-neutral'
				});
				h2.appendChild(refs.titleBadge);
				var titleBox = E('div', { 'class': 'tx-title-box' });
				mapNode.insertBefore(titleBox, h2);
				titleBox.appendChild(h2);
				if (descr) titleBox.appendChild(descr);
			}

			// 2. Overview tab
			var overviewTab = mapNode.querySelector('div[data-tab="overview"]');
			if (overviewTab && !overviewTab.querySelector('.tx-overview-root')) {
				dom.content(overviewTab, buildOverviewNode());
			}

			// 3. Group Settings Tabs into Cards
			groupTabFields(mapNode, 'general', [
				{
					title: _('Storage & Runtime'),
					desc: _('Download target partition and daemon user identity.'),
					fields: [ 'download_dir', 'user', 'group' ]
				},
				{
					title: _('Web Console & Access'),
					desc: _('Dedicated HTTPS port and mandatory login credentials.'),
					fields: [ 'web_port', 'web_username', 'web_password' ]
				}
			]);

			groupTabFields(mapNode, 'bandwidth', [
				{
					title: _('Speed Limits'),
					desc: _('Startup default bandwidth caps and turtle mode.'),
					fields: [
						'speed_limit_down_enabled', 'speed_limit_down',
						'speed_limit_up_enabled', 'speed_limit_up',
						'alt_speed_enabled', 'alt_speed_down', 'alt_speed_up'
					]
				},
				{
					title: _('Peers & Port'),
					desc: _('Connection concurrency and incoming listening port.'),
					fields: [
						'peer_limit_global', 'peer_limit_per_torrent',
						'upload_slots_per_torrent', 'peer_port',
						'peer_port_random_on_start', 'port_forwarding_enabled'
					]
				},
				{
					title: _('Protocols & Queueing'),
					desc: _('Peer discovery, encryption, and active task queues.'),
					fields: [
						'dht_enabled', 'pex_enabled', 'utp_enabled', 'lpd_enabled',
						'encryption', 'download_queue_enabled', 'download_queue_size',
						'seed_queue_enabled', 'seed_queue_size'
					]
				}
			]);

			groupTabFields(mapNode, 'advanced', [
				{
					title: _('Directories & Files'),
					desc: _('Configuration, Web UI, preallocation, and watch paths.'),
					fields: [
						'config_dir', 'web_home', 'preallocation',
						'rename_partial_files', 'start_added_torrents',
						'incomplete_dir_enabled', 'incomplete_dir',
						'watch_dir_enabled', 'watch_dir'
					]
				},
				{
					title: _('Scheduling & Seeding'),
					desc: _('Timed alternative speed window and seeding stop rules.'),
					fields: [
						'alt_speed_time_enabled', 'alt_speed_time_begin', 'alt_speed_time_end',
						'ratio_limit_enabled', 'ratio_limit',
						'idle_seeding_limit_enabled', 'idle_seeding_limit'
					]
				},
				{
					title: _('Performance & Logging'),
					desc: _('Disk cache allocation and daemon log verbosity.'),
					fields: [ 'cache_size_mb', 'message_level' ]
				}
			]);

			// 4. Move download_dir description inside .tx-right-meta for single-line inline layout
			var dlField = mapNode.querySelector('div[data-tab="general"] .tx-input-row');
			if (dlField) {
				var rightMeta = dlField.querySelector('.tx-right-meta');
				var siblingDesc = dlField.parentNode ? dlField.parentNode.querySelector(':scope > .cbi-value-description') : null;
				if (rightMeta && siblingDesc && siblingDesc.parentNode !== rightMeta) {
					rightMeta.appendChild(siblingDesc);
				}
			}

			// 5. Log tab
			var logTab = mapNode.querySelector('div[data-tab="log"]');
			if (logTab && !logTab.querySelector('.tx-log-root')) {
				dom.content(logTab, buildLogNode());
			}

			// 5. Initial synchronous state paint (force bypasses isConnected guard during first renderContents)
			applyState(true);

			// 6. Sync .cbi-page-actions immediately and after mount
			syncPageActions(mapNode);
			window.setTimeout(function() {
				syncPageActions(mapNode);
				if (logTab && logTab.getAttribute('data-tab-active') === 'true') {
					loadLogs(false);
				}
			}, 0);

			// 7. Listen for tab switches (idempotent per mapNode)
			var tabMenu = mapNode.querySelector('ul.cbi-tabmenu');
			if (tabMenu && !tabMenu._transox_bound) {
				tabMenu._transox_bound = true;
				tabMenu.addEventListener('click', function() {
					window.setTimeout(function() {
						syncPageActions(mapNode);
						var lt = mapNode.querySelector('div[data-tab="log"]');
						if (lt && lt.getAttribute('data-tab-active') === 'true') {
							loadLogs(false);
						}
					}, 0);
				});
			}

			return mapNode;
		}

		// Intercept renderContents() idempotently so Save / Apply / Reset keep full layout
		var origRenderContents = m.renderContents.bind(m);
		m.renderContents = function() {
			return origRenderContents().then(function(node) {
				return enhanceMap(node);
			});
		};

		// Background polling with inFlight & isConnected guards
		poll.add(function() {
			if (!refs.titleBadge || !refs.titleBadge.isConnected) return;
			if (state.actionBusy || state.pollInFlight) return;

			state.pollInFlight = true;
			var statusReq = fetchServiceStats().then(function(st) {
				state.running = st.running;
				state.statsAvailable = st.statsAvailable;
				state.downloadingCount = st.downloadingCount;
				state.completedCount = st.completedCount;
				state.serviceError = false;
			}).catch(function() {
				state.serviceError = true;
			});

			var logTab = document.querySelector('#cbi-transmission div[data-tab="log"]');
			var logActive = logTab && logTab.getAttribute('data-tab-active') === 'true';
			var logReq = (logActive && !logPollInFlight) ? loadLogs(false) : Promise.resolve();

			return Promise.all([statusReq, logReq]).then(function() {
				if (!state.actionBusy) {
					applyState(false);
				}
			}).finally(function() {
				state.pollInFlight = false;
			});
		}, 5);

		return m.render();
	}
});
