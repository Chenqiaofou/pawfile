<p align="center"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/family-dark.svg"><img src="docs/family-light.svg" width="880" alt="A cat, a puppy, a penguin and a sheep in a row. A star hops over their heads, then everybody gets a green square"></picture></p>

<h1 align="center">pawfile</h1>

<p align="center"><b>I fixed GitHub profiles that look the same every day: now a pet lives there.</b><br>It eats your commits, chases your stars and naps when you are away.<br><br><a href="https://chenqiaofou.github.io/pawfile/"><b>Meet yours →</b></a><br><br>English · <a href="README.zh-CN.md">中文</a></p>

## Adopt one

<p align="center"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/adopt-dark.svg"><img src="docs/adopt-light.svg" width="880" alt="Type your name, press Adopt, press Commit changes on GitHub, and the pet is on your profile"></picture></p>

**1.** Open the [adoption page](https://chenqiaofou.github.io/pawfile/), type your GitHub name and pick your pet.

**2.** Press **Adopt**. GitHub opens with one new file, all filled in. Press **Commit changes**.

Half a minute later it sits on top of your profile. No token, no settings, nothing to install.

<details><summary>Or copy the file yourself</summary>

Your profile is the public repository with the same name as you, like `octocat/octocat`. No such repository yet? [Make one](https://github.com/new), and empty is fine.

Put this file into it as `.github/workflows/pet.yml`:

```yaml
name: pet
on:
  push:
  schedule:
    - cron: '37 */3 * * *'
  workflow_dispatch:
permissions:
  contents: write
jobs:
  pet:
    runs-on: ubuntu-latest
    steps:
      - uses: Chenqiaofou/pawfile@v1
        with:
          pet: cat # or dog, penguin, sheep
```

</details>

## A day in its life

<table>
<tr>
<td width="50%" align="center"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/dinner-dark.svg"><img src="docs/dinner-light.svg" width="100%" alt="An orange cat eats green squares out of a blue bowl"></picture><br><b>You did something today</b><br>Dinner. The busier the day, the fuller the bowl.</td>
<td width="50%" align="center"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/trick-dark.svg"><img src="docs/trick-light.svg" width="100%" alt="A brown puppy jumps over seven green squares"></picture><br><b>Seven days in a row</b><br>Its best trick.</td>
</tr>
<tr>
<td width="50%" align="center"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/star-dark.svg"><img src="docs/star-light.svg" width="100%" alt="An orange cat jumps for a star and catches it"></picture><br><b>A new star</b><br>It has to catch it.</td>
<td width="50%" align="center"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/treat-dark.svg"><img src="docs/treat-light.svg" width="100%" alt="A little penguin gets a fish"></picture><br><b>A pull request was merged</b><br>A treat: fish, a bone or some clover.</td>
</tr>
<tr>
<td width="50%" align="center"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/hello-dark.svg"><img src="docs/hello-light.svg" width="100%" alt="A brown puppy jumps for joy, with hearts"></picture><br><b>You are back after a week</b><br>The best day of all.</td>
<td width="50%" align="center"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/birthday-dark.svg"><img src="docs/birthday-light.svg" width="100%" alt="A woolly sheep with a party hat and a cake"></picture><br><b>Your GitHub birthday</b><br>Cake and a hat.</td>
</tr>
<tr>
<td width="50%" align="center"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/idle-dark.svg"><img src="docs/idle-light.svg" width="100%" alt="An orange cat watches a blue butterfly"></picture><br><b>Nothing special</b><br>There is always a butterfly.</td>
<td width="50%" align="center"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/doze-dark.svg"><img src="docs/doze-light.svg" width="100%" alt="A little penguin nods off"></picture><br><b>Four quiet days</b><br>It nods off.</td>
</tr>
<tr>
<td width="50%" align="center"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/sleep-dark.svg"><img src="docs/sleep-light.svg" width="100%" alt="An orange cat sleeps under a blanket and dreams of fish"></picture><br><b>Two quiet weeks</b><br>It sleeps under a blanket until you are back.</td>
<td width="50%" align="center"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/arrive-dark.svg"><img src="docs/arrive-light.svg" width="100%" alt="An orange cat looks out of a cardboard box"></picture><br><b>The first day</b><br>It moves in.</td>
</tr>
</table>

More than one thing on the same day? They take turns, every three hours. It never dies, never cries and never tells you off.

## It dresses up

<table>
<tr>
<td width="33%" align="center"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/christmas-dark.svg"><img src="docs/christmas-light.svg" width="100%" alt="A penguin with a red hat, a scarf, snow and coloured lights"></picture><br><b>Christmas</b></td>
<td width="33%" align="center"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/newyear-dark.svg"><img src="docs/newyear-light.svg" width="100%" alt="A cat with a party hat and fireworks"></picture><br><b>New Year</b></td>
<td width="33%" align="center"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/spring-dark.svg"><img src="docs/spring-light.svg" width="100%" alt="A puppy with sheep horns and red lanterns"></picture><br><b>Spring Festival, for the year of the sheep</b></td>
</tr>
</table>

By itself, on the right days. Rather not? Add `holidays: off` below `pet:`.

## Good to know

- **Another pet:** change the word after `pet:` to `cat`, `dog`, `penguin` or `sheep`. It keeps its memories.
- **Move it:** the pet is one line in your README. Put it anywhere. If you delete the line, it does not come back on its own.
- **When does it change?** Every three hours, and whenever you push to your profile repository. GitHub sometimes runs late, and keeps pictures for about five minutes.
- **Your time zone** comes from your latest commits, so dinner is on your day and not on somebody else's.
- **What it can touch:** it runs in your own repository, with the key that GitHub makes for each run. It reads public facts about you. It writes one line into your README once, and its pictures into a branch called `pet`, which always holds a single commit. There is no server.
- **Your README is safe:** apart from that one line, every byte stays as it was. If the pet is not sure of that, it leaves the file alone and gives you the line to paste. It does not overwrite a branch called `pet` that is yours, either.
- **Private work** counts if you show [private contributions](https://docs.github.com/en/account-and-profile/how-tos/contribution-settings/manage-visibility-settings-for-private-contributions-and-achievements) on your profile. Only the number is used.
- **Two quiet months:** GitHub may pause the schedule of a repository where nothing happens. Your pet is asleep by then anyway. Press **Enable workflow** on the Actions tab to wake it up.
- **Something wrong?** Open the latest run on the Actions tab. It says in plain words what to do.
- **No animations, please:** people who turned motion off see a still picture.
- **Goodbye:** delete `pet.yml`, the line in your README and the branch `pet`.

<details><summary>In another repository, or for another person</summary>

It works in any public repository. There it does not touch the README, and the result page of the run gives you the line to paste. `user:` says whose life it follows:

```yaml
        with:
          pet: dog
          user: octocat
```

</details>

<details><summary>Draw it on your own computer</summary>

With [Node](https://nodejs.org) 24, and without a token:

```bash
node src/try.js octocat penguin
```

`npm test` runs the tests. `node tools/check.mjs` looks at every scene in a real Chrome, pixel by pixel: the loops have to close, and nothing may jump.

</details>

MIT. The film was made with [followshot](https://github.com/Chenqiaofou/followshot).
