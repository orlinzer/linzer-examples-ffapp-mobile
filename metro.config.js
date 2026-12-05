import path from 'node:path';
import { getDefaultConfig } from 'expo/metro-config';

const projectRoot = __dirname;
const workspaceSharedRoot = path.resolve(projectRoot, '../linzer-examples-ffapp-shared');

const config = getDefaultConfig(projectRoot);
config.watchFolders = [workspaceSharedRoot];
config.resolver.nodeModulesPaths = [
  path.resolve(projectRoot, 'node_modules'),
  path.resolve(workspaceSharedRoot, 'node_modules'),
];

export default config;
