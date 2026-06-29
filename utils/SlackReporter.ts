import dotenv from 'dotenv';
import pino from 'pino';

dotenv.config();

/**
 * SlackReporter — Send test results to Slack
 */
export class SlackReporter {
  private webhookUrl: string;
  private logger = pino();
  private isEnabled: boolean;

  constructor() {
    this.webhookUrl = process.env.SLACK_WEBHOOK_URL || '';
    this.isEnabled = !!this.webhookUrl && process.env.ENABLE_SLACK_REPORTING !== 'false';
  }

  /**
   * Send test results summary to Slack
   */
  async sendTestResults(results: {
    totalTests: number;
    passed: number;
    failed: number;
    skipped: number;
    duration: number;
  }): Promise<void> {
    if (!this.isEnabled) {
      this.logger.debug('Slack reporting disabled');
      return;
    }

    try {
      const message = this.buildMessage(results);
      await this.sendMessage(message);
      this.logger.info('Test results sent to Slack');
    } catch (error) {
      this.logger.error('Failed to send Slack message:', error);
    }
  }

  /**
   * Send test failure notification
   */
  async sendFailureNotification(testName: string, error: string, screenshot?: string): Promise<void> {
    if (!this.isEnabled) {
      return;
    }

    try {
      const message = {
        text: `Test Failure: ${testName}`,
        blocks: [
          {
            type: 'header',
            text: {
              type: 'plain_text',
              text: 'Test Failure Report',
            },
          },
          {
            type: 'section',
            fields: [
              {
                type: 'mrkdwn',
                text: `*Test:*\n${testName}`,
              },
              {
                type: 'mrkdwn',
                text: `*Status:*\n:x: Failed`,
              },
            ],
          },
          {
            type: 'section',
            text: {
              type: 'mrkdwn',
              text: `*Error:*\n\`\`\`${error}\`\`\``,
            },
          },
          {
            type: 'divider',
          },
          {
            type: 'context',
            elements: [
              {
                type: 'mrkdwn',
                text: `Timestamp: ${new Date().toISOString()}`,
              },
            ],
          },
        ],
      };

      if (screenshot) {
        message.blocks.push({
          type: 'section',
          text: {
            type: 'mrkdwn',
            text: `*Screenshot:* ${screenshot}`,
          },
        });
      }

      await this.sendMessage(message);
      this.logger.info(`Failure notification sent for: ${testName}`);
    } catch (error) {
      this.logger.error('Failed to send failure notification:', error);
    }
  }

  /**
   * Send test started notification
   */
  async sendTestStartedNotification(testSuite: string): Promise<void> {
    if (!this.isEnabled) {
      return;
    }

    try {
      const message = {
        text: `Test Suite Started: ${testSuite}`,
        blocks: [
          {
            type: 'section',
            text: {
              type: 'mrkdwn',
              text: `*Test Suite:* ${testSuite}\n*Status:* :hourglass_flowing_sand: Running\n*Started:* ${new Date().toISOString()}`,
            },
          },
        ],
      };

      await this.sendMessage(message);
    } catch (error) {
      this.logger.error('Failed to send test started notification:', error);
    }
  }

  /**
   * Build Slack message from test results
   */
  private buildMessage(results: {
    totalTests: number;
    passed: number;
    failed: number;
    skipped: number;
    duration: number;
  }): unknown {
    const passRate = ((results.passed / results.totalTests) * 100).toFixed(2);
    const passColor = results.failed === 0 ? '#36a64f' : '#ff0000';

    return {
      text: `Test Results: ${results.passed}/${results.totalTests} passed`,
      blocks: [
        {
          type: 'header',
          text: {
            type: 'plain_text',
            text: 'Test Execution Report',
          },
        },
        {
          type: 'section',
          fields: [
            {
              type: 'mrkdwn',
              text: `*Total Tests:*\n${results.totalTests}`,
            },
            {
              type: 'mrkdwn',
              text: `*Passed:*\n:white_check_mark: ${results.passed}`,
            },
            {
              type: 'mrkdwn',
              text: `*Failed:*\n:x: ${results.failed}`,
            },
            {
              type: 'mrkdwn',
              text: `*Skipped:*\n:fast_forward: ${results.skipped}`,
            },
            {
              type: 'mrkdwn',
              text: `*Pass Rate:*\n${passRate}%`,
            },
            {
              type: 'mrkdwn',
              text: `*Duration:*\n${(results.duration / 1000).toFixed(2)}s`,
            },
          ],
        },
        {
          type: 'divider',
        },
        {
          type: 'context',
          elements: [
            {
              type: 'mrkdwn',
              text: `Timestamp: ${new Date().toISOString()} | Environment: ${process.env.BASE_URL}`,
            },
          ],
        },
      ],
      attachments: [
        {
          color: passColor,
          title: `Pass Rate: ${passRate}%`,
          title_link: 'https://example.com/reports',
        },
      ],
    };
  }

  /**
   * Send message to Slack webhook
   */
  private async sendMessage(message: unknown): Promise<void> {
    if (!this.webhookUrl) {
      throw new Error('Slack webhook URL not configured');
    }

    const response = await fetch(this.webhookUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(message),
    });

    if (!response.ok) {
      throw new Error(`Slack API error: ${response.statusText}`);
    }
  }
}
