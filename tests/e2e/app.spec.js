import { test, expect } from '@playwright/test';

test('catalog, search, guide, tempo and native playback work', async ({
  page,
}) => {
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('console', (message) => {
    if (['error', 'warning'].includes(message.type()))
      errors.push(message.text());
  });
  await page.goto('/');
  await expect(page).toHaveTitle('Xilo Club');
  await expect(page.locator('#song-title')).toHaveText('Feliz Aniversário');
  await expect(page.locator('vite-error-overlay')).toHaveCount(0);
  await expect(page.locator('.brand')).toHaveText('Xilo Club');
  await page.getByRole('searchbox').fill('xyznotfound');
  await expect(page.getByText('Nenhuma música encontrada.')).toBeVisible();
  await page.getByRole('searchbox').fill('estrelinha');
  await page.locator('song-card button').click();
  await expect(page.locator('#song-title')).toHaveText(
    'Brilha, Brilha, Estrelinha',
  );
  await page.getByLabel('Velocidade', { exact: true }).selectOption('0.6');
  await expect(page.getByLabel('Velocidade', { exact: true })).toHaveValue(
    '0.6',
  );
  await page.locator('#sound').click();
  await expect(page.locator('#sound')).toHaveAttribute('aria-pressed', 'false');
  await page.getByRole('button', { name: 'Vamos tocar', exact: true }).click();
  await expect(
    page.getByRole('button', { name: 'Pausar', exact: true }),
  ).toBeVisible();
  await expect
    .poll(() =>
      page.locator('#guide-audio').evaluate((audio) => audio.currentTime),
    )
    .toBeGreaterThan(0);
  await page.getByRole('button', { name: 'Pausar', exact: true }).click();
  await expect(page.locator('#guide-audio')).toHaveJSProperty('paused', true);
  await expect(
    page.getByRole('button', { name: 'Continuar', exact: true }),
  ).toBeVisible();
  await page.getByRole('button', { name: 'Continuar', exact: true }).click();
  await expect(
    page.getByRole('button', { name: 'Pausar', exact: true }),
  ).toBeVisible();
  await page.getByRole('button', { name: 'Recomeçar', exact: true }).click();
  await expect(page.getByRole('progressbar')).toHaveAttribute(
    'aria-valuenow',
    '0',
  );
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
  expect(errors).toEqual([]);
});

test('saved songs remain readable and untrusted titles cannot inject markup', async ({
  page,
}) => {
  await page.addInitScript(() => {
    localStorage.setItem(
      'xilo-club-songs-v1',
      JSON.stringify([
        {
          id: 'saved',
          title: '<img src=x onerror="alert(1)">',
          artist: 'Local',
          bpm: 90,
          notes: [[1, 1]],
        },
      ]),
    );
  });
  await page.goto('/');
  await page.getByRole('searchbox').fill('Local');
  await page.locator('song-card button').click();
  await expect(page.locator('#song-title')).toHaveText(
    '<img src=x onerror="alert(1)">',
  );
  await expect(page.locator('song-card img')).toHaveCount(0);
  await page.reload();
  await page.getByRole('searchbox').fill('Local');
  await expect(page.locator('song-card')).toHaveCount(1);
});

test('the library only lists playable songs', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('song-card').first()).toBeVisible();
  const count = await page.locator('song-card').count();
  for (let index = 0; index < count; index++) {
    await page.locator('song-card button').nth(index).click();
    await expect(page.locator('#play')).toBeEnabled();
    await expect(
      page.getByRole('button', { name: 'Vamos tocar', exact: true }),
    ).toBeVisible();
  }
  await expect(page.locator('.song-card.planned')).toHaveCount(0);
});

