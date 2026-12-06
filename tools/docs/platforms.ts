import { codeBlock } from 'common-tags';
import platforms from '../../lib/modules/platform/api.ts';
import { readFile, updateFile } from '../utils/index.ts';
import type { OpenItems } from './github-query-items.ts';
import { generateFeatureAndBugMarkdown } from './github-query-items.ts';
import { getModuleLink, replaceContent } from './utils.ts';

interface SupportedPlatform {
  id: string;
  title: string;
  experimental: boolean;
}

// Platforms that are not a Git hosting platform, so we do not list them on the docs homepage
const homepageExcludedPlatforms = new Set(['local']);

/**
 * Creates the Markdown list of supported platforms for the docs homepage.
 */
export function getSupportedPlatformsList(
  supportedPlatforms: SupportedPlatform[],
): string {
  return supportedPlatforms
    .filter(({ id }) => !homepageExcludedPlatforms.has(id))
    .toSorted((a, b) => a.title.localeCompare(b.title))
    .map(({ id, title, experimental }) => {
      const suffix = experimental ? ' (experimental)' : '';
      return `- [${title}${suffix}](./modules/platform/${id}/index.md)\n`;
    })
    .join('');
}

export async function generatePlatforms(
  dist: string,
  platformIssuesMap: OpenItems,
): Promise<void> {
  const supportedPlatforms: SupportedPlatform[] = [];

  for (const [id, platform] of platforms) {
    let md = codeBlock`
      ---
      edit_url: https://github.com/renovatebot/renovate/edit/main/lib/modules/platform/${id}/readme.md
      ---
      `;
    md += '\n\n';

    const contents = await readFile(`lib/modules/platform/${id}/readme.md`);
    const lines = contents.split('\n');

    supportedPlatforms.push({
      id,
      title: lines[0].replace(/^#\s+/, ''),
      experimental: !!platform.experimental,
    });

    if (platform.experimental) {
      // make sure that we don't mangle the <h1> of the page, as it is used to infer the page title by Mkdocs
      md += lines[0]; // title of the platform
      md += '\n\n';

      md += codeBlock`
        !!! warning "This feature is flagged as experimental"
          Experimental features might be changed or even removed at any time.
      `;
      md += '\n\n';

      md += lines.slice(1).join('\n');
    } else {
      md += contents;
    }

    md += generateFeatureAndBugMarkdown(platformIssuesMap, id);

    await updateFile(`${dist}/modules/platform/${id}/index.md`, md);
  }

  let platformContent = 'Supported values for `platform` are: \n\n';
  for (const [id, platform] of platforms) {
    if (platform.experimental) {
      continue;
    }

    platformContent += `* ${getModuleLink(id, `\`${id}\``)}\n`;
  }

  platformContent +=
    '\nAdditionally, the following `platform` values are experimental:\n\n';

  for (const [id, platform] of platforms) {
    if (!platform.experimental) {
      continue;
    }

    platformContent += `* ${getModuleLink(id, `\`${id}\``)}\n`;
  }

  let indexContent = await readFile(`docs/usage/modules/platform/index.md`);
  indexContent = replaceContent(indexContent, platformContent);
  await updateFile(`${dist}/modules/platform/index.md`, indexContent);

  let homepageContent = await readFile(`docs/usage/index.md`);
  homepageContent = replaceContent(
    homepageContent,
    getSupportedPlatformsList(supportedPlatforms),
  );
  await updateFile(`${dist}/index.md`, homepageContent);
}
