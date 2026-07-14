/**
 * Core configuration types for the RealWorld Testing Framework
 */

export interface TestConfig {
  /** Base URL of the application under test */
  baseURL: string;

  /** CSS selectors for different page elements */
  selectors: {
    navigation?: NavigationSelectors;
    auth?: AuthSelectors;
    forms?: FormSelectors;
    [key: string]: any;
  };

  /** Route paths for the application */
  routes: {
    home: string;
    login?: string;
    register?: string;
    profile?: string;
    [key: string]: string;
  };

  /** Test data generators/fixtures */
  fixtures?: {
    user?: () => TestUser;
    [key: string]: () => any;
  };

  /** Framework settings */
  settings?: {
    timeouts?: {
      navigation?: number;
      action?: number;
      expect?: number;
    };
    retries?: number;
    parallel?: boolean;
  };

  /** Debug interface configuration */
  debug?: {
    globalName?: string;
    methods?: string[];
  };
}

export interface NavigationSelectors {
  /** Main navigation container */
  container: string;
  /** Brand/logo element */
  logo?: string;
  /** Navigation menu items */
  menuItems?: string;
  /** Login link/button */
  loginLink?: string;
  /** Register link/button */
  registerLink?: string;
  /** Logout link/button */
  logoutLink?: string;
  /** Profile link */
  profileLink?: string;
  /** Home link */
  homeLink?: string;
}

export interface AuthSelectors {
  /** Login form selectors */
  loginForm?: {
    selector?: string;
    email: string;
    password: string;
    submitButton: string;
    errorMessage?: string;
  };
  /** Register form selectors */
  registerForm?: {
    selector?: string;
    username?: string;
    email: string;
    password: string;
    submitButton: string;
    errorMessage?: string;
  };
  /** Settings page selectors */
  settings?: {
    logoutButton?: string;
  };
}

export interface FormSelectors {
  /** Generic form selectors */
  input?: string;
  textarea?: string;
  select?: string;
  checkbox?: string;
  radio?: string;
  submitButton?: string;
  errorMessage?: string;
}

export interface TestUser {
  username?: string;
  email: string;
  password: string;
  bio?: string;
  image?: string;
}

export type SelectorMap = Record<string, string>;