test('playback reaches completion and can start again', async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem(
      'xilo-club-songs-v1',
      JSON.stringify([
        {
          id: 'short',
          title: 'Faixa curta',
          artist: 'Local',
          bpm: 200,
          notes: [[1, 0.25]],
        },
      ]),
    );
  });
  await page.goto('/');
  await page.getByRole('searchbox').fill('Faixa curta');
  await page.locator('song-card button').click();
  await page.getByRole('button', { name: 'Vamos tocar', exact: true }).click();
  await expect(
    page.getByRole('button', { name: 'Tocar de novo', exact: true }),
  ).toBeVisible({ timeout: 10000 });
  await expect(page.getByRole('progressbar')).toHaveAttribute(
    'aria-valuenow',
    '100',
  );
  await page
    .getByRole('button', { name: 'Tocar de novo', exact: true })
    .click();
  await expect(
    page.getByRole('button', { name: 'Pausar', exact: true }),
  ).toBeVisible();
});

test('MusicXML karaoke follows audio, tempo, pause and reset', async ({
  page,
}) => {
  await page.goto('/');
  await page.getByRole('searchbox').fill('ciranda');
  await page.locator('song-card button').click();
  await expect(page.locator('#lyrics')).toHaveText(
    'Ciranda cirandinha vamos todos cirandar',
  );
  await expect(page.locator('#lyrics .active')).toHaveCount(0);
  await page.getByLabel('Velocidade', { exact: true }).selectOption('0.6');
  await page.getByRole('button', { name: 'Vamos tocar', exact: true }).click();
  await expect(
    page.getByRole('button', { name: 'Pausar', exact: true }),
  ).toBeVisible();
  await page.locator('#guide-audio').evaluate((audio) => {
    audio.currentTime = 3.1;
  });
  await expect(page.locator('#lyrics .active')).toHaveText('Ciranda');
  await page.locator('#guide-audio').evaluate((audio) => {
    audio.currentTime = 3 + (3 * 60) / 84 / 0.6 + 0.05;
  });
  await expect(page.locator('#lyrics .active')).toHaveText('cirandinha');
  await page.getByRole('button', { name: 'Pausar', exact: true }).click();
  await expect(page.locator('#guide-audio')).toHaveJSProperty('paused', true);
  await expect(page.locator('#lyrics .active')).toHaveText('cirandinha');
  await page.getByRole('button', { name: 'Continuar', exact: true }).click();
  // Beat 16 begins the second written line, after the rest in the score.
  await page.locator('#guide-audio').evaluate((audio) => {
    audio.currentTime = 3 + (16 * 60) / 84 / 0.6 + 0.05;
  });
  await expect(page.locator('#lyrics')).toHaveText(
    'Vamos dar a meia volta volta e meia vamos dar',
  );
  await expect(page.locator('#lyrics .active')).toHaveText('Vamos');
  await page.getByRole('button', { name: 'Recomeçar', exact: true }).click();
  await expect(page.locator('#lyrics .active')).toHaveCount(0);
  await expect(page.locator('#lyrics')).toHaveText(
    'Ciranda cirandinha vamos todos cirandar',
  );
});

test('guide preference survives reload and reopening, in both directions', async ({
  page,
}) => {
  await page.goto('/');
  await expect(page.locator('#sound')).toHaveAttribute('aria-pressed', 'true');
  await page.locator('#sound').click();
  await page.reload();
  await expect(page.locator('#sound')).toHaveAttribute('aria-pressed', 'false');
  await expect(page.locator('#guide-audio')).toHaveJSProperty('muted', true);
  const reopened = await page.context().newPage();
  await page.close();
  await reopened.goto('/');
  await expect(reopened.locator('#sound')).toHaveAttribute(
    'aria-pressed',
    'false',
  );
  await reopened.locator('#sound').click();
  await reopened.reload();
  await expect(reopened.locator('#sound')).toHaveAttribute(
    'aria-pressed',
    'true',
  );
  await expect(reopened.locator('#guide-audio')).toHaveJSProperty(
    'muted',
    false,
  );
});

test('blocked storage does not prevent MusicXML catalog loading', async ({
  page,
}) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, 'localStorage', {
      get() {
        throw new DOMException('Blocked', 'SecurityError');
      },
    });
  });
  await page.goto('/');
  await expect(page.locator('#song-title')).toHaveText('Feliz Aniversário');
  await page.locator('#sound').click();
  await expect(page.locator('#sound')).toHaveAttribute('aria-pressed', 'false');
});

