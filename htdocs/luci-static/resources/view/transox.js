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
'require tools.widgets as widgets';
'require uci';
'require ui';
'require view';

const callServiceList = rpc.declare({
	object: 'service',
	method: 'list',
	params: [ 'name' ],
	expect: { '': {} }
});

function checkTransmissionRunning() {
	return callServiceList('transmission').then(function(data) {
		var s = (data && data.transmission) ? data.transmission : data;
		var instances = (s && s.instances) ? s.instances : {};
		for (var k in instances) {
			if (instances[k] && instances[k].running) {
				return true;
			}
		}
		return fs.exec('/usr/bin/transox-service', ['status']).then(function(res) {
			try {
				var r = JSON.parse((res.stdout || '').trim());
				return !!r.running;
			} catch(e) {
				return false;
			}
		}).catch(function() {
			return false;
		});
	}).catch(function() {
		return fs.exec('/usr/bin/transox-service', ['status']).then(function(res) {
			try {
				var r = JSON.parse((res.stdout || '').trim());
				return !!r.running;
			} catch(e) {
				return false;
			}
		}).catch(function() {
			return false;
		});
	});
}

function setFlagBool(o) {
	o.enabled = 'true';
	o.disabled = 'false';
}

function parseAvailablePartitions(dfOutput) {
	var lines = (dfOutput || '').trim().split('\n');
	var partitions = [];
	var minBlocks = 4 * 1024 * 1024; // 4GB in 1K blocks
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

			var typeTag = 'Storage';
			var pri = 4;
			if (mountPoint.indexOf('hdd') !== -1 || devBasename.indexOf('nvme') !== -1) {
				typeTag = 'HDD';
				pri = 1;
			} else if (mountPoint.indexOf('udisk') !== -1) {
				typeTag = 'U-Disk';
				pri = 2;
			} else if (mountPoint.indexOf('emmc') !== -1 || devBasename.indexOf('mmcblk') !== -1) {
				typeTag = 'EMMC';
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
				attrLabel: '(' + _('%s GB free / %s GB · %s').format(availGB, totalGB, typeTag) + ')'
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

// Interactive Service Status & Direct Start/Stop Button (No Checkbox)
var CBITransoxStatusControl = form.DummyValue.extend({
	renderWidget: function(section_id, option_index, cfgvalue) {
		var container = E('div', {
			'id': 'transox_service_control_box',
			'style': 'display: inline-flex; align-items: center; flex-wrap: wrap; gap: 10px; margin: 0; padding: 0; text-align: left;'
		}, [
			E('em', {}, _('Collecting data...'))
		]);

		var isRunningState = false;
		var isBusy = false;

		function updateDom(isRunning) {
			isRunningState = isRunning;

			var webPort = uci.get('transmission', section_id, 'web_port') || uci.get_first('transmission', 'transmission', 'web_port') || '9091';
			var webUser = uci.get('transmission', section_id, 'web_username') || uci.get_first('transmission', 'transmission', 'web_username') || 'transox';
			var webPass = uci.get('transmission', section_id, 'web_password') || uci.get_first('transmission', 'transmission', 'web_password') || '';
			var token = '';
			if (webUser && webPass) {
				try {
					token = btoa(unescape(encodeURIComponent(webUser + ':' + webPass)));
				} catch(e) {
					token = btoa(webUser + ':' + webPass);
				}
			}
			var curLang = (window.L && window.L.env && window.L.env.lang) || uci.get('luci', 'main', 'lang') || document.documentElement.lang || 'auto';
			
			var queryParams = [];
			if (token) queryParams.push('token=' + encodeURIComponent(token));
			if (curLang) queryParams.push('lang=' + encodeURIComponent(curLang));
			var qs = queryParams.length > 0 ? ('?' + queryParams.join('&')) : '';

			var webUrl = 'https://' + window.location.hostname + ':' + webPort + '/transmission/web/' + qs;

			var statusText = E('span', {
				'style': 'font-weight: bold; font-style: italic; font-size: 14px; margin-right: 6px; ' +
				         (isRunning ? 'color: #008000;' : 'color: #cc0000;')
			}, isRunning ? _('Transox RUNNING') : _('Transox NOT RUNNING'));

			var toggleBtn = E('button', {
				'id': 'btn_toggle_transox_service',
				'class': 'btn cbi-button ' + (isRunning ? 'cbi-button-reset' : 'cbi-button-action'),
				'type': 'button',
				'style': 'margin: 0;',
				'disabled': isBusy ? true : null
			}, isRunning ? _('Stop Service') : _('Start Service'));

			var openBtn = isRunning ? E('a', {
				'id': 'btn_open_transox_web',
				'class': 'btn cbi-button cbi-button-action',
				'href': webUrl,
				'target': '_blank',
				'rel': 'noreferrer',
				'style': 'text-decoration: none; display: inline-flex; align-items: center;'
			}, _('Open Web Interface')) : E('button', {
				'class': 'btn cbi-button cbi-button-action',
				'type': 'button',
				'disabled': true
			}, _('Open Web Interface'));

			dom.content(container, [statusText, toggleBtn, openBtn]);
		}

		container.addEventListener('click', function(ev) {
			var openTarget = ev.target.closest('#btn_open_transox_web');
			if (openTarget) {
				// Native link navigation via target="_blank" with concurrent background cert sync
				fs.exec('/usr/bin/transox-service', ['sync-cert']).catch(function() {});
				return;
			}

			var btn = ev.target.closest('#btn_toggle_transox_service');
			if (!btn || isBusy) return;
			ev.preventDefault();

			isBusy = true;
			var targetAction = isRunningState ? 'stop' : 'start';
			var modalTitle = isRunningState ? _('Stopping Transox Service') : _('Starting Transox Service');

			var secondsLeft = 3;
			var progressText = E('p', {}, _('Applying service configuration (%ds)...').format(secondsLeft));
			var modalBody = [
				E('p', { 'class': 'spinning' }, _('Please wait while Transox service is being updated...')),
				progressText
			];

			ui.showModal(modalTitle, modalBody);

			var countdownTimer = window.setInterval(function() {
				secondsLeft--;
				if (secondsLeft > 0) {
					dom.content(progressText, _('Applying service configuration (%ds)...').format(secondsLeft));
				}
			}, 1000);

			var execPromise = fs.exec('/usr/bin/transox-service', [targetAction]);
			var delayPromise = new Promise(function(resolve) {
				window.setTimeout(resolve, 3000);
			});

			Promise.all([execPromise, delayPromise]).then(function(resArray) {
				window.clearInterval(countdownTimer);
				ui.hideModal();
				isBusy = false;

				var execRes = resArray[0] || {};
				var result = {};
				try {
					result = JSON.parse((execRes.stdout || '').trim());
				} catch(e) {}

				var finalRunning = (result.running !== undefined) ? result.running : (targetAction === 'start');
				updateDom(finalRunning);
			}).catch(function(err) {
				window.clearInterval(countdownTimer);
				ui.hideModal();
				isBusy = false;
				checkTransmissionRunning().then(function(isRunning) {
					updateDom(isRunning);
				});
			});
		});

		checkTransmissionRunning().then(function(isRunning) {
			updateDom(isRunning);
		});

		poll.add(function() {
			if (!isBusy) {
				return checkTransmissionRunning().then(function(isRunning) {
					if (!isBusy) updateDom(isRunning);
				});
			}
		});

		return container;
	}
});

// Download Directory Custom Component: Clean Path in Select + Inline Attribute Label Behind
var CBIDownloadDirectory = form.ListValue.extend({
	renderWidget: function(section_id, option_index, cfgvalue) {
		var selectNode = form.ListValue.prototype.renderWidget.apply(this, arguments);

		var attrMap = this.attrMap || {};
		var currentVal = cfgvalue || uci.get('transmission', section_id, 'download_dir') || '';
		var initialAttr = attrMap[currentVal] || '';

		var badgeNode = E('span', {
			'id': 'transox_dir_attr_badge',
			'style': 'margin-left: 8px;'
		}, initialAttr);

		selectNode.addEventListener('change', function(ev) {
			var val = ev.target.value;
			dom.content(badgeNode, attrMap[val] || '');
		});

		return E('div', { 'style': 'display: inline-flex; align-items: center; flex-wrap: wrap; gap: 8px; margin: 0; padding: 0;' }, [
			selectNode,
			badgeNode
		]);
	}
});

// Interactive Firewall Port Control Button with Countdown Modal (Ariox Model)
var CBIFirewallPortControl = form.DummyValue.extend({
	renderWidget: function(section_id, option_index, cfgvalue) {
		var container = E('div', {
			'id': 'transox_firewall_control_box',
			'style': 'display: inline-flex; align-items: center; gap: 12px; margin: 0; padding: 0; text-align: left;'
		});

		var currentState = {
			open: (window._transox_init_firewall && window._transox_init_firewall.open) || false,
			port: (window._transox_init_firewall && window._transox_init_firewall.port) || uci.get('transmission', section_id, 'web_port') || '9091',
			busy: false
		};

		function updateDom() {
			var isOpen = !!currentState.open;
			var port = currentState.port;

			var btn = E('button', {
				'id': 'btn_toggle_transox_firewall',
				'class': 'btn cbi-button ' + (isOpen ? 'cbi-button-reset' : 'cbi-button-action'),
				'type': 'button',
				'style': 'margin: 0;',
				'disabled': currentState.busy ? true : null
			}, isOpen ? _('Close Firewall Port') : _('Open Firewall Port'));

			var statusColor = isOpen ? '#d97706' : '#008000';
			var statusMsg = isOpen ? _('(WAN port %s is open)').format(port) : _('(Current: LAN only, port %s closed)').format(port);

			var txt = E('span', {
				'style': 'color: ' + statusColor + '; font-size: 13px; font-weight: 500;'
			}, statusMsg);

			dom.content(container, [btn, txt]);
		}

		container.addEventListener('click', function(ev) {
			var btn = ev.target.closest('#btn_toggle_transox_firewall');
			if (!btn || currentState.busy) return;
			ev.preventDefault();

			currentState.busy = true;

			var portInput = document.getElementById('widget.cbid.transmission.' + section_id + '.web_port') ||
			                document.querySelector('#cbid\\\\.transmission\\\\.' + section_id + '\\\\.web_port input') ||
			                document.querySelector('input[name="cbid.transmission.' + section_id + '.web_port"]') ||
			                document.querySelector('input[name$=".web_port"]');
			var currentPort = (portInput && portInput.value && String(portInput.value).trim()) ? String(portInput.value).trim() : (currentState.port || '9091');
			var targetAction = currentState.open ? 'close' : 'open';

			var secondsLeft = 3;
			var progressText = E('p', {}, _('Reloading firewall and applying network changes (%ds)...').format(secondsLeft));
			var modalBody = [
				E('p', { 'class': 'spinning' }, _('Please wait while firewall configuration is being applied...')),
				progressText
			];

			ui.showModal(_('Applying Firewall Configuration'), modalBody);

			var countdownTimer = window.setInterval(function() {
				secondsLeft--;
				if (secondsLeft > 0) {
					dom.content(progressText, _('Reloading firewall and applying network changes (%ds)...').format(secondsLeft));
				}
			}, 1000);

			var execPromise = fs.exec('/usr/bin/transox-firewall', [targetAction, currentPort]);
			var delayPromise = new Promise(function(resolve) {
				window.setTimeout(resolve, 3000);
			});

			Promise.all([execPromise, delayPromise]).then(function(resArray) {
				window.clearInterval(countdownTimer);
				ui.hideModal();

				var execRes = resArray[0] || {};
				var result = {};
				try {
					result = JSON.parse((execRes.stdout || '').trim());
				} catch(e) {}

				if (execRes.code !== 0 || result.success === false) {
					ui.addNotification(null, E('p', {}, _('Failed to update firewall rule: %s').format(result.error || execRes.stderr || _('Unknown error'))), 'error');
					fs.exec('/usr/bin/transox-firewall', ['status', currentPort]).then(function(st) {
						try {
							var sr = JSON.parse((st.stdout || '').trim());
							if (sr.open !== undefined) currentState.open = !!sr.open;
							if (sr.port) currentState.port = sr.port;
						} catch(e) {}
						currentState.busy = false;
						updateDom();
					}).catch(function() {
						currentState.busy = false;
						updateDom();
					});
					return;
				}

				currentState.open = (result.open !== undefined) ? result.open : (targetAction === 'open');
				currentState.port = result.port || currentPort;
				currentState.busy = false;

				updateDom();
			}).catch(function(err) {
				window.clearInterval(countdownTimer);
				ui.hideModal();
				ui.addNotification(null, E('p', {}, _('Failed to update firewall rule: %s').format((err && err.message) || err || _('Unknown error'))), 'error');
				currentState.busy = false;
				updateDom();
			});
		});

		updateDom();
		return container;
	}
});

var CBITransoxLog = form.DummyValue.extend({
	render: function(section_id, option_index, cfgvalue) {
		var container = E('div', { 'id': 'log_textarea', 'style': 'padding: 10px 0; text-align: left; width: 100%;' });

		var filterInput = E('input', { 'type': 'text', 'class': 'cbi-input-text', 'style': 'width: 220px; margin-right: 10px;', 'placeholder': _('Filter keywords...') });
		var scrollDownBtn = E('button', { 'class': 'cbi-button cbi-button-neutral', 'type': 'button', 'style': 'margin-right: 8px;' }, _('Scroll to Bottom'));
		var scrollUpBtn = E('button', { 'class': 'cbi-button cbi-button-neutral', 'type': 'button' }, _('Scroll to Top'));
		var clearBtn = E('button', { 'class': 'cbi-button cbi-button-reset', 'type': 'button', 'style': 'margin-right: 8px;' }, _('Clear View'));

		var textarea = E('textarea', {
			'id': 'transox_syslog',
			'style': 'width: 100%; min-height: 420px; font-family: monospace; font-size: 12px; line-height: 1.5; background: #ffffff; border: 1px solid #d8e2ea; border-radius: 4px; padding: 8px 12px; margin: 10px 0; box-sizing: border-box; resize: vertical;',
			'readonly': 'readonly',
			'wrap': 'off'
		});

		scrollDownBtn.addEventListener('click', function() { textarea.scrollTop = textarea.scrollHeight; });
		scrollUpBtn.addEventListener('click', function() { textarea.scrollTop = 0; });
		function loadLogContent() {
			Promise.all([
				fs.read_direct('/var/log/transox.log').catch(function() { return ''; }),
				fs.read_direct('/var/log/transmission.log').catch(function() { return ''; }),
				fs.exec('/sbin/logread', ['-e', 'transmission-daemon', '-l', '100']).catch(function() { return { stdout: '' }; })
			]).then(function(results) {
				var fileLogContent = (results[0] || '') + '\n' + (results[1] || '');
				var daemonSyslog = (results[2] && results[2].stdout) || '';
				var combinedLines = (fileLogContent + '\n' + daemonSyslog).trim().split('\n').filter(Boolean);
				
				var filter = filterInput.value.trim().toLowerCase();
				var uniqueLines = [];
				var seen = {};
				for (var i = 0; i < combinedLines.length; i++) {
					var line = combinedLines[i].trim();
					if (line && !seen[line]) {
						seen[line] = true;
						uniqueLines.push(line);
					}
				}
				if (filter) {
					uniqueLines = uniqueLines.filter(function(l) { return l.toLowerCase().indexOf(filter) !== -1; });
				}
				textarea.value = uniqueLines.length > 0 ? uniqueLines.join('\n') : _('No log entries recorded.');
			}).catch(function(err) {
				textarea.value = _('Unable to read system log for Transox.');
			});
		}

		clearBtn.addEventListener('click', function() {
			textarea.value = '';
			fs.exec('/usr/bin/transox-log', ['action=clear']).catch(function() {});
		});

		filterInput.addEventListener('input', loadLogContent);

		loadLogContent();
		poll.add(loadLogContent);

		dom.content(container, [
			E('div', { 'style': 'margin-bottom: 8px; display: flex; align-items: center; flex-wrap: wrap; gap: 8px;' }, [
				E('label', {}, _('Filter: ')),
				filterInput,
				scrollDownBtn,
				clearBtn
			]),
			textarea,
			E('div', {}, [scrollUpBtn])
		]);

		return E('div', { 'class': 'transox-log-container', 'style': 'width: 100%;' }, container);
	}
});

return view.extend({
	load: function() {
		return Promise.all([
			uci.load('transmission'),
			uci.load('firewall'),
			uci.load('luci'),
			fs.exec('/bin/df', ['-k']).catch(function() { return { stdout: '' }; }),
			fs.exec('/usr/bin/transox-firewall', ['status']).catch(function() { return { stdout: '{"open":false,"port":"9091"}' }; })
		]);
	},

	render: function(res) {
		var m, s, o;
		var dfOutput = (res[3] && res[3].stdout) || '';
		var partitions = parseAvailablePartitions(dfOutput);

		try {
			window._transox_init_firewall = JSON.parse(((res[4] && res[4].stdout) || '').trim());
		} catch(e) {
			window._transox_init_firewall = { open: false, port: '9091' };
		}

		m = new form.Map('transmission', _('BTDownloader'), 
			_('Transox is a lightweight BitTorrent download client powered by the Transmission engine, featuring an independent modern Web console. All download, BitTorrent and bandwidth settings are managed directly inside the Web Console.')
		);

		s = m.section(form.TypedSection, 'transmission');
		s.anonymous = true;
		s.addremove = false;

		s.tab('general', _('General Settings'));
		s.tab('bandwidth', _('Bandwidth & Peers'));
		s.tab('advanced', _('Advanced & Scheduling'));
		s.tab('log', _('System Log'));

		// --- Tab 1: General Settings ---
		// 1. Service Status & Control Buttons (No Checkbox)
		o = s.taboption('general', CBITransoxStatusControl, '_status', _('Service Status'));

		// 2. Storage Partition Dropdown (Clean Path in Select + Inline Attribute Label Behind)
		o = s.taboption('general', CBIDownloadDirectory, 'download_dir', _('Download directory'));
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
				o.attrMap[currentDir] = '(' + _('Custom Path') + ')';
			}

			o.description = _('Select an external USB drive, TF/SD card, or EMMC data storage partition (>= 4GB).');
		} else {
			o.value('', _('None (No storage partition >= 4GB found)'));
			o.attrMap[''] = '';
			o.description = _('No storage partition >= 4GB detected. Please connect a USB drive, TF/SD card, or external hard drive.');
		}

		// 3. Run Daemon User & Group
		o = s.taboption('general', widgets.UserSelect, 'user', _('Run daemon as user'), 
			_('System user for running the background downloader process.')
		);
		o.default = 'transmission';

		o = s.taboption('general', widgets.GroupSelect, 'group', _('Run daemon as group'),
			_('System group for running the background downloader process.')
		);
		o.default = 'transmission';

		// 4. Web Console Port
		var o_web_port = s.taboption('general', form.Value, 'web_port', _('Web Console Port'), 
			_('The independent port used to access the Transox Web Management UI.')
		);
		o_web_port.datatype = 'port';
		o_web_port.default = '9091';
		o_web_port.placeholder = '9091';
		o_web_port.rmempty = false;
		o_web_port.write = function(section_id, formvalue) {
			uci.set('transmission', section_id, 'web_port', formvalue);
			var rules = uci.sections('firewall', 'rule') || [];
			for (var i = 0; i < rules.length; i++) {
				if (rules[i].name === 'Allow-Transox-Web' || rules[i].name === 'Allow-Transmission-Web') {
					uci.set('firewall', rules[i]['.name'], 'dest_port', String(formvalue));
				}
			}
		};

		// 5. Interactive Firewall Port Control Button
		o = s.taboption('general', CBIFirewallPortControl, '_firewall_port', _('Firewall Access'),
			_('Open or close external remote WAN access for the configured Web Console port.')
		);

		// 6. Web Console User Credentials (Mandatory & Always Enforced)
		o = s.taboption('general', form.Value, 'web_username', _('Web Login Username'),
			_('Independent username for logging in to the Web Console.')
		);
		o.placeholder = 'transox';
		o.default = 'transox';

		o = s.taboption('general', form.Value, 'web_password', _('Web Login Password'),
			_('Independent password for logging in to the Web Console.')
		);
		o.password = true;

		// --- Tab 2: Bandwidth & Speed Limits ---
		// Speed Limits
		o = s.taboption('bandwidth', form.Flag, 'speed_limit_down_enabled', _('Enable Download Speed Limit'),
			_('Configures the startup default download limit. Real-time dynamic limits can be adjusted directly in the Transox Web Console instantly.')
		);
		setFlagBool(o);
		o = s.taboption('bandwidth', form.Value, 'speed_limit_down', _('Download Speed Limit'), 'KB/s');
		o.datatype = 'uinteger';
		o.depends('speed_limit_down_enabled', 'true');

		o = s.taboption('bandwidth', form.Flag, 'speed_limit_up_enabled', _('Enable Upload Speed Limit'),
			_('Configures the startup default upload limit. Real-time dynamic limits can be adjusted directly in the Transox Web Console instantly.')
		);
		setFlagBool(o);
		o = s.taboption('bandwidth', form.Value, 'speed_limit_up', _('Upload Speed Limit'), 'KB/s');
		o.datatype = 'uinteger';
		o.depends('speed_limit_up_enabled', 'true');

		// Alt Speed
		o = s.taboption('bandwidth', form.Flag, 'alt_speed_enabled', _('Enable Alternative Speed Limit'),
			_('Configures the startup default turtle speed mode. It can also be toggled instantly from the Web Console header.')
		);
		setFlagBool(o);
		o = s.taboption('bandwidth', form.Value, 'alt_speed_down', _('Alt Download Speed'), 'KB/s');
		o.datatype = 'uinteger';
		o.depends('alt_speed_enabled', 'true');
		o = s.taboption('bandwidth', form.Value, 'alt_speed_up', _('Alt Upload Speed'), 'KB/s');
		o.datatype = 'uinteger';
		o.depends('alt_speed_enabled', 'true');

		// Peer Limits
		o = s.taboption('bandwidth', form.Value, 'peer_limit_global', _('Global Peer Limit'));
		o.datatype = 'uinteger';
		o.default = '240';

		o = s.taboption('bandwidth', form.Value, 'peer_limit_per_torrent', _('Peer Limit Per Torrent'));
		o.datatype = 'uinteger';
		o.default = '60';

		o = s.taboption('bandwidth', form.Value, 'upload_slots_per_torrent', _('Upload Slots Per Torrent'));
		o.datatype = 'uinteger';
		o.default = '14';

		// Peer Port
		o = s.taboption('bandwidth', form.Value, 'peer_port', _('Peer Listening Port'));
		o.datatype = 'port';
		o.default = '51413';

		o = s.taboption('bandwidth', form.Flag, 'peer_port_random_on_start', _('Random Peer Port On Start'));
		setFlagBool(o);

		o = s.taboption('bandwidth', form.Flag, 'port_forwarding_enabled', _('Port Forwarding (UPnP / NAT-PMP)'));
		setFlagBool(o);
		o.default = 'true';

		// Features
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

		// Queueing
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

		// --- Tab 3: Advanced & Scheduling ---
		o = s.taboption('advanced', form.Value, 'config_dir', _('Config file directory'));
		o.default = '/etc/transmission';

		o = s.taboption('advanced', form.Value, 'web_home', _('Custom Web UI directory'),
			_('Custom directory path for third-party Web UI (e.g. Transmission Web Control or Flood).')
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

		// Alt Speed Timing
		o = s.taboption('advanced', form.Flag, 'alt_speed_time_enabled', _('Enable Alternative Speed Timing'));
		setFlagBool(o);
		o = s.taboption('advanced', form.Value, 'alt_speed_time_begin', _('Alt Speed Begin Time'), _('Minutes from midnight (0-1439)'));
		o.datatype = 'range(0,1439)';
		o.depends('alt_speed_time_enabled', 'true');
		o = s.taboption('advanced', form.Value, 'alt_speed_time_end', _('Alt Speed End Time'), _('Minutes from midnight (0-1439)'));
		o.datatype = 'range(0,1439)';
		o.depends('alt_speed_time_enabled', 'true');

		// Ratio & Seeding Limits
		o = s.taboption('advanced', form.Flag, 'ratio_limit_enabled', _('Enable Seed Ratio Limit'));
		setFlagBool(o);
		o = s.taboption('advanced', form.Value, 'ratio_limit', _('Seed Ratio Limit'));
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

		// --- Tab 4: System Logs ---
		s.taboption('log', CBITransoxLog, '_log');

		return m.render();
	},

	handleSaveApply: function(ev, mode) {
		return this.super('handleSaveApply', [ ev, mode ]).then(function() {
			return fs.exec('/usr/bin/transox-service', ['sync-web']).catch(function() {});
		});
	}
});
