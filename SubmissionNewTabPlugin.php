<?php

/**
 * @file plugins/generic/submissionNewTab/SubmissionNewTabPlugin.php
 *
 * Copyright (c) 2026 OJSBR (https://ojsbr.com)
 * Distributed under the GNU GPL v3. For full terms see the file docs/COPYING.
 *
 * @class SubmissionNewTabPlugin
 *
 * @brief Lets each submission of the lists of the dashboard be opened in a new
 *        browser tab, as the links of the submission lists allowed up to 3.4.
 *
 * In 3.5 the lists of the dashboard open a submission in a side panel through a
 * button, so a submission can no longer be opened in a new tab. The dashboard
 * itself opens the submission given in the address
 * (`dashboard/editorial?workflowSubmissionId=<id>`, the address used by the
 * emails of the core), so the plugin only adds real links to that address:
 * the submission ID becomes a link, an icon "Open in a new tab" is added next
 * to "View", and Ctrl/Cmd, Shift or middle click on "View" opens the
 * submission in a new tab. A plain click keeps opening the side panel.
 * Nothing in the core is changed. Works in OJS and OMP 3.5, which share the
 * dashboard.
 */

namespace APP\plugins\generic\submissionNewTab;

use APP\core\Application;
use APP\template\TemplateManager;
use PKP\plugins\GenericPlugin;
use PKP\plugins\Hook;

class SubmissionNewTabPlugin extends GenericPlugin
{
    /** Template of the dashboard pages (editorial, my submissions, review assignments). */
    public const DASHBOARD_TEMPLATE = 'dashboard/editors.tpl';

    /**
     * Registers the plugin and, when it is enabled, its hook. The plugin acts only
     * on a web page, so the hook is registered only when the plugin is enabled.
     *
     * @param string $category
     * @param string $path
     * @param ?int $mainContextId
     *
     * @return bool
     */
    public function register($category, $path, $mainContextId = null)
    {
        $success = parent::register($category, $path, $mainContextId);
        if (Application::isUnderMaintenance()) {
            return $success;
        }
        if ($success && $this->getEnabled($mainContextId)) {
            Hook::add('TemplateManager::display', $this->addAssets(...));
        }
        return $success;
    }

    /**
     * The name of the plugin in the list of plugins.
     *
     * @return string
     */
    public function getDisplayName()
    {
        return __('plugins.generic.submissionNewTab.displayName');
    }

    /**
     * The description of the plugin in the list of plugins.
     *
     * @return string
     */
    public function getDescription()
    {
        return __('plugins.generic.submissionNewTab.description');
    }

    /**
     * Loads the script and the style of the plugin on the dashboard pages only.
     *
     * @param array $args [$templateMgr, &$template]
     */
    public function addAssets(string $hookName, array $args): bool
    {
        $templateMgr = $args[0];
        if (($args[1] ?? null) !== self::DASHBOARD_TEMPLATE || !$templateMgr instanceof TemplateManager) {
            return Hook::CONTINUE;
        }
        $request = Application::get()->getRequest();
        if (!$request->getContext()) {
            return Hook::CONTINUE;
        }

        $data = json_encode([
            'i18n' => [
                'newTab' => __('plugins.generic.submissionNewTab.newTab'),
            ],
        ], JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_HEX_TAG | JSON_HEX_AMP);

        $baseUrl = $request->getBaseUrl() . '/' . $this->getPluginPath();
        $templateMgr->addStyleSheet('submissionNewTab', $baseUrl . '/styles/submissionNewTab.css' . $this->assetQuery('styles/submissionNewTab.css'), ['contexts' => ['backend']]);
        $templateMgr->addJavaScript('submissionNewTabData', 'window.submissionNewTab = ' . $data . ';', ['inline' => true, 'contexts' => ['backend'], 'priority' => TemplateManager::STYLE_SEQUENCE_LATE]);
        $templateMgr->addJavaScript('submissionNewTab', $baseUrl . '/js/submissionNewTab.js' . $this->assetQuery('js/submissionNewTab.js'), ['contexts' => ['backend'], 'priority' => TemplateManager::STYLE_SEQUENCE_LAST]);

        return Hook::CONTINUE;
    }

    /**
     * The query string of a file of the plugin: its version and the time of the file, so that
     * browsers load the file again after an update, even within the same version.
     */
    protected function assetQuery(string $file): string
    {
        $version = $this->getCurrentVersion();
        $path = __DIR__ . '/' . $file;
        $time = is_file($path) ? filemtime($path) : false;
        return '?v=' . rawurlencode(($version ? $version->getVersionString() : '0') . ($time ? '-' . $time : ''));
    }
}

if (!PKP_STRICT_MODE) {
    class_alias('\APP\plugins\generic\submissionNewTab\SubmissionNewTabPlugin', '\SubmissionNewTabPlugin');
}
