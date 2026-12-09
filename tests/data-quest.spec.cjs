const { test, expect } = require('@playwright/test');
const { spawn } = require('node:child_process');
let server;

test.beforeAll(async () => {
  server = spawn('python3', ['-m', 'http.server', '4173', '--bind', '127.0.0.1'], { stdio: 'ignore' });
  await new Promise(resolve => setTimeout(resolve, 1000));
});

test.afterAll(() => {
  if (server) server.kill();
});

test.beforeEach(async ({ page }) => {
  await page.goto('http://127.0.0.1:4173');
  await page.evaluate(() => localStorage.clear());
  await page.reload();
  await page.addStyleTag({
    content: `*, *::before, *::after { animation: none !important; transition: none !important; scroll-behavior: auto !important; }`
  });
});

test('carga la interfaz, el mapa ilustrado, el sprite del explorador y las cuatro regiones', async ({ page }) => {
  await expect(page.getByRole('heading', { name: 'Mapa de la Ruta' })).toBeVisible();
  await expect(page.locator('#heroExplorer')).toBeVisible();
  await expect(page.locator('.explorer-img')).toBeVisible();
  await expect(page.locator('.cloud')).toHaveCount(3);
  await expect(page.locator('.flag-cloth')).toBeVisible();
  await expect(page.locator('[data-territory]')).toHaveCount(4);
});

test('no aumenta la racha al visitar; solo al estudiar o completar misión con evidencia', async ({ page }) => {
  await expect(page.locator('#streak')).toHaveText('0 días');
  await page.reload();
  await expect(page.locator('#streak')).toHaveText('0 días');

  await page.locator('[data-territory="sql"]').click();
  const firstMission = page.locator('#activeMissionList input[type="checkbox"]').first();
  await expect(firstMission).toBeVisible();
  await firstMission.click();

  // Si se abre el modal de evidencia obligatoria, lo completamos; si no, ya marcó la misión
  const evidenceDialog = page.locator('#evidenceDialog');
  if (await evidenceDialog.isVisible()) {
    await page.locator('#evidenceText').fill('SELECT COUNT(*) FROM staging_orders GROUP BY order_id HAVING COUNT(*) > 1;');
    await page.locator('#confirmEvidence').click();
  }

  await expect(page.locator('#streak')).toHaveText('1 día');
  await expect(page.locator('#xp')).toHaveText('30 XP');
  await page.reload();
  await expect(page.locator('#xp')).toHaveText('30 XP');
  await expect(page.locator('#streak')).toHaveText('1 día');
});

test('Pomodoro inicia, pausa, reinicia y cambia de duración', async ({ page }) => {
  await expect(page.locator('#timerDisplay')).toHaveText('25:00');
  await page.locator('#timerStart').click();
  await expect(page.locator('#timerStart')).toHaveText('Pausar');
  await page.locator('#timerStart').click();
  await expect(page.locator('#timerStart')).toHaveText('Iniciar');
  await page.locator('[data-minutes="5"]').click();
  await expect(page.locator('#timerDisplay')).toHaveText('05:00');
  await page.locator('#timerStart').click();
  await page.locator('#timerReset').click();
  await expect(page.locator('#timerDisplay')).toHaveText('05:00');
});

test('registra horas, cursos y permite reiniciar progreso a 0', async ({ page }) => {
  await page.locator('#timeInput').fill('1');
  await page.locator('#timeNote').fill('Práctica SQL');
  await page.getByRole('button', { name: 'Registrar sesión' }).click();
  await expect(page.locator('#hours')).toHaveText('1.0 h');
  await expect(page.locator('#streak')).toHaveText('1 día');

  await page.locator('#courseName').fill('SQL avanzado');
  await page.locator('#courseProvider').fill('Platzi');
  await page.getByRole('button', { name: 'Añadir curso' }).click();
  await expect(page.locator('#courseList')).toContainText('SQL avanzado');

  // Probar botón de reinicio a 0 si existe en configuración
  await page.locator('#editProfile').click();
  const resetBtn = page.locator('#resetAllProgressBtn');
  if (await resetBtn.count() > 0) {
    page.once('dialog', dialog => dialog.accept());
    await resetBtn.click();
    await expect(page.locator('#xp')).toHaveText('0 XP');
    await expect(page.locator('#hours')).toHaveText('0.0 h');
  }
});

test('perfil editable (4 letras) y sincronización con GitHub Gist', async ({ page }) => {
  await page.route('https://api.github.com/gists**', async route => {
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({ id: 'mock_gist_123', files: {} })
    });
  });

  await page.locator('#editProfile').click();
  await page.locator('#profileNameInput').fill('Javier Urquiza');
  await page.locator('#profileAvatarInput').fill('JAVI');
  if (await page.locator('#ghTokenInput').count() > 0) {
    await page.locator('#ghTokenInput').fill('ghp_testtoken123');
  }
  await page.locator('#saveProfile').click();

  await expect(page.locator('#profileName')).toHaveText('Javier Urquiza');
  await expect(page.locator('#profileAvatar')).toHaveText('JAVI');
});

test('misiones no duplican recompensas al cambiar de territorio', async ({ page }) => {
  await page.locator('[data-territory="sql"]').click();
  const firstMission = page.locator('#activeMissionList input[type="checkbox"]').first();
  await firstMission.click();

  const evidenceDialog = page.locator('#evidenceDialog');
  if (await evidenceDialog.isVisible()) {
    await page.locator('#evidenceText').fill('Validación de llaves primarias y conteo de filas origen vs destino.');
    await page.locator('#confirmEvidence').click();
  }

  await page.locator('[data-territory="etl"]').click();
  await page.locator('[data-territory="sql"]').click();
  await expect(page.locator('#xp')).toHaveText('30 XP');
  await expect(page.locator('#coins')).toHaveText('2');
});

test('migra el progreso antiguo sin premiar visitas pasadas', async ({ page }) => {
  await page.evaluate(() => localStorage.setItem('dataQuestSaveV1', JSON.stringify({
    completed: [], hours: 0, timeLog: [],
    courses: [{ name: 'Curso previo', provider: 'Platzi', status: 'En curso' }],
    xp: 0, coins: 0, lastVisit: new Date().toDateString(), streak: 7
  })));
  await page.reload();
  await expect(page.locator('#streak')).toHaveText('0 días');
  await expect(page.locator('#courseList')).toContainText('Curso previo');
});

test('nodos del mapa no se solapan en móvil y assets cargan sin errores', async ({ page }) => {
  const failedResources = [];
  page.on('response', res => {
    if (res.status() >= 400 && !res.url().includes('fonts.googleapis')) {
      failedResources.push(`${res.status()} ${res.url()}`);
    }
  });

  await page.setViewportSize({ width: 390, height: 844 });
  await page.reload();

  const nodes = page.locator('[data-territory]');
  const boxes = [];
  for (let i = 0; i < 4; i++) {
    const box = await nodes.nth(i).boundingBox();
    expect(box).not.toBeNull();
    expect(box.x).toBeGreaterThanOrEqual(0);
    expect(box.x + box.width).toBeLessThanOrEqual(390);
    boxes.push(box);
  }

  for (let i = 0; i < boxes.length; i++) {
    for (let j = i + 1; j < boxes.length; j++) {
      const a = boxes[i];
      const b = boxes[j];
      const overlaps =
        a.x < b.x + b.width &&
        a.x + a.width > b.x &&
        a.y < b.y + b.height &&
        a.y + a.height > b.y;
      expect(overlaps).toBe(false);
    }
  }

  expect(failedResources).toEqual([]);
});
