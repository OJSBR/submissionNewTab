<?php

/**
 * @file plugins/generic/submissionNewTab/tests/DashboardContractTest.php
 *
 * Copyright (c) 2026 OJSBR (https://ojsbr.com)
 * Distributed under the GNU GPL v3. For full terms see the file docs/COPYING.
 *
 * @class DashboardContractTest
 *
 * @brief What the plugin relies on in the core of the running application (OJS
 *        or OMP): the template of the dashboard pages, the address that opens a
 *        submission and the markup of the rows. A change in any of them would
 *        make the links silently disappear or point to the wrong place.
 */

namespace APP\plugins\generic\submissionNewTab\tests;

use APP\plugins\generic\submissionNewTab\SubmissionNewTabPlugin;
use PHPUnit\Framework\Attributes\CoversClass;
use PKP\tests\PKPTestCase;

#[CoversClass(SubmissionNewTabPlugin::class)]
class DashboardContractTest extends PKPTestCase
{
    protected function coreRoot(): string
    {
        return dirname(__DIR__, 4);
    }

    protected function coreScript(): string
    {
        $path = $this->coreRoot() . '/js/build.js';
        $this->assertFileExists($path);
        return (string) file_get_contents($path);
    }

    public function testTheDashboardPagesUseTheTemplateOfTheHook(): void
    {
        $template = $this->coreRoot() . '/lib/pkp/templates/' . SubmissionNewTabPlugin::DASHBOARD_TEMPLATE;
        $this->assertFileExists($template);
        $handler = (string) file_get_contents($this->coreRoot() . '/lib/pkp/pages/dashboard/PKPDashboardHandler.php');
        $this->assertStringContainsString("display('" . SubmissionNewTabPlugin::DASHBOARD_TEMPLATE . "')", $handler);
    }

    public function testTheDashboardOpensTheSubmissionOfTheAddress(): void
    {
        $script = $this->coreScript();
        $this->assertStringContainsString('dashboard/editorial?workflowSubmissionId=', $script);
        $this->assertStringContainsString('dashboard/mySubmissions?workflowSubmissionId=', $script);
        $this->assertStringContainsString('submission?id=', $script);
    }

    public function testTheRowsCarryTheIdOfTheSubmissionWhereThePluginReadsIt(): void
    {
        $script = $this->coreScript();
        // Title cell and "View" button of a submission row.
        $this->assertMatchesRegularExpression('/[{,]\\s*id\\s*:\\s*["\']submission-title-["\']\\s*\\+/', $script);
        $this->assertMatchesRegularExpression('/["\']aria-describedby["\']\\s*:\\s*["\']submission-title-["\']\\s*\\+/', $script);
        $this->assertStringContainsString('bg-stage-incomplete-submission', $script);
    }

    public function testTheScriptSkipsTheReviewAssignmentsOfAReviewer(): void
    {
        $script = (string) file_get_contents(dirname(__DIR__) . '/js/submissionNewTab.js');
        // Their rows carry the id of the review assignment, not of the submission.
        $this->assertStringContainsString("'/dashboard/reviewAssignments'", $script);
    }

    public function testVersionFileNamesThePluginAndItsClass(): void
    {
        $xml = simplexml_load_file(dirname(__DIR__) . '/version.xml');
        $this->assertSame('submissionNewTab', (string) $xml->application);
        $this->assertSame('plugins.generic', (string) $xml->type);
        $this->assertSame('SubmissionNewTabPlugin', (string) $xml->class);
        $this->assertMatchesRegularExpression('/^5\.\d+\.\d+\.\d+$/', (string) $xml->release);
    }
}
