# RealWorld Testing Framework

A reusable testing framework for web applications using Vitest and Playwright. Easily integrate with any website using a configuration-driven approach.

## 🚀 Quick Start

### 1. Install the CLI

```bash
npm install -D @rw/testing-cli
```

### 2. Initialize in your project

```bash
npx rw-test init --template react
```

This creates:
- `tests/e2e.config.ts` - Your website's test configuration
- `playwright.config.ts` - Playwright settings
- `tests/e2e/example.spec.ts` - Sample tests

### 3. Configure your selectors

Edit `tests/e2e.config.ts`:

```typescript
import { defineTestConfig } from '@rw/testing-core';

export default defineTestConfig({
  baseURL: 'http://localhost:3000',
  
  selectors: {
    navigation: {
      container: 'nav',
      loginLink: 'a[href="/login"]',
    },
    auth: {
      loginForm: {
        email: 'input[name="email"]',
        password: 'input[name="password"]',
        submitButton: 'button[type="submit"]',
      },
    },
  },
  
  routes: {
    home: '/',
    login: '/login',
    register: '/register',
  },
});
```

### 4. Run tests

```bash
npm run test:e2e
```

## 🛠️ CLI Commands

### Auto-discover selectors

```bash
npx rw-test discover --url http://localhost:3000
```

This will:
- Analyze your website
- Detect navigation elements
- Find auth forms
- Generate/update your config file

### Validate configuration

```bash
npx rw-test validate --config tests/e2e.config.ts --url http://localhost:3000
```

## 📝 Writing Tests

### Basic Example

```typescript
import { createTestSuite } from '@rw/testing-core';
import { AuthPlugin } from '@rw/testing-plugins';
import config from './e2e.config';

const { test, expect } = createTestSuite(config);
const auth = new AuthPlugin(config);

test('user can register', async ({ page }) => {
  const user = auth.generateUniqueUser();
  await auth.register(page, user);
  await expect(page).toHaveURL(config.routes.home);
});
```

### Using Pre-built Tests

```typescript
import { createTestSuite } from '@rw/testing-core';
import { createAuthTests, createNavigationTests } from '@rw/testing-plugins';
import config from './e2e.config';

const { test, expect } = createTestSuite(config);

// Use pre-built test suites
createAuthTests(test, expect, config);
createNavigationTests(test, expect, config);
```

### Custom Tests

```typescript
test.describe('My Custom Tests', () => {
  test('homepage loads', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator(config.selectors.navigation.container)).toBeVisible();
  });
});
```

## 📦 Packages

- `@rw/testing-core` - Core framework and utilities
  - Configuration types and validation
  - Base page objects
  - Test suite creator
  
- `@rw/testing-plugins` - Pre-built plugins
  - Auth plugin (register, login, logout)
  - Navigation plugin
  - Pre-built test suites
  
- `@rw/testing-cli` - CLI tool
  - Initialize projects
  - Auto-discover selectors
  - Validate configuration

## 🏗️ Architecture

```
Your Website
    ↓
e2e.config.ts (Your selectors & routes)
    ↓
@rw/testing-plugins (Auth, Navigation)
    ↓
@rw/testing-core (Base classes, validation)
    ↓
Playwright + Vitest
```

## 📁 Project Structure

```
realworld-testing-framework/
├── packages/
│   ├── @rw/testing-core/          # Core framework
│   ├── @rw/testing-plugins/       # Testing plugins
│   └── @rw/testing-cli/           # CLI tool
├── examples/
│   ├── realworld-angular/         # Angular example
│   └── demo-ecommerce/            # E-commerce example
└── README.md
```

## 🔧 Development

### Setup

```bash
# Clone the repository
git clone https://github.com/your-org/realworld-testing-framework.git
cd realworld-testing-framework

# Install dependencies
pnpm install

# Build all packages
pnpm build

# Run tests
pnpm test
```

### Link for local testing

```bash
cd packages/@rw/testing-cli
pnpm link --global

# Now test in another project
cd /path/to/your/project
npx rw-test init
```

## 📄 License

MIT
