# Setup Guide

This guide will walk you through setting up and using the RealWorld Testing Framework.

## Prerequisites

- Node.js 18+ installed
- pnpm 8+ installed (`npm install -g pnpm`)
- A web application to test

## Step 1: Install Dependencies

```bash
cd realworld-testing-framework
pnpm install
```

## Step 2: Build All Packages

```bash
pnpm build
```

This will compile TypeScript for:
- `@rw/testing-core`
- `@rw/testing-plugins`
- `@rw/testing-cli`

## Step 3: Link CLI Globally (for local testing)

```bash
cd packages/@rw/testing-cli
pnpm link --global
```

## Step 4: Test with Your Project

### Option A: Using the CLI

```bash
cd /path/to/your/web-project

# Initialize testing
npx rw-test init --template react

# Discover selectors automatically
npx rw-test discover --url http://localhost:3000

# Validate configuration
npx rw-test validate --url http://localhost:3000

# Run tests
npm run test:e2e
```

### Option B: Manual Integration

1. Install packages directly:
```bash
npm install -D @rw/testing-core @rw/testing-plugins @rw/testing-cli
```

2. Create `tests/e2e.config.ts`:
```typescript
import { defineTestConfig } from '@rw/testing-core';

export default defineTestConfig({
  baseURL: 'http://localhost:3000',
  selectors: {
    navigation: {
      container: 'nav',
      loginLink: 'a[href="/login"]',
    },
  },
  routes: {
    home: '/',
    login: '/login',
  },
});
```

3. Create test file:
```typescript
import { createTestSuite } from '@rw/testing-core';
import config from './e2e.config';

const { test, expect } = createTestSuite(config);

test('homepage loads', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('nav')).toBeVisible();
});
```

## Step 5: Test the Framework Itself

Run the example tests:

```bash
# Test RealWorld Angular example
cd examples/realworld-angular
pnpm install
pnpm test:e2e

# Test Demo E-commerce example
cd examples/demo-ecommerce
pnpm install
pnpm test:e2e
```

## Publishing to npm

1. Update version numbers:
```bash
pnpm changeset
```

2. Build packages:
```bash
pnpm build
```

3. Publish:
```bash
pnpm release
```

## Troubleshooting

### Build Errors

Make sure you have the correct TypeScript version:
```bash
pnpm add -D typescript@^5.3.0 -w
```

### Selector Discovery Fails

If auto-discovery doesn't find your elements:
1. Check that your app is running
2. Verify the URL is correct
3. Manually inspect elements and update `e2e.config.ts`

### Tests Fail

1. Validate your config:
```bash
npx rw-test validate --url http://localhost:3000
```

2. Check selectors match your actual HTML
3. Ensure routes are correct
4. Verify your app is running on the specified baseURL

## Next Steps

- Read the [API documentation](docs/API.md)
- Check [example projects](examples/)
- Learn about [custom plugins](docs/plugins.md)
