import { defineTestConfig } from '@rw/testing-core';

// Different website, same structure - shows framework flexibility
export default defineTestConfig({
  baseURL: 'http://localhost:3000',

  selectors: {
    navigation: {
      container: 'header#main-header',
      logo: '.brand-logo',
      loginLink: 'a[href="/account/login"]',
      registerLink: 'a[href="/account/register"]',
      cart: '[data-testid="cart-button"]',
      search: 'input[name="search"]',
    },
    auth: {
      loginForm: {
        email: '#login-email',
        password: '#login-password',
        submitButton: 'button[type="submit"]',
        errorMessage: '.alert-error',
      },
      registerForm: {
        username: '#register-username',
        email: '#register-email',
        password: '#register-password',
        submitButton: 'button[type="submit"]',
        errorMessage: '.alert-error',
      },
    },
  },

  routes: {
    home: '/',
    login: '/account/login',
    register: '/account/register',
    products: '/products',
    cart: '/cart',
    checkout: '/checkout',
  },

  fixtures: {
    user: () => ({
      username: `customer${Date.now()}`,
      email: `customer${Date.now()}@example.com`,
      password: 'SecurePass123!',
    }),
  },
});
