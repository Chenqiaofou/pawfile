// What a web page may know about somebody without asking them to sign in: their public events of the last weeks.
// It is enough to show the pet they would get. The Action knows more: stars, private work, the whole year.
import { dayAt } from './days.js';

const COUNTS = { PushEvent: () => true, PullRequestEvent: p => p.action === 'opened', IssuesEvent: p => p.action === 'opened', PullRequestReviewEvent: () => true, CreateEvent: p => p.ref_type === 'repository', ForkEvent: () => true };

export function daysFromEvents(events, offset = 0) {
  const days = {};
  for (const e of Array.isArray(events) ? events : []) if (COUNTS[e?.type]?.(e.payload || {})) { const d = dayAt(e.created_at, offset); days[d] = (days[d] || 0) + 1; }
  return days;
}

// the file that somebody puts into their profile repository
export const workflow = (pet, minute = 37) => `name: pet
on:
  push:
  schedule:
    - cron: '${minute} */3 * * *'
  workflow_dispatch:
permissions:
  contents: write
jobs:
  pet:
    runs-on: ubuntu-latest
    steps:
      - uses: Chenqiaofou/pawfile@v1
        with:
          pet: ${pet} # ${['cat', 'dog', 'penguin', 'sheep'].filter(p => p !== pet).map((p, i) => i ? p : 'or ' + p).join(', ')}
`;
// everybody gets a minute of their own, so that not all pets wake up at once
export const minuteFor = login => 5 + [...login.toLowerCase()].reduce((n, c) => (n * 31 + c.charCodeAt(0)) % 50, 7);
export const newFile = (login, branch, pet) => `https://github.com/${login}/${login}/new/${encodeURIComponent(branch)}?filename=${encodeURIComponent('.github/workflows/pet.yml')}&value=${encodeURIComponent(workflow(pet, minuteFor(login)))}`;
export const newHome = login => `https://github.com/new?name=${encodeURIComponent(login)}&visibility=public`;
