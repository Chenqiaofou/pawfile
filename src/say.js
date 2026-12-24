// Everything the result page of the Action says. First in English, then in Chinese.
import { readmeLine, raw } from './home.js';

const days = n => `${n} ${n === 1 ? 'day' : 'days'}`, things = n => `${n} ${n === 1 ? 'contribution' : 'contributions'}`;
const WHY = {
  arrive: () => ['Your pet is moving in. From tomorrow on it lives with what you do.', '它正在搬进来。明天起，它就跟着你的动态过日子。'],
  dinner: m => [`Dinner time: ${things(m.count)} today.`, `开饭了：你今天有 ${m.count} 次贡献。`],
  trick: m => [`Full of energy: ${days(m.streak)} in a row.`, `精神很好：你已经连续 ${m.streak} 天有贡献。`],
  star: m => [`Chasing ${m.stars === 1 ? 'a new star' : `${m.stars} new stars`}.`, `在追新收到的 ${m.stars} 颗星。`],
  treat: () => ['One of your pull requests was merged, so there is a treat.', '你有 PR 被合并了，它得到一份好吃的。'],
  birthday: m => [`Your account is ${m.years} ${m.years === 1 ? 'year' : 'years'} old today.`, `今天是你注册 GitHub ${m.years} 周年。`],
  hello: () => ['You are back! It is very happy to see you.', '你回来了！它特别高兴。'],
  idle: () => ['An ordinary day.', '普通的一天。'],
  doze: m => [`Quiet for ${days(m.quiet)}: it is nodding off.`, `安静了 ${m.quiet} 天，它在打瞌睡。`],
  sleep: m => [`Quiet for ${m.quiet < 366 ? days(m.quiet) : 'a long while'}: it is asleep under its blanket. It will be glad when you come back.`, `安静了${m.quiet < 366 ? ` ${m.quiet} 天` : '很久'}，它盖着毯子睡着了。你回来它会很高兴。`],
};
export const why = m => WHY[m.scene](m);

const both = (title, en, zh) => `### ${title}\n\n${en}\n\n${zh}\n`;
const TROUBLE = {
  permission: () => both('The pet cannot save its picture',
    'Open `.github/workflows/pet.yml` in this repository and make sure these two lines are in it, right above `jobs:`\n\n```yaml\npermissions:\n  contents: write\n```\n\nThey are there already? Then an organization or repository setting forbids it: Settings → Actions → General → Workflow permissions → Read and write.',
    '没有权限保存图片。打开这个仓库里的 `.github/workflows/pet.yml`，确认 `jobs:` 上面有这两行。如果已经有了，就去 Settings → Actions → General → Workflow permissions，选 Read and write。'),
  organization: m => both(`${m.user} is an organization`, 'Pets live with people. Put the file into the repository that has the same name as your own account, for example `octocat/octocat`.', `${m.user} 是组织账号。宠物只能住在个人主页：把文件放进和你自己用户名同名的仓库，比如 \`octocat/octocat\`。`),
  nobody: m => both(`There is nobody called ${m.user}`, 'Check the line `user:` in `.github/workflows/pet.yml`, or delete it: then the pet belongs to the owner of this repository.', `没有叫 ${m.user} 的用户。检查 \`.github/workflows/pet.yml\` 里的 \`user:\` 这一行，或者删掉它，默认就是仓库主人。`),
  taken: () => both('There is already a branch called pet', 'The pet keeps its pictures in a branch called `pet`, and it does not want to overwrite yours. Rename that branch (also if it is called `pet/something`), then run this again.', '仓库里已经有一个叫 `pet` 的分支。宠物也要用这个名字放图片，它不想盖掉你的东西。把那个分支改个名（`pet/某某` 也算），再运行一次。'),
  later: () => both('GitHub did not answer', 'The last picture stays where it is. Nothing to do: the next run tries again by itself.', 'GitHub 这会儿没有回应。上一张图还在，不用管，下次会自己再试。'),
  other: m => both('Something unexpected happened', `The last picture stays where it is. If this keeps happening, please [tell us](https://github.com/Chenqiaofou/pawfile/issues) and copy this line:\n\n\`${m.message}\``, '出了没料到的错。上一张图还在。如果一直这样，请把上面那行字发给我们。'),
};
export const trouble = (kind, more = {}) => (TROUBLE[kind] || TROUBLE.other)(more);

// why the README was left alone
const NOT = {
  format: ['Your README is not a Markdown file, so the pet did not touch it.', '你的 README 不是 Markdown 文件，所以没有自动改它。'],
  link: ['Your README is a link to another file, so the pet did not touch it.', '你的 README 是一个指向别的文件的链接，所以没有自动改它。'],
  big: ['Your README is very large and GitHub does not hand it over in one piece, so the pet did not touch it.', '你的 README 太大，GitHub 没有把全文给出来，所以没有自动改它。'],
  letters: ['Your README is not saved as UTF-8, and rewriting it could spoil the text, so the pet did not touch it.', '你的 README 不是用 UTF-8 保存的，自动改可能会变成乱码，所以没有动它。'],
  refused: ['GitHub did not let the pet change your README. The branch may be protected.', 'GitHub 不让自动改你的 README，可能是分支有保护。'],
};

export function report(m, { repo, pet, asked, readme, not, hidden, profile, pets }) {
  const [en, zh] = why(m), out = [`<img src="${raw(repo, 'pet-light.svg')}" width="560" alt="${pet}">`, `**${en}**\n\n${zh}`];
  if (asked !== pet) out.push(`> There is no pet called "${asked}", so a ${pet} moved in. You can choose: ${pets.join(', ')}. Change the line \`pet:\` in \`.github/workflows/pet.yml\`.\n>\n> 没有叫「${asked}」的宠物，先住进来一只 ${pet}。可以选：${pets.join('、')}。`);
  if (hidden) out.push('> This repository is private, so nobody can see the pet. Make it public under Settings → General → Change visibility.\n>\n> 这个仓库是私有的，别人看不到宠物。去 Settings → General → Change visibility 改成公开。');
  if (readme === 'added' || readme === 'made') out.push('It now sits on top of your README. Move the line wherever you like; delete it and it will not come back.\n\n已经放到你 README 的最上面。那一行可以随便挪；删掉以后不会再自动加回来。');
  if (readme === 'by hand') out.push(`${NOT[not] ? NOT[not].join('\n\n') + '\n\n' : ''}Last step: paste this line into your README.\n\n最后一步：把这一行贴进你的 README。\n\n\`\`\`html\n${readmeLine(repo)}\n\`\`\``);
  if (profile) out.push(`[See it on your profile →](https://github.com/${repo.split('/')[0]})`);
  return out.join('\n\n') + '\n';
}
