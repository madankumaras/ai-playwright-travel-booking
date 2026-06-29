import pino from 'pino';

/**
 * FailureAnalyzer — AI-powered root cause analysis for test failures
 */
export class FailureAnalyzer {
  private logger = pino();

  /**
   * Analyze test failure and provide root cause insights
   */
  analyzeFailure(
    testName: string,
    error: string,
    context?: {
      url?: string;
      screenshot?: string;
      html?: string;
      consoleErrors?: string[];
    }
  ): {
    rootCause: string;
    severity: 'critical' | 'major' | 'minor';
    suggestions: string[];
    category: string;
  } {
    this.logger.info(`Analyzing failure for test: ${testName}`);

    // Parse error message
    const errorLower = error.toLowerCase();

    // Check for common failure patterns
    if (
      errorLower.includes('timeout') ||
      errorLower.includes('not found') ||
      errorLower.includes('element')
    ) {
      return this.analyzeElementFailure(error, context);
    }

    if (errorLower.includes('assertion') || errorLower.includes('expect')) {
      return this.analyzeAssertionFailure(error, context);
    }

    if (errorLower.includes('network') || errorLower.includes('fetch') || errorLower.includes('api')) {
      return this.analyzeNetworkFailure(error, context);
    }

    if (errorLower.includes('navigation') || errorLower.includes('url')) {
      return this.analyzeNavigationFailure(error, context);
    }

    return this.analyzeGenericFailure(error, context);
  }

  /**
   * Analyze element-related failures
   */
  private analyzeElementFailure(
    error: string,
    context?: {
      url?: string;
      screenshot?: string;
      html?: string;
    }
  ): {
    rootCause: string;
    severity: 'critical' | 'major' | 'minor';
    suggestions: string[];
    category: string;
  } {
    return {
      rootCause: 'Element interaction failure - element not found or not clickable',
      severity: 'critical',
      suggestions: [
        'Verify element selector is correct and matches current UI',
        'Check if element is dynamically loaded and wait appropriately',
        'Ensure element is not hidden behind another overlay',
        'Check browser console for JavaScript errors',
        'Review screenshot for visual changes in the UI',
      ],
      category: 'Element Interaction',
    };
  }

  /**
   * Analyze assertion failures
   */
  private analyzeAssertionFailure(
    error: string,
    context?: {
      url?: string;
    }
  ): {
    rootCause: string;
    severity: 'critical' | 'major' | 'minor';
    suggestions: string[];
    category: string;
  } {
    const isTextAssertion =
      error.toLowerCase().includes('text') ||
      error.toLowerCase().includes('contain');

    if (isTextAssertion) {
      return {
        rootCause: 'Text content mismatch - expected text not found in element',
        severity: 'major',
        suggestions: [
          'Verify the expected text value is correct',
          'Check for whitespace or case sensitivity issues',
          'Ensure data is fully loaded before assertion',
          'Check for dynamic content or formatting changes',
        ],
        category: 'Assertion',
      };
    }

    return {
      rootCause: 'Assertion failed - actual value does not match expected value',
      severity: 'major',
      suggestions: [
        'Review the expected value in the assertion',
        'Check if business logic or data has changed',
        'Verify test data is appropriate for current environment',
        'Check for timing issues with dynamic content',
      ],
      category: 'Assertion',
    };
  }

  /**
   * Analyze network/API failures
   */
  private analyzeNetworkFailure(
    error: string,
    _context?: unknown
  ): {
    rootCause: string;
    severity: 'critical' | 'major' | 'minor';
    suggestions: string[];
    category: string;
  } {
    const isConnectionError =
      error.toLowerCase().includes('connection') ||
      error.toLowerCase().includes('refused') ||
      error.toLowerCase().includes('econnrefused');

    if (isConnectionError) {
      return {
        rootCause: 'Network connection failed - unable to reach API endpoint',
        severity: 'critical',
        suggestions: [
          'Check if API service is running and accessible',
          'Verify API base URL is correct',
          'Check network connectivity and firewall rules',
          'Review API server logs for errors',
          'Check if authentication credentials are valid',
        ],
        category: 'Network/API',
      };
    }

    return {
      rootCause: 'API request failed - server returned error response',
      severity: 'major',
      suggestions: [
        'Check API response status code and error message',
        'Verify request payload is correctly formatted',
        'Ensure API authentication token is valid',
        'Check API rate limiting',
        'Review API server logs',
      ],
      category: 'Network/API',
    };
  }

  /**
   * Analyze navigation failures
   */
  private analyzeNavigationFailure(
    _error: string,
    context?: {
      url?: string;
    }
  ): {
    rootCause: string;
    severity: 'critical' | 'major' | 'minor';
    suggestions: string[];
    category: string;
  } {
    return {
      rootCause: `Navigation failed - unable to navigate to URL: ${context?.url || 'unknown'}`,
      severity: 'critical',
      suggestions: [
        'Verify the URL is correct and accessible',
        'Check if application server is running',
        'Ensure network connectivity',
        'Check for redirect loops',
        'Review application logs',
      ],
      category: 'Navigation',
    };
  }

  /**
   * Analyze generic failures
   */
  private analyzeGenericFailure(
    error: string,
    _context?: unknown
  ): {
    rootCause: string;
    severity: 'critical' | 'major' | 'minor';
    suggestions: string[];
    category: string;
  } {
    return {
      rootCause: `Unexpected error: ${error.substring(0, 100)}...`,
      severity: 'major',
      suggestions: [
        'Check application and browser logs for detailed error messages',
        'Review test execution environment setup',
        'Verify all dependencies are correctly installed',
        'Check for race conditions or timing issues',
        'Run test in isolation to check for flakiness',
      ],
      category: 'Unknown',
    };
  }

  /**
   * Generate failure report
   */
  generateReport(
    testName: string,
    error: string,
    duration: number,
    context?: {
      url?: string;
      screenshot?: string;
      html?: string;
      consoleErrors?: string[];
    }
  ): string {
    const analysis = this.analyzeFailure(testName, error, context);

    let report = `
=== TEST FAILURE ANALYSIS ===
Test Name: ${testName}
Duration: ${(duration / 1000).toFixed(2)}s
Timestamp: ${new Date().toISOString()}

Category: ${analysis.category}
Severity: ${analysis.severity.toUpperCase()}

Root Cause:
${analysis.rootCause}

Suggestions:
${analysis.suggestions.map((s, i) => `${i + 1}. ${s}`).join('\n')}
`;

    if (context?.url) {
      report += `\nURL: ${context.url}`;
    }

    if (context?.consoleErrors && context.consoleErrors.length > 0) {
      report += `\nConsole Errors:\n${context.consoleErrors.join('\n')}`;
    }

    report += '\n===========================\n';

    return report;
  }
}
