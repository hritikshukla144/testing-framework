import { Command } from 'commander';
import fs from 'fs-extra';
import path from 'path';
import chalk from 'chalk';

export const initCommand = new Command('init')
  .description('Initialize RealWorld Testing Framework in a project')
  .option('-t, --template <type>', 'Framework template', 'react')
  .option('-d, --dir <directory>', 'Tests directory', 'tests')
  .option('--skip-install', 'Skip npm install', false)
  .action(async (options) => {
    console.log(chalk.blue.bold('\n🚀 Initializing RealWorld Testing Framework...\n'));

    const targetDir = path.resolve(options.dir);
    const template = options.template;

    try {
      // Create directory structure
      await fs.ensureDir(targetDir);
      await fs.ensureDir(path.join(targetDir, 'e2e'));
      await fs.ensureDir(path.join(targetDir, 'unit'));

      // Generate config file
      const configContent = generateConfigTemplate(template);
      await fs.writeFile(
        path.join(targetDir, 'e2e.config.ts'),
        configContent
      );

      // Generate Playwright config
      const playwrightConfig = generatePlaywrightConfig();
      await fs.writeFile(
        path.join(process.cwd(), 'playwright.config.ts'),
        playwrightConfig
      );

      // Generate sample test
      const sampleTest = generateSampleTest();
      await fs.writeFile(
        path.join(targetDir, 'e2e', 'example.spec.ts'),
        sampleTest
      );

      // Update package.json scripts
      await updatePackageJson();

      console.log(chalk.green('✅ Testing framework initialized!\n'));
      console.log(chalk.yellow('Next steps:'));
      console.log(`  1. Edit ${chalk.cyan(options.dir + '/e2e.config.ts')} with your selectors`);
      console.log(`  2. Run: ${chalk.cyan('npx rw-test discover --url http://localhost:3000')}`);
      console.log(`  3. Run: ${chalk.cyan('npm run test:e2e')}\n`);

    } catch (error) {
      console.error(chalk.red('❌ Error initializing framework:'), error);
      process.exit(1);
    }
  });

function generateConfigTemplate(template: string): string {
  return `import { defineTestConfig } from '@rw/testing-core';

export default defineTestConfig({
  // Base URL of your application
  baseURL: 'http://localhost:3000',

  // CSS selectors for your application
  selectors: {
    navigation: {
      container: 'nav',              // Update with your nav selector
      logo: '.logo',
      loginLink: 'a[href="/login"]',
      registerLink: 'a[href="/register"]',
    },
    auth: {
      loginForm: {
        email: 'input[name="email"]',
        password: 'input[name="password"]',
        submitButton: 'button[type="submit"]',
        errorMessage: '.error-message',
      },
      registerForm: {
        username: 'input[name="username"]',
        email: 'input[name="email"]',
        password: 'input[name="password"]',
        submitButton: 'button[type="submit"]',
      },
    },
  },

  // Application routes
  routes: {
    home: '/',
    login: '/login',
    register: '/register',
  },

  // Test data generators
  fixtures: {
    user: () => ({
      username: \`testuser\${Date.now()}\`,
      email: \`test\${Date.now()}@example.com\`,
      password: 'TestPassword123!',
    }),
  },
});
`;
}

function generatePlaywrightConfig(): string {
  return `import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './tests/e2e',
  fullyParallel: false,
  workers: 1,
  retries: 1,
  reporter: 'html',
  timeout: 15000,

  use: {
    baseURL: 'http://localhost:3000',
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
  },

  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
  ],

  webServer: {
    command: 'npm run start',
    url: 'http://localhost:3000',
    reuseExistingServer: !process.env.CI,
    timeout: 120000,
  },
});
`;
}

function generateSampleTest(): string {
  return `import { createTestSuite } from '@rw/testing-core';
import { AuthPlugin } from '@rw/testing-plugins';
import config from '../e2e.config';

const { test, expect } = createTestSuite(config);

const auth = new AuthPlugin(config);

test.describe('Example Tests', () => {
  test('homepage has correct title', async ({ page }) => {
    await page.goto('/');
    await expect(page).toHaveTitle(/Your App Name/);
  });

  test('user can register', async ({ page }) => {
    const user = auth.generateUniqueUser();
    await auth.register(page, user);
    await expect(page).toHaveURL(config.routes.home);
  });
});
`;
}

async function updatePackageJson(): Promise<void> {
  const packageJsonPath = path.join(process.cwd(), 'package.json');
  
  if (!await fs.pathExists(packageJsonPath)) {
    console.log(chalk.yellow('⚠️  No package.json found. Skipping script updates.'));
    return;
  }

  const packageJson = await fs.readJson(packageJsonPath);
  
  packageJson.scripts = {
    ...packageJson.scripts,
    'test:e2e': 'playwright test',
    'test:e2e:ui': 'playwright test --ui',
    'test:e2e:debug': 'playwright test --debug',
  };

  packageJson.devDependencies = {
    ...packageJson.devDependencies,
    '@playwright/test': '^1.40.0',
    '@rw/testing-core': '^1.0.0',
    '@rw/testing-plugins': '^1.0.0',
  };

  await fs.writeJson(packageJsonPath, packageJson, { spaces: 2 });
  console.log(chalk.green('✅ Updated package.json with test scripts'));
}
