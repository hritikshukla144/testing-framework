#!/usr/bin/env node

import { Command } from 'commander';
import { initCommand } from './commands/init.js';
import { discoverCommand } from './commands/discover.js';
import { validateCommand } from './commands/validate.js';

const program = new Command();

program
  .name('rw-test')
  .description('RealWorld Testing Framework CLI')
  .version('1.0.0');

program.addCommand(initCommand);
program.addCommand(discoverCommand);
program.addCommand(validateCommand);

program.parse();
