import { defineTestConfig } from '@rw/testing-core';

export default defineTestConfig({
  baseURL: 'http://localhost:4200',

  selectors: {
    navigation: {
      container: 'nav.navbar',
      logo: 'a.navbar-brand',
      loginLink: 'a[href="/login"]',
      registerLink: 'a[href="/register"]',
      homeLink: 'a[href="/"]',
    },
    auth: {
      loginForm: {
        email: 'input[name="email"]',
        password: 'input[name="password"]',
        submitButton: 'button[type="submit"]',
        errorMessage: '.error-messages',
      },
      registerForm: {
        username: 'input[name="username"]',
        email: 'input[name="email"]',
        password: 'input[name="password"]',
        submitButton: 'button[type="submit"]',
        errorMessage: '.error-messages',
      },
      settings: {
        logoutButton: 'button:has-text("logout")',
      },
    },
  },

  routes: {
    home: '/',
    login: '/login',
    register: '/register',
    editor: '/editor',
    settings: '/settings',
    profile: '/profile/:username',
    article: '/article/:slug',
  },

  fixtures: {
    user: () => ({
      username: `testuser${Date.now()}`,
      email: `test${Date.now()}@example.com`,
      password: 'password123',
    }),
  },

  settings: {
    timeouts: {
      navigation: 10000,
      action: 5000,
    },
    retries: 1,
  },
});
