<p align="center"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/family-dark.svg"><img src="docs/family-light.svg" width="880" alt="猫、狗、企鹅、小羊排成一排，一颗星星从它们头上跳过去，然后每只都接到一个绿格子"></picture></p>

<h1 align="center">pawfile</h1>

<p align="center"><b>我解决了 GitHub 主页天天一个样的问题：现在上面住着一只宠物。</b><br>它吃你的提交，追你的星星，你不在就打个盹。<br><br><a href="https://chenqiaofou.github.io/pawfile/"><b>看看你的那只 →</b></a><br><br><a href="README.md">English</a> · 中文</p>

## 领养一只

<p align="center"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/adopt-zh-dark.svg"><img src="docs/adopt-zh-light.svg" width="880" alt="输入用户名，点领养，在 GitHub 上点 Commit changes，宠物就住进了主页"></picture></p>

**1.** 打开[领养页](https://chenqiaofou.github.io/pawfile/)，输入你的 GitHub 用户名，挑一只。

**2.** 点**领养**。会打开 GitHub 的新文件页，内容都填好了，点 **Commit changes**。

半分钟后，它就在你主页的最上面了。不用申请令牌，不用改设置，也不用装东西。

<details><summary>想自己复制文件</summary>

个人主页就是和你用户名同名的公开仓库，比如 `octocat/octocat`。还没有的话，先[新建一个](https://github.com/new)，空的就行。

把下面这个文件放进去，路径是 `.github/workflows/pet.yml`：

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

## 它的日常

<table>
<tr>
<td width="50%" align="center"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/dinner-dark.svg"><img src="docs/dinner-light.svg" width="100%" alt="橘猫在蓝色的碗里吃绿格子"></picture><br><b>你今天有动静</b><br>开饭。越忙，碗里越满。</td>
<td width="50%" align="center"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/trick-dark.svg"><img src="docs/trick-light.svg" width="100%" alt="小狗从七个绿格子上跳过去"></picture><br><b>连续七天</b><br>亮出拿手本领。</td>
</tr>
<tr>
<td width="50%" align="center"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/star-dark.svg"><img src="docs/star-light.svg" width="100%" alt="橘猫跳起来抓住一颗星星"></picture><br><b>收到新的星星</b><br>非抓到不可。</td>
<td width="50%" align="center"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/treat-dark.svg"><img src="docs/treat-light.svg" width="100%" alt="小企鹅得到一条鱼"></picture><br><b>PR 被合并</b><br>加餐：小鱼、骨头或者三叶草。</td>
</tr>
<tr>
<td width="50%" align="center"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/hello-dark.svg"><img src="docs/hello-light.svg" width="100%" alt="小狗高兴得直跳，头上冒爱心"></picture><br><b>隔了一周你回来了</b><br>它最高兴的一天。</td>
<td width="50%" align="center"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/birthday-dark.svg"><img src="docs/birthday-light.svg" width="100%" alt="小羊戴着生日帽，面前有蛋糕"></picture><br><b>注册 GitHub 的周年</b><br>有蛋糕，有帽子。</td>
</tr>
<tr>
<td width="50%" align="center"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/idle-dark.svg"><img src="docs/idle-light.svg" width="100%" alt="橘猫看着一只蓝蝴蝶"></picture><br><b>普通的一天</b><br>总有蝴蝶可以看。</td>
<td width="50%" align="center"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/doze-dark.svg"><img src="docs/doze-light.svg" width="100%" alt="小企鹅打瞌睡"></picture><br><b>四天没动静</b><br>打个盹。</td>
</tr>
<tr>
<td width="50%" align="center"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/sleep-dark.svg"><img src="docs/sleep-light.svg" width="100%" alt="橘猫盖着毯子睡觉，梦见小鱼"></picture><br><b>两周没动静</b><br>盖好毯子睡觉，等你回来。</td>
<td width="50%" align="center"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/arrive-dark.svg"><img src="docs/arrive-light.svg" width="100%" alt="橘猫从纸箱里探出头"></picture><br><b>第一天</b><br>刚搬进来。</td>
</tr>
</table>

同一天有好几件事？每三小时轮着来。它不会死，不会哭，也从不怪你。

## 过节会打扮

<table>
<tr>
<td width="33%" align="center"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/christmas-dark.svg"><img src="docs/christmas-light.svg" width="100%" alt="企鹅戴着红帽子和围巾，下雪，挂着彩灯"></picture><br><b>圣诞</b></td>
<td width="33%" align="center"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/newyear-dark.svg"><img src="docs/newyear-light.svg" width="100%" alt="猫戴着派对帽，天上放烟花"></picture><br><b>元旦</b></td>
<td width="33%" align="center"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/spring-dark.svg"><img src="docs/spring-light.svg" width="100%" alt="小狗戴着羊角，挂着红灯笼"></picture><br><b>春节，羊年</b></td>
</tr>
</table>

到了日子自己换。不想要就在 `pet:` 下面加一行 `holidays: off`。

## 你可能想知道

- **换一只：** 把 `pet:` 后面的词改成 `cat`、`dog`、`penguin` 或 `sheep`。它还记得你。
- **挪位置：** 宠物就是 README 里的一行，放哪都行。删掉那行，它不会自己再加回来。
- **多久变一次？** 每三小时一次，往主页仓库推送时也会变。GitHub 有时会晚一点，图片还有大约五分钟缓存。
- **时区**从你最近的提交里认，所以按你的今天开饭。
- **它能碰什么：** 它跑在你自己的仓库里，用的是 GitHub 每次运行临时发的钥匙。只读你的公开信息；只往 README 里写一次、写一行；图片放在单独的 `pet` 分支，那里永远只有一个提交。没有任何服务器。
- **你的 README 很安全：** 除了那一行，原来的内容一个字节都不动。没把握时它就不碰文件，只把那一行给你自己粘。你要是本来就有叫 `pet` 的分支，它也不会盖掉。
- **私有仓库的活动：** 在主页打开了[显示私有贡献](https://docs.github.com/zh/account-and-profile/how-tos/contribution-settings/manage-visibility-settings-for-private-contributions-and-achievements)就会算进去，只用到次数。
- **两个月没动静：** GitHub 可能会暂停定时任务。那时候它反正在睡觉，去 Actions 页点 **Enable workflow** 就醒了。
- **不对劲？** 打开 Actions 页里最近一次运行，上面用大白话写着怎么办。
- **不想看动画：** 系统里开了减少动态的人，看到的是一张静止的图。
- **送走它：** 删掉 `pet.yml`、README 里那一行和 `pet` 分支。

<details><summary>放在别的仓库，或者给别人养</summary>

任何公开仓库都行。在那里它不碰 README，运行结果页会给你要粘贴的那一行。`user:` 说的是跟着谁的动态过日子：

```yaml
        with:
          pet: dog
          user: octocat
```

</details>

<details><summary>在自己电脑上画</summary>

需要 [Node](https://nodejs.org) 24，不用令牌：

```bash
node src/try.js octocat penguin
```

`npm test` 跑测试。`node tools/check.mjs` 用真的 Chrome 逐个像素看每一段动画：循环要接得上，画面不能跳。

</details>

MIT。短片是用 [followshot](https://github.com/Chenqiaofou/followshot) 做的。
