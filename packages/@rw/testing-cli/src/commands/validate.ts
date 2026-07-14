import { Command } from 'commander';
import { chromium } from 'playwright';
import fs from 'fs-extra';
import path from 'path';
import chalk from 'chalk';
import { validateConfigSafe } from '@rw/testing-core';

export const validateCommand = new Command('validate')
  .description('Validate configuration and selectors')
  .option('-c, --config <file>', 'Config file path', 'tests/e2e.config.ts')
  .option('-u, --url <url>', 'Website URL to validate against')
  .action(async (options) => {
    console.log(chalk.blue('\n🔍 Validating configuration...\n'));

    // Load config
    const configPath = path.resolve(options.config);
    
    if (!await fs.pathExists(configPath)) {
      console.error(chalk.red(`❌ Config file not found: ${options.config}`));
      process.exit(1);
    }

    try {
      const configModule = await import(configPath);
      const config = configModule.default || configModule;

      // Validate schema
      const validation = validateConfigSafe(config);
      
      if (!validation.valid) {
        console.error(chalk.red('❌ Configuration errors:'));
        validation.errors.forEach(error => {
          console.error(chalk.red(`  • ${error}`));
        });
        process.exit(1);
      }

      console.log(chalk.green('✓ Configuration schema is valid'));

      // Validate selectors against website if URL provided
      if (options.url) {
        await validateSelectors(config, options.url);
      }

      console.log(chalk.green('\n✅ All validations passed!\n'));

    } catch (error) {
      console.error(chalk.red('❌ Error validating config:'), error);
      process.exit(1);
    }
  });

async function validateSelectors(config: any, url: string): Promise<void> {
  console.log(chalk.blue('\n🔍 Validating selectors against website...'));

  const browser = await chromium.launch();
  const page = await browser.newPage();

  try {
    await page.goto(url);
    await page.waitForLoadState('networkidle');

    const selectors = config.selectors || {};
    const results: { selector: string; valid: boolean }[] = [];

    // Check navigation selectors
    if (selectors.navigation) {
      for (const [key, selector] of Object.entries(selectors.navigation)) {
        if (typeof selector === 'string') {
          const valid = await checkSelector(page, selector);
          results.push({ selector: `navigation.${key}`, valid });
        }
      }
    }

    // Check auth selectors
    if (selectors.auth) {
      if (selectors.auth.loginForm) {
        for (const [key, selector] of Object.entries(selectors.auth.loginForm)) {
          if (typeof selector === 'string') {
            const valid = await checkSelector(page, selector);
            results.push({ selector: `auth.loginForm.${key}`, valid });
          }
        }
      }
    }

    // Print results
    results.forEach(({ selector, valid }) => {
      if (valid) {
        console.log(chalk.green(`  ✓ ${selector}`));
      } else {
        console.log(chalk.yellow(`  ⚠ ${selector} (not found)`));
      }
    });

  } finally {
    await browser.close();
  }
}

async function checkSelector(page: any, selector: string): Promise<boolean> {
  try {
    const count = await page.locator(selector).count();
    return count > 0;
  } catch {
    return false;
  }
}
