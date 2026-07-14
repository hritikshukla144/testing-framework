import { Command } from 'commander';
import { chromium } from 'playwright';
import fs from 'fs-extra';
import path from 'path';
import chalk from 'chalk';
import type { TestConfig } from '@rw/testing-core';

export const discoverCommand = new Command('discover')
  .description('Auto-discover selectors from a running website')
  .requiredOption('-u, --url <url>', 'Website URL to analyze')
  .option('-o, --output <file>', 'Output config file', 'tests/e2e.config.ts')
  .option('-c, --config <file>', 'Existing config to update')
  .action(async (options) => {
    console.log(chalk.blue(`\n🔍 Analyzing ${options.url}...\n`));

    const browser = await chromium.launch();
    const page = await browser.newPage();

    try {
      await page.goto(options.url);
      await page.waitForLoadState('networkidle');

      // Discover navigation
      const navSelectors = await discoverNavigation(page);
      console.log(chalk.green('✓ Found navigation'));

      // Discover auth elements
      const authSelectors = await discoverAuth(page);
      console.log(chalk.green('✓ Found authentication elements'));

      // Load existing config if provided
      let existingConfig: Partial<TestConfig> = {};
      if (options.config && await fs.pathExists(options.config)) {
        const configModule = await import(path.resolve(options.config));
        existingConfig = configModule.default || configModule;
        console.log(chalk.blue('✓ Loaded existing config'));
      }

      // Merge and generate new config
      const newConfig = generateConfig(options.url, existingConfig, navSelectors, authSelectors);
      
      // Write config
      const configPath = path.resolve(options.output);
      await fs.ensureDir(path.dirname(configPath));
      await fs.writeFile(configPath, newConfig);

      console.log(chalk.green(`\n✅ Config written to ${options.output}\n`));
      console.log(chalk.yellow('Review and update the generated selectors as needed.'));

    } catch (error) {
      console.error(chalk.red('❌ Error discovering selectors:'), error);
      process.exit(1);
    } finally {
      await browser.close();
    }
  });

async function discoverNavigation(page: any) {
  const selectors = [
    'nav', 'header nav', '.navbar', '[role="navigation"]',
    'header', '.header', '#header', '.navigation'
  ];

  for (const selector of selectors) {
    const count = await page.locator(selector).count();
    if (count > 0) {
      return {
        container: selector,
        logo: await findLogo(page),
        loginLink: await findLink(page, ['login', 'sign in', 'log in']),
        registerLink: await findLink(page, ['register', 'sign up', 'signup']),
      };
    }
  }
  return null;
}

async function findLogo(page: any): Promise<string | undefined> {
  const logoSelectors = ['.logo', '.brand', 'a[href="/"]', 'header img'];
  for (const selector of logoSelectors) {
    if (await page.locator(selector).count() > 0) {
      return selector;
    }
  }
  return undefined;
}

async function findLink(page: any, keywords: string[]): Promise<string | undefined> {
  for (const keyword of keywords) {
    const selector = `a:has-text("${keyword}")`;
    if (await page.locator(selector).count() > 0) {
      return selector;
    }
  }
  return undefined;
}

async function discoverAuth(page: any) {
  // Try to find login link and navigate to it
  const loginSelectors = [
    'a[href*="login"]',
    'a:has-text("Login")',
    'a:has-text("Sign in")'
  ];

  for (const selector of loginSelectors) {
    if (await page.locator(selector).count() > 0) {
      try {
        await page.click(selector);
        await page.waitForLoadState('networkidle');

        return {
          loginForm: {
            email: await findInput(page, ['email', 'e-mail']),
            password: await findInput(page, ['password']),
            submitButton: await findButton(page, ['sign in', 'login', 'submit']),
          }
        };
      } catch {
        // Continue to next selector
      }
    }
  }
  return null;
}

async function findInput(page: any, keywords: string[]): Promise<string> {
  for (const keyword of keywords) {
    const selectors = [
      `input[name*="${keyword}"]`,
      `input[type="${keyword}"]`,
      `input[placeholder*="${keyword}"]`,
      `input[id*="${keyword}"]`,
    ];
    
    for (const selector of selectors) {
      if (await page.locator(selector).count() > 0) {
        return selector;
      }
    }
  }
  return 'input'; // fallback
}

async function findButton(page: any, keywords: string[]): Promise<string> {
  for (const keyword of keywords) {
    const selector = `button:has-text("${keyword}"), button[type="submit"]`;
    if (await page.locator(selector).count() > 0) {
      return selector;
    }
  }
  return 'button[type="submit"]'; // fallback
}

function generateConfig(
  url: string,
  existing: Partial<TestConfig>,
  nav: any,
  auth: any
): string {
  const config = {
    baseURL: url,
    selectors: {
      navigation: nav || existing.selectors?.navigation,
      auth: auth || existing.selectors?.auth,
    },
    routes: existing.routes || {
      home: '/',
      login: '/login',
      register: '/register',
    },
  };

  return `import { defineTestConfig } from '@rw/testing-core';

// Auto-generated config - Review and update as needed
export default defineTestConfig(${JSON.stringify(config, null, 2)});
`;
}
