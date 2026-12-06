import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const scriptDirectory = path.dirname(fileURLToPath(import.meta.url));
const repositoryRoot = path.resolve(scriptDirectory, '..');
const errors = [];

function addError(file, message) {
  errors.push({ file, message });
}

function readJson(relativePath) {
  const file = path.join(repositoryRoot, relativePath);

  if (!fs.existsSync(file)) {
    addError(relativePath, 'Required file does not exist.');
    return null;
  }

  try {
    return JSON.parse(fs.readFileSync(file, 'utf8'));
  } catch (error) {
    addError(relativePath, `Invalid JSON: ${error.message}`);
    return null;
  }
}

function requireValue(condition, file, message) {
  if (!condition) addError(file, message);
}

function validateAsset(relativePath, file) {
  requireValue(
    typeof relativePath === 'string' && relativePath.startsWith('./assets/'),
    file,
    'Plugin artwork must use a relative path under assets/.',
  );

  if (typeof relativePath !== 'string') return;

  const assetPath = path.resolve(repositoryRoot, relativePath);
  const assetsDirectory = path.join(repositoryRoot, 'assets') + path.sep;
  requireValue(assetPath.startsWith(assetsDirectory), file, 'Asset path escapes assets/.');
  requireValue(fs.existsSync(assetPath), file, `Asset does not exist: ${relativePath}.`);

  if (fs.existsSync(assetPath) && path.extname(assetPath) === '.svg') {
    const content = fs.readFileSync(assetPath, 'utf8');
    const width = Number(content.match(/<svg[^>]*\bwidth="(\d+)"/)?.[1]);
    const height = Number(content.match(/<svg[^>]*\bheight="(\d+)"/)?.[1]);
    requireValue(width >= 48 && height >= 48, file, 'SVG assets must be at least 48 by 48 pixels.');
  }
}

const plugin = readJson('plugin.json');
const mcp = readJson('mcp.json');
const marketplace = readJson('.agents/plugins/marketplace.json');
const claudePlugin = readJson('.claude-plugin/plugin.json');
const claudeMarketplace = readJson('.claude-plugin/marketplace.json');
const claudeMcp = readJson('.mcp.json');
const chatGptWebPlugin = readJson('packages/chatgpt-web/plugin.json');

if (plugin) {
  requireValue(plugin.name === 'liara', 'plugin.json', 'Plugin name must be liara.');
  requireValue(plugin.version === '0.1.0', 'plugin.json', 'Plugin version must be 0.1.0.');
  requireValue(
    plugin.$schema === 'https://agent-plugins.org/schemas/1.0.0/plugin.schema.json',
    'plugin.json',
    'Use the Agent Plugins 1.0 manifest schema.',
  );

  for (const field of ['skills', 'mcpServers', 'apps', 'interface']) {
    requireValue(!(field in plugin), 'plugin.json', `Portable manifest must not contain ${field}.`);
  }

  const interfaceConfig = plugin.extensions?.['com.openai']?.interface;
  requireValue(Boolean(interfaceConfig), 'plugin.json', 'OpenAI interface metadata is required.');

  if (interfaceConfig) {
    requireValue(
      interfaceConfig.shortDescription.length <= 30,
      'plugin.json',
      'shortDescription must be at most 30 characters.',
    );
    validateAsset(interfaceConfig.logo, 'plugin.json');
    validateAsset(interfaceConfig.composerIcon, 'plugin.json');
  }
}

if (mcp) {
  const server = mcp.mcpServers?.liara;
  requireValue(server?.type === 'streamable-http', 'mcp.json', 'Liara must use Streamable HTTP.');
  requireValue(server?.url === 'https://mcp.liara.ir/mcp', 'mcp.json', 'Unexpected Liara MCP URL.');
  requireValue(!server?.headers, 'mcp.json', 'Do not store authentication headers in the plugin.');
  requireValue(
    server?.extensions?.['com.openai']?.auth?.type === 'api_key',
    'mcp.json',
    'OpenAI MCP authentication must use api_key.',
  );
  requireValue(
    server?.extensions?.['com.openai']?.auth?.headerScheme === 'bearer',
    'mcp.json',
    'OpenAI MCP authentication must use the bearer header scheme.',
  );
}

