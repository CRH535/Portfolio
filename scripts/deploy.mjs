import { spawnSync } from 'node:child_process';

const repository = 'CRH535/Portfolio';
const branch = 'main';
const ref = `refs/heads/${branch}`;
const workflow = 'pages.yml';
const actionsUrl = `https://github.com/${repository}/actions/workflows/${workflow}`;
const dryRun = process.argv.includes('--dry-run');

function git(args, options = {}) {
  const result = spawnSync('git', args, { encoding: 'utf8', ...options });
  if (result.error) throw result.error;
  if (result.status !== 0) {
    throw new Error(result.stderr.trim() || `O comando git ${args[0]} falhou.`);
  }
  return result.stdout;
}

function githubToken() {
  const token = process.env.GH_TOKEN || process.env.GITHUB_TOKEN;
  if (token) return token;

  const credentials = spawnSync('git', ['credential', 'fill'], {
    encoding: 'utf8',
    input: `protocol=https\nhost=github.com\npath=${repository}.git\n\n`,
    env: { ...process.env, GIT_TERMINAL_PROMPT: '0', GCM_INTERACTIVE: 'Never' },
  });
  const password = credentials.stdout?.match(/^password=(.+)$/m)?.[1]?.trim();
  if (!password || credentials.status !== 0) {
    throw new Error('Entre no GitHub pelo Git Credential Manager ou configure GH_TOKEN com permissão de escrita em Actions.');
  }
  return password;
}

async function deploy() {
  if (git(['branch', '--show-current']).trim() !== branch) {
    throw new Error('Execute npm run deploy na branch main.');
  }

  const pushUrls = git(['remote', 'get-url', '--push', '--all', 'origin']).trim().split(/\r?\n/);
  const expectedOrigin = /^(?:https:\/\/github\.com\/|git@github\.com:|ssh:\/\/git@github\.com\/)CRH535\/Portfolio(?:\.git)?\/?$/i;
  if (pushUrls.length !== 1 || !expectedOrigin.test(pushUrls[0])) {
    throw new Error(`O destino de origin precisa apontar para ${repository}.`);
  }

  if (git(['status', '--porcelain']).trim()) {
    console.log('A publicação usa os commits da main. Alterações sem commit ficam apenas no computador.');
  }

  const pushArgs = ['push', '--porcelain', 'origin', `${ref}:${ref}`];
  if (dryRun) pushArgs.splice(2, 0, '--dry-run');
  const pushResult = git(pushArgs);
  const alreadyOnGitHub = pushResult.split(/\r?\n/).some(line => line.startsWith('=\t'));

  if (dryRun) {
    console.log(alreadyOnGitHub ? 'Simulação: dispararia o workflow existente.' : 'Simulação: enviaria a main para disparar o workflow.');
    return;
  }

  if (alreadyOnGitHub) {
    const response = await fetch(`https://api.github.com/repos/${repository}/actions/workflows/${workflow}/dispatches`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${githubToken()}`,
        Accept: 'application/vnd.github+json',
        'Content-Type': 'application/json',
        'X-GitHub-Api-Version': '2022-11-28',
      },
      body: JSON.stringify({ ref: branch }),
      redirect: 'error',
      signal: AbortSignal.timeout(30_000),
    });
    if (!response.ok) {
      const error = await response.json().catch(() => ({}));
      throw new Error(`GitHub recusou o deploy (HTTP ${response.status}). ${error.message || ''}`.trim());
    }
  }

  console.log(`Deploy solicitado ao GitHub Pages. Acompanhe em ${actionsUrl}`);
}

deploy().catch(error => {
  console.error(error.message);
  process.exitCode = 1;
});
