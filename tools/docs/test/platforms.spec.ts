import { getSupportedPlatformsList } from '../platforms.ts';

describe('tools/docs/test/platforms', () => {
  it('sorts platforms by title and marks experimental platforms', () => {
    expect(
      getSupportedPlatformsList([
        { id: 'gitlab', title: 'GitLab', experimental: false },
        { id: 'gerrit', title: 'Gerrit', experimental: true },
        { id: 'azure', title: 'Azure DevOps', experimental: false },
      ]),
    ).toBe(
      '- [Azure DevOps](./modules/platform/azure/index.md)\n' +
        '- [Gerrit (experimental)](./modules/platform/gerrit/index.md)\n' +
        '- [GitLab](./modules/platform/gitlab/index.md)\n',
    );
  });

  it('does not list the local platform', () => {
    expect(
      getSupportedPlatformsList([
        { id: 'local', title: 'Local', experimental: true },
        { id: 'github', title: 'GitHub', experimental: false },
      ]),
    ).toBe('- [GitHub](./modules/platform/github/index.md)\n');
  });
});
