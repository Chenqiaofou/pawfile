"""The film "how to adopt" in the README, made with followshot (https://github.com/Chenqiaofou/followshot).

    python3 path/to/followshot/scripts/followshot.py tools/film.py
"""
import json
import random
import re
import subprocess
from pathlib import Path

from followshot import Film

ROOT = Path(__file__).resolve().parent.parent
GREENS = ['#9BE9A8', '#40C463', '#30A14E', '#216E39']
LAST = [(47, 0), (47, 1), (47, 2)]                                             # the days that turn green at the end


def pet(dark, w, name, **what):
    """A real pet, drawn by the real program."""
    code = f"import('{(ROOT / 'src/draw/index.js').as_uri()}').then(m=>console.log(m.draw({json.dumps(dict(what, dark=dark, id=name))})))"
    svg = subprocess.run(['node', '-e', code], capture_output=True, text=True, check=True).stdout.strip()
    return re.sub(r'width="\d+" height="\d+" role="img" aria-label="[^"]*"', f'width="{w}" height="{w * 262 / 716:.0f}"', svg)


def film(lang, dark):
    t = (lambda en, zh: zh) if lang == 'zh' else (lambda en, zh: en)
    f = Film('pawfile', t('A pet for your GitHub profile.', '在 GitHub 主页上养一只宠物。'), accent='#0A7CFF', lang=lang,
             logo='<g fill="#F7A452"><ellipse cx="32" cy="43" rx="15" ry="12"/><ellipse cx="13" cy="29" rx="6" ry="8"/><ellipse cx="25" cy="18" rx="6" ry="8.500"/><ellipse cx="39" cy="18" rx="6" ry="8.500"/><ellipse cx="51" cy="29" rx="6" ry="8"/></g>'.replace('.500', '.5'))

    def profile(name):
        """The profile of somebody called Mia, with the pet on top."""
        p = f.browser(0, 0, 780, 404, 'github.com/mia')
        p.avatar(86, 128, 48, 'M', '#7C6BF0')
        p.text(86, 206, 'Mia', 20, weight=700, align='center')
        p.lines(38, 224, [96, 72, 84])
        house = p.rect(178, 66, 578, 232, 14, 'panel', 'line', 1)
        p.add(192, 80, 550, 201, pet(dark, 550, name, scene='dinner', pet='cat', meal=6))
        chance = random.Random(6)                                              # some busy weeks, some quiet ones, like anybody's
        for col in range(48):
            busy = chance.random()
            for row in range(7):
                level = 0 if chance.random() > .25 + busy * .6 else chance.choice(GREENS[:2 + (busy > .4) + (busy > .75)])
                p.rect(180 + col * 12, 310 + row * 12, 9.5, 9.5, 2, ('#EBEDF0', '#1B2129') if not level or (col, row) in LAST else level)
        return p

    first = profile('qa')

    f.page(t('Type your name.', '输入你的用户名。'))
    first.hide()
    page = f.browser(0, 0, 780, 404, 'pawfile').show('fade', delay=.2)
    name = page.field(222, 74, 236, t('Your GitHub name', '你的 GitHub 用户名'), h=42)
    go = page.button(470, 74, t('Show me', '看看'), h=42)
    house = page.card(138, 136, 504, 206, 16)
    house.text(252, 108, '?', 40, 'faint', 600, 'center').hide('fade', delay=2.7)
    f.look((175, 58, 440, 212))
    f.wait(.4)
    f.type(name, 'mia', see=(175, 58, 440, 212))
    f.click(go, see=(130, 56, 520, 300))
    found = house.add(12, 12, 480, 176, pet(dark, 480, 'qb', scene='dinner', pet='cat', meal=6)).show('fade', delay=.35)
    f.wait(1.9)

    f.page(t('Press Adopt. Then Commit.', '点领养，再点 Commit。'))
    adopt = page.button(336, 352, t('Adopt', '领养'), h=40, w=108)
    adopt.show('pop')
    f.wait(.3)
    f.click(adopt, see=(130, 130, 520, 270))
    page.hide(delay=.25); found.hide(delay=.25)
    new = f.browser(0, 0, 780, 404, 'github.com/mia/mia/new').show('fade', delay=.35)
    new.text(26, 86, [('mia / .github / workflows / ', 'sub'), ('pet.yml', 'ink')], 16, weight=600)
    commit = new.button(596, 62, 'Commit changes', h=38, w=160, color='#1F883D')
    sheet = new.rect(24, 112, 732, 268, 10, 'panel', 'line', 1)
    for i, words in enumerate((ROOT / 'pet.yml').read_text(encoding='utf-8').rstrip().split('\n')):
        y = 130 + i * 17
        new.text(52, y, str(i + 1), 12, 'faint', align='right', mono=True)
        new.text(66, y, words.replace(' ', '\u00a0'), 13, mono=True)
    f.look((0, 40, 780, 360))
    f.wait(1.5)
    f.click(commit, see=(300, 40, 480, 240))
    f.wait(.5)

    f.page(t('It is home.', '它到家了。'))
    new.hide()
    last = profile('qc')
    last.show('fade', delay=.1)
    f.look((170, 56, 600, 340))
    for i, (col, row) in enumerate(LAST):
        last.rect(180 + col * 12, 310 + row * 12, 9.5, 9.5, 2, GREENS[1 + i % 2]).show('pop', delay=1 + i * .4)
    f.wait(3.6)
    return f


if __name__ == '__main__':
    import tempfile
    for lang in ('en', 'zh'):
        for dark in (False, True):                                             # the pet has its own night colours, so each film is made for one page
            with tempfile.TemporaryDirectory() as box:
                film(lang, dark).save(Path(box) / 'adopt')
                side = 'dark' if dark else 'light'
                (ROOT / 'docs' / f"adopt{'-zh' if lang == 'zh' else ''}-{side}.svg").write_text((Path(box) / f'adopt-{side}.svg').read_text(encoding='utf-8'), encoding='utf-8')
