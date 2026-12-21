/**
 * @file plugins/generic/submissionNewTab/js/submissionNewTab.js
 *
 * Copyright (c) 2026 OJSBR (https://ojsbr.com)
 * Distributed under the GNU GPL v3. For full terms see the file docs/COPYING.
 *
 * Gives each submission of the lists of the dashboard a real link, so that it
 * can be opened in a new browser tab:
 *
 * - the submission ID becomes a link (a plain click keeps opening the side panel);
 * - an icon "Open in a new tab" is added next to "View";
 * - Ctrl/Cmd, Shift or middle click on "View" opens the submission in a new tab.
 *
 * The address is the one the dashboard itself opens (and the core emails use):
 * the current dashboard page with workflowSubmissionId=<id>. A submission not
 * yet completed, without "View", goes to the submission wizard, as its button
 * "Complete submission" does.
 *
 * The rows are rendered by the core (Vue) and may be rendered again at any time
 * (filters, sorting, pages), so the links are added again after every change of
 * the page, and each address is computed from the row itself (the id of its
 * title cell, "submission-title-<id>").
 */
(function () {
	'use strict';

	var i18n = (window.submissionNewTab && window.submissionNewTab.i18n) || {};
	var TITLE_PREFIX = 'submission-title-';
	var VIEW = 'button[aria-describedby^="' + TITLE_PREFIX + '"]';
	var ID_CLASS = 'submissionNewTab__id';
	var OPEN_CLASS = 'submissionNewTab__open';

	/** The review assignments of a reviewer carry the id of the review assignment, not of the submission. */
	function isActive() {
		var path = window.location.pathname;
		return path.indexOf('/dashboard/') !== -1 && path.indexOf('/dashboard/reviewAssignments') === -1;
	}

	/** Path of the context ("/index.php/journal/en"), taken from the address of the dashboard. */
	function basePath() {
		var path = window.location.pathname;
		return path.slice(0, path.indexOf('/dashboard/'));
	}

	function submissionId(row) {
		var title = row.querySelector('[id^="' + TITLE_PREFIX + '"]');
		var id = title ? title.id.slice(TITLE_PREFIX.length) : '';
		return /^[0-9]+$/.test(id) ? id : null;
	}

	function viewButton(row, id) {
		return row.querySelector('button[aria-describedby="' + TITLE_PREFIX + id + '"]');
	}

	/** The address that opens the submission of the row, as its own button does. */
	function addressOf(row) {
		var id = submissionId(row);
		if (!id) {
			return null;
		}
		if (!viewButton(row, id) && row.querySelector('.bg-stage-incomplete-submission')) {
			return basePath() + '/submission?id=' + id;
		}
		var url = new URL(window.location.href);
		url.searchParams.delete('workflowMenuKey');
		url.searchParams.set('workflowSubmissionId', id);
		return url.toString();
	}

	/** The cell of the row that shows only the submission ID. */
	function idCell(row, id) {
		var cells = row.querySelectorAll('td');
		for (var i = 0; i < cells.length; i++) {
			if (cells[i].textContent.trim() === id && !cells[i].querySelector('button, input')) {
				return cells[i];
			}
		}
		return null;
	}

	function linkId(row, id, href) {
		var link = row.querySelector('a.' + ID_CLASS);
		if (link) {
			if (link.textContent.trim() === id) {
				if (link.getAttribute('href') !== href) {
					link.setAttribute('href', href);
				}
				return;
			}
			// The core reused the row for another submission: show its number again without the link.
			unwrap(link);
		}
		var cell = idCell(row, id);
		if (!cell) {
			return;
		}
		var text = null;
		for (var i = 0; i < cell.childNodes.length; i++) {
			if (cell.childNodes[i].nodeType === 3 && cell.childNodes[i].nodeValue.trim() === id) {
				text = cell.childNodes[i];
			}
		}
		if (!text) {
			return;
		}
		link = document.createElement('a');
		link.className = ID_CLASS;
		link.setAttribute('href', href);
		cell.insertBefore(link, text);
		// The text node itself is moved, so that the core keeps updating the same node.
		link.appendChild(text);
	}

	function unwrap(link) {
		while (link.firstChild) {
			link.parentNode.insertBefore(link.firstChild, link);
		}
		link.parentNode.removeChild(link);
	}

	function iconLink(row, id, href) {
		var link = row.querySelector('a.' + OPEN_CLASS);
		if (link && link.getAttribute('data-id') !== id) {
			link.parentNode.removeChild(link);
			link = null;
		}
		if (link) {
			if (link.getAttribute('href') !== href) {
				link.setAttribute('href', href);
			}
			return;
		}
		link = document.createElement('a');
		link.className = OPEN_CLASS;
		link.setAttribute('href', href);
		link.setAttribute('target', '_blank');
		link.setAttribute('rel', 'noopener');
		link.setAttribute('data-id', id);
		link.setAttribute('title', i18n.newTab || '');
		link.setAttribute('aria-describedby', TITLE_PREFIX + id);
		link.innerHTML = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" aria-hidden="true" focusable="false">'
			+ '<path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
		var label = document.createElement('span');
		label.className = '-screenReader';
		label.textContent = i18n.newTab || '';
		link.appendChild(label);

		var button = viewButton(row, id);
		if (button && button.parentNode) {
			button.parentNode.insertBefore(link, button.nextSibling);
			return;
		}
		var cells = row.querySelectorAll('td');
		if (cells.length) {
			cells[cells.length - 1].appendChild(link);
		}
	}

	function update() {
		if (!isActive()) {
			return;
		}
		var titles = document.querySelectorAll('tr [id^="' + TITLE_PREFIX + '"]');
		for (var i = 0; i < titles.length; i++) {
			var row = titles[i].closest('tr');
			var id = row && submissionId(row);
			var href = id && addressOf(row);
			if (href) {
				linkId(row, id, href);
				iconLink(row, id, href);
			}
		}
	}

	var pending = false;
	function schedule() {
		if (!pending) {
			pending = true;
			window.setTimeout(function () {
				pending = false;
				update();
			}, 50);
		}
	}

	function rowOf(target) {
		return target && target.closest ? target.closest('tr') : null;
	}

	/** Opens the submission of the row of a clicked element in a new tab, if it is "View". */
	function openInNewTab(event) {
		if (!isActive()) {
			return false;
		}
		var button = event.target && event.target.closest ? event.target.closest(VIEW) : null;
		var row = rowOf(button);
		var href = row && addressOf(row);
		if (!href) {
			return false;
		}
		event.preventDefault();
		event.stopPropagation();
		window.open(href, '_blank', 'noopener');
		return true;
	}

	document.addEventListener('click', function (event) {
		if (event.button !== 0) {
			return;
		}
		if (event.ctrlKey || event.metaKey || event.shiftKey) {
			openInNewTab(event);
			return;
		}
		// A plain click on the ID does what "View" does: the side panel.
		var link = event.target && event.target.closest ? event.target.closest('a.' + ID_CLASS) : null;
		var row = rowOf(link);
		var id = row && submissionId(row);
		var button = id && viewButton(row, id);
		if (button) {
			event.preventDefault();
			button.click();
		}
	}, true);

	// Middle click on "View" (middle click on the links is handled by the browser).
	document.addEventListener('mousedown', function (event) {
		if (event.button === 1 && isActive() && event.target && event.target.closest && event.target.closest(VIEW)) {
			event.preventDefault();
		}
	}, true);
	document.addEventListener('auxclick', function (event) {
		if (event.button === 1) {
			openInNewTab(event);
		}
	}, true);

	function start() {
		update();
		new MutationObserver(schedule).observe(document.body, {childList: true, subtree: true, characterData: true});
		window.addEventListener('popstate', schedule);
	}

	if (document.readyState === 'loading') {
		document.addEventListener('DOMContentLoaded', start);
	} else {
		start();
	}
})();
