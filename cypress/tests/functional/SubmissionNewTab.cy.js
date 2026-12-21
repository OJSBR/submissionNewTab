/**
 * @file cypress/tests/functional/SubmissionNewTab.cy.js
 *
 * Copyright (c) 2026 OJSBR (https://ojsbr.com)
 * Distributed under the GNU GPL v3. For full terms see the file docs/COPYING.
 *
 * Functional tests of "Open submissions in a new tab", on the dashboard: each
 * row gets a link on its ID and a new tab icon pointing to the address that
 * opens the submission; that address opens the submission; a plain click on the
 * ID still opens the side panel.
 *
 * Parameters (--env): contextPath, adminUser, adminPassword (captcha on login
 * must be off for the run). The defaults match the data set of PKP's continuous
 * integration. The first test enables the plugin when it is off.
 */

describe('Submission New Tab plugin', function() {
	const contextPath = Cypress.env('contextPath') || 'publicknowledge';
	const adminUser = Cypress.env('adminUser') || 'admin';
	const adminPassword = Cypress.env('adminPassword') || 'admin';
	const row = 'submissionnewtabplugin';

	const pageUrl = (path) => '/index.php/' + contextPath + (path ? '/' + path : '');

	const waitJQuery = () => cy.window({timeout: 60000}).should((win) => {
		expect(win.jQuery && win.jQuery.active, 'pending jQuery requests').to.eq(0);
	});

	const request = (options) => cy.window({log: false}).then((win) => cy.request(Object.assign(
		{timeout: 90000},
		typeof options === 'string' ? {url: options} : options,
		{headers: Object.assign({'User-Agent': win.navigator.userAgent}, (typeof options === 'string' ? {} : options.headers) || {})}
	)));

	const login = (username, password) => {
		cy.clearCookies();
		request(pageUrl('login')).then((response) => {
			const token = /name="csrfToken" value="([^"]+)"/.exec(response.body)[1];
			const action = /<form[^>]*id="login"[^>]*action="([^"]+)"/.exec(response.body)[1];
			request({method: 'POST', url: action, form: true, body: {csrfToken: token, username: username, password: password}, log: false});
		});
		cy.visit(pageUrl('submissions') + '?reload=' + Date.now());
		cy.get('body').then(($body) => {
			if ($body.find('form#login').length) {
				cy.get('form#login input[name="username"]').type(username, {delay: 0});
				cy.get('form#login input[name="password"]').type(password, {delay: 0, log: false});
				cy.get('form#login').submit();
				cy.get('form#login', {timeout: 30000}).should('not.exist');
			}
		});
	};

	const openDashboard = () => {
		cy.visit(pageUrl('dashboard/editorial') + '?currentViewId=active&reload=' + Date.now());
		cy.get('tr [id^="submission-title-"]', {timeout: 60000}).should('have.length.greaterThan', 0);
	};

	it('Enables the plugin', function() {
		login(adminUser, adminPassword);
		cy.visit(pageUrl('management/settings/website') + '?reload=' + Date.now() + '#plugins');
		cy.get('button[id="plugins-button"]', {timeout: 60000}).click();
		waitJQuery();
		cy.get('input[id^="select-cell-' + row + '-enabled"]', {timeout: 30000}).then(($checkbox) => {
			if (!$checkbox.is(':checked')) {
				cy.wrap($checkbox).click();
				waitJQuery();
			}
		});
		cy.get('input[id^="select-cell-' + row + '-enabled"]').should('be.checked');
	});

	it('Gives each row a link to the address that opens the submission', function() {
		login(adminUser, adminPassword);
		openDashboard();
		cy.get('tr [id^="submission-title-"]').first().then(($title) => {
			const id = $title.attr('id').replace('submission-title-', '');
			const $row = $title.closest('tr');
			cy.wrap($row).find('a.submissionNewTab__id').should('have.text', id)
				.and('have.attr', 'href').and('include', 'workflowSubmissionId=' + id);
			cy.wrap($row).find('a.submissionNewTab__open').should('have.attr', 'target', '_blank')
				.and('have.attr', 'href').and('include', 'workflowSubmissionId=' + id);
			cy.wrap($row).find('a.submissionNewTab__open .-screenReader').invoke('text').should('not.be.empty');
		});
	});

	it('Opens the submission from the address of the link', function() {
		login(adminUser, adminPassword);
		openDashboard();
		cy.get('tr a.submissionNewTab__open').first().invoke('attr', 'href').then((href) => {
			const id = /workflowSubmissionId=(\d+)/.exec(href)[1];
			cy.visit(href);
			cy.location('search', {timeout: 30000}).should('include', 'workflowSubmissionId=' + id);
			cy.get('[role="dialog"]', {timeout: 60000}).should('be.visible');
		});
	});

	it('Keeps opening the side panel on a plain click on the ID', function() {
		login(adminUser, adminPassword);
		openDashboard();
		cy.get('tr a.submissionNewTab__id').first().then(($link) => {
			const id = $link.text().trim();
			cy.wrap($link).click();
			cy.get('[role="dialog"]', {timeout: 60000}).should('be.visible');
			cy.location('search').should('include', 'workflowSubmissionId=' + id);
		});
	});
});