test('practice keeps only the title, visual guide, lyrics and controls', async ({
  page,
}) => {
  await page.goto('/');
  await page.getByRole('searchbox').fill('Peixe Vivo');
  await page.locator('song-card button').click();
  await expect(page.locator('#song-title')).toHaveText('Peixe Vivo');
  await expect(
    page.locator(
      '#help, dialog, footer, .song-overline, #song-subtitle, .stage-top, .stage-bottom, .instrument-label, .stage-message',
    ),
  ).toHaveCount(0);
  await expect(page.getByText('Cantiga de roda', { exact: true })).toHaveCount(
    0,
  );
  await expect(
    page.getByText('Pronta para tocar', { exact: true }),
  ).toHaveCount(0);
  await page.getByRole('button', { name: 'Vamos tocar', exact: true }).click();
  await expect(page.locator('#countdown')).toBeVisible();
  await expect(page.locator('#countdown')).toHaveText(/[123]/);
  await page.locator('#guide-audio').evaluate((audio) => {
    audio.currentTime = 3.1;
  });
  await expect(page.locator('#countdown')).toBeHidden();
  await expect(page.locator('#lyrics .active')).toHaveText('Como');
  await page.getByRole('button', { name: 'Pausar', exact: true }).click();
  await expect(page.getByText('Em pausa', { exact: true })).toHaveCount(0);
  await expect(
    page.getByRole('button', { name: 'Continuar', exact: true }),
  ).toBeVisible();
});

test('notes land directly on aligned xylophone keys', async ({
  page,
}, testInfo) => {
  await page.goto('/');
  const highway = page.locator('note-highway');
  await expect(highway.locator('xylo-keys')).toHaveCount(1);
  await expect(page.locator('.instrument, #main-keys, .hit-line')).toHaveCount(
    0,
  );
  async function checkAlignment() {
    const geometry = await highway.evaluate((element) => {
      element.setNotes(
        Array.from({ length: 8 }, (_, index) => ({
          key: index + 1,
          at: 1,
          index,
        })),
      );
      element.frame(1);
      return [...element.querySelectorAll('.xylo-key')].map((key) => {
        const bar = key.getBoundingClientRect();
        const marker = element.querySelector(
          `.falling-note[data-key="${key.dataset.key}"] > span`,
        );
        const note = marker.getBoundingClientRect();
        const lane = element
          .querySelector(`.lane[data-lane="${key.dataset.key}"]`)
          .getBoundingClientRect();
        const surface = element.getBoundingClientRect();
        return {
          center: Math.abs(bar.x + bar.width / 2 - note.x - note.width / 2),
          landing: Math.abs(bar.top - note.bottom),
          height: bar.height,
          number: Number(key.dataset.key),
          label: key.getAttribute('aria-label'),
          colorMatches:
            getComputedStyle(key).backgroundColor ===
            getComputedStyle(marker).backgroundColor,
          laneCenter: Math.abs(lane.x + lane.width / 2 - bar.x - bar.width / 2),
          laneBottom: Math.abs(lane.bottom - surface.bottom),
          trackBottom: element
            .querySelector('.highway-track')
            .getBoundingClientRect().bottom,
          laneBottomPosition: lane.bottom,
        };
      });
    });
    for (const key of geometry) {
      expect(key.center).toBeLessThan(1);
      expect(key.landing).toBeLessThan(1);
      expect(key.colorMatches).toBe(true);
      expect(key.laneCenter).toBeLessThan(1);
      expect(key.laneBottom).toBeLessThan(1);
      expect(key.laneBottomPosition).toBeGreaterThan(key.trackBottom);
    }
    expect(geometry.map((key) => key.number)).toEqual([8, 7, 6, 5, 4, 3, 2, 1]);
    expect(geometry[0].height).toBeGreaterThan(geometry[7].height);
    expect(geometry[0].label).toContain('Vermelho');
    expect(geometry[7].label).toContain('Roxo');
  }
  await checkAlignment();
  if (testInfo.project.name === 'desktop') {
    await page.getByRole('button', { name: 'Tela cheia', exact: true }).click();
    await expect
      .poll(() => page.evaluate(() => !!document.fullscreenElement))
      .toBe(true);
    await checkAlignment();
    await page.evaluate(() => document.exitFullscreen());
  }
  await page.getByRole('button', { name: 'Recomeçar', exact: true }).click();
  await page.getByRole('button', { name: 'Vamos tocar', exact: true }).click();
  await page.locator('#guide-audio').evaluate((audio) => {
    audio.currentTime = 3.03;
  });
  await expect(highway.locator('.xylo-key[data-key="5"]')).toHaveClass(/lit/);
  await page.getByRole('button', { name: 'Recomeçar', exact: true }).click();
  await expect(highway.locator('.xylo-key.lit')).toHaveCount(0);
});