if (marketplace) {
  const entry = marketplace.plugins?.find((item) => item.name === 'liara');
  requireValue(marketplace.name === 'liara', '.agents/plugins/marketplace.json', 'Marketplace name must be liara.');
  requireValue(marketplace.interface?.displayName === 'Liara', '.agents/plugins/marketplace.json', 'Marketplace display name must be Liara.');
  requireValue(Boolean(entry), '.agents/plugins/marketplace.json', 'Liara plugin entry is missing.');
  requireValue(entry?.source?.ref === 'master', '.agents/plugins/marketplace.json', 'Marketplace must track master.');
  requireValue(entry?.policy?.installation === 'AVAILABLE', '.agents/plugins/marketplace.json', 'Plugin must be installable.');
  requireValue(entry?.policy?.authentication === 'ON_INSTALL', '.agents/plugins/marketplace.json', 'Authentication must be requested during installation.');
}

if (claudePlugin) {
  const token = claudePlugin.userConfig?.liara_api_token;
  requireValue(claudePlugin.name === 'liara', '.claude-plugin/plugin.json', 'Claude plugin name must be liara.');
  requireValue(claudePlugin.version === plugin?.version, '.claude-plugin/plugin.json', 'Plugin versions must match.');
  requireValue(token?.required === true, '.claude-plugin/plugin.json', 'Claude must require the Liara API token.');
  requireValue(token?.sensitive === true, '.claude-plugin/plugin.json', 'Claude must store the token as sensitive data.');
}

if (claudeMarketplace) {
  const entry = claudeMarketplace.plugins?.find((item) => item.name === 'liara');
  requireValue(claudeMarketplace.name === 'liara', '.claude-plugin/marketplace.json', 'Claude marketplace name must be liara.');
  requireValue(entry?.source === './', '.claude-plugin/marketplace.json', 'Claude marketplace must load the repository root.');
}

if (claudeMcp) {
  const server = claudeMcp.mcpServers?.liara;
  requireValue(server?.type === 'http', '.mcp.json', 'Claude remote MCP type must be http.');
  requireValue(server?.url === 'https://mcp.liara.ir/mcp', '.mcp.json', 'Unexpected Claude MCP URL.');
  requireValue(
    server?.headers?.Authorization === 'Bearer ${user_config.liara_api_token}',
    '.mcp.json',
    'Claude Authorization header must use the sensitive user configuration value.',
  );
}

if (chatGptWebPlugin) {
  const interfaceConfig = chatGptWebPlugin.extensions?.['com.openai']?.interface;

  requireValue(
    chatGptWebPlugin.name === 'liara-skills',
    'packages/chatgpt-web/plugin.json',
    'ChatGPT web plugin name must be liara-skills.',
  );
  requireValue(
    chatGptWebPlugin.$schema === 'https://agent-plugins.org/schemas/1.0.0/plugin.schema.json',
    'packages/chatgpt-web/plugin.json',
    'ChatGPT web plugin must use the Agent Plugins 1.0 schema.',
  );
  requireValue(
    Boolean(interfaceConfig),
    'packages/chatgpt-web/plugin.json',
    'ChatGPT web interface metadata is required.',
  );
  requireValue(
    interfaceConfig?.shortDescription?.length <= 30,
    'packages/chatgpt-web/plugin.json',
    'ChatGPT web shortDescription must be at most 30 characters.',
  );
  requireValue(
    !chatGptWebPlugin.extensions?.['com.openai']?.requires_local_executor,
    'packages/chatgpt-web/plugin.json',
    'ChatGPT web package must not require a local executor.',
  );
}

const result = { valid: errors.length === 0, checkedFiles: 7, errors };
const output = `${JSON.stringify(result, null, 2)}\n`;

if (errors.length > 0) {
  process.stderr.write(output);
  process.exitCode = 1;
} else {
  process.stdout.write(output);
}