test('karaoke ball follows words, freezes on pause and handles resize, rests and reset', async ({
  page,
}) => {
  await page.goto('/');
  await page.getByRole('searchbox').fill('Ciranda');
  await page.locator('song-card button').click();
  const ball = page.locator('.lyric-ball');
  await expect(ball).toHaveCount(1);
  await expect(ball).toBeHidden();
  await page.getByLabel('Velocidade', { exact: true }).selectOption('0.6');
  await page.getByRole('button', { name: 'Vamos tocar', exact: true }).click();
  await expect(
    page.getByRole('button', { name: 'Pausar', exact: true }),
  ).toBeVisible();
  await expect(ball).toBeHidden();
  // Halfway between the first two MusicXML word onsets, at the selected speed.
  await page.locator('#guide-audio').evaluate((audio) => {
    audio.currentTime = 3 + (1.5 * 60) / 84 / 0.6;
  });
  async function betweenWords() {
    return page.locator('#lyrics').evaluate((element) => {
      const marker = element
        .querySelector('.lyric-ball')
        .getBoundingClientRect();
      const words = element.querySelectorAll('span');
      const from = words[0].getBoundingClientRect(),
        to = words[1].getBoundingClientRect();
      const x = marker.left + marker.width / 2;
      const progress =
        (x - from.left - from.width / 2) /
        (to.left + to.width / 2 - from.left - from.width / 2);
      return progress > 0.3 && progress < 0.7 && marker.bottom < from.top - 10;
    });
  }
  await expect.poll(betweenWords).toBe(true);
  await page.getByRole('button', { name: 'Pausar', exact: true }).click();
  const paused = await ball.boundingBox();
  await page.waitForTimeout(150);
  expect(await ball.boundingBox()).toEqual(paused);
  await page.setViewportSize({ width: 320, height: 844 });
  await expect.poll(betweenWords).toBe(true);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect
    .poll(() =>
      page.locator('#lyrics').evaluate((element) => {
        const marker = element
          .querySelector('.lyric-ball')
          .getBoundingClientRect();
        const word = element.querySelector('.active').getBoundingClientRect();
        return (
          Math.abs(
            marker.left + marker.width / 2 - word.left - word.width / 2,
          ) < 1 && marker.bottom < word.top
        );
      }),
    )
    .toBe(true);
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.getByRole('button', { name: 'Continuar', exact: true }).click();
  // The score has a rest after beat 15, before the next phrase at beat 16.
  await page.locator('#guide-audio').evaluate((audio) => {
    audio.currentTime = 3 + (15.5 * 60) / 84 / 0.6;
  });
  await expect(page.locator('#lyrics .active')).toHaveCount(0);
  await expect(ball).toBeHidden();
  await page.locator('#guide-audio').evaluate((audio) => {
    audio.currentTime = 3 + (16.01 * 60) / 84 / 0.6;
  });
  await expect(page.locator('#lyrics .active')).toHaveText('Vamos');
  await expect(ball).toBeVisible();
  await expect(ball).toHaveCount(1);
  await page.getByRole('button', { name: 'Recomeçar', exact: true }).click();
  await expect(ball).toBeHidden();
  await page.getByRole('searchbox').fill('Feliz Aniversário');
  await page.locator('song-card button').click();
  await expect(page.locator('#lyrics')).toBeHidden();
  await expect(page.locator('#lyrics span')).toHaveCount(0);
  await expect(ball).toBeHidden();
});
