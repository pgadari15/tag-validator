const { chromium } = require('playwright');

// ─────────────────────────────────────────
// CONFIGURATION
// ─────────────────────────────────────────
const BASE_URL = 'http://localhost:3000';
const GA4_ID = 'G-82V7DQNVG4';

// Expected events spec — what SHOULD fire
const EXPECTED_EVENTS = [
  {
    event: 'page_view',
    params: { page_path: '/' },
    description: 'page_view on Home'
  },
  {
    event: 'page_view',
    params: { page_path: '/services.html' },
    description: 'page_view on Services'
  },
  {
    event: 'page_view',
    params: { page_path: '/contact.html' },
    description: 'page_view on Contact'
  },
  {
    event: 'cta_click',
    params: {},
    description: 'cta_click fired at least once'
  },
  {
    event: 'nav_click',
    params: {},
    description: 'nav_click fired at least once'
  },
  {
    event: 'form_submit',
    params: { form_name: 'contact_form' },
    description: 'form_submit on Contact with form_name: contact_form'
  }
];

// ─────────────────────────────────────────
// HELPERS
// ─────────────────────────────────────────
function parseDataLayerEvent(event) {
  return {
    event_name:         event.event || 'unknown',
    button_text:        event.button_text || null,
    link_text:          event.link_text || null,
    form_name:          event.form_name || null,
    specialty_selected: event.specialty_selected || null,
    page_path:          event.page_path || null,
    page_title:         event.page_title || null
  };
}

function checkExpected(expected, capturedEvents) {
  return capturedEvents.find(captured => {
    if (captured.event_name !== expected.event) return false;
    for (const [key, value] of Object.entries(expected.params)) {
      if (value && captured[key] !== value) return false;
    }
    return true;
  }) || null;
}

function printResult(label, passed, details) {
  const icon = passed ? '✅ PASS' : '❌ FAIL';
  console.log(`\n  ${icon} — ${label}`);
  if (details) console.log(`         ${details}`);
}

// ─────────────────────────────────────────
// MAIN VALIDATOR
// ─────────────────────────────────────────
async function runValidator() {
  console.log('\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  console.log('  ClearPath Health — Tag Validator');
  console.log('  GA4: ' + GA4_ID);
  console.log('  Site: ' + BASE_URL);
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');

  const browser = await chromium.launch({ headless: false });
  const context = await browser.newContext();
  const page    = await context.newPage();

  const capturedEvents = [];

  // Expose capture function to browser
  await context.exposeFunction('captureDataLayerEvent', (event) => {
    const skip = ['gtm.js','gtm.dom','gtm.load','gtm.historyChange','gtm.click'];
    if (skip.includes(event.event)) return;
    const parsed = parseDataLayerEvent(event);
    capturedEvents.push(parsed);
    console.log('  📡 Captured:', parsed.event_name,
      parsed.button_text        ? `| button: "${parsed.button_text}"` : '',
      parsed.form_name          ? `| form: "${parsed.form_name}"`     : '',
      parsed.link_text          ? `| link: "${parsed.link_text}"`     : '',
      parsed.page_path          ? `| path: ${parsed.page_path}`       : ''
    );
  });

  // Intercept dataLayer.push on every page load
  await page.addInitScript(() => {
    const _push = Array.prototype.push;
    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push = function(...args) {
      args.forEach(item => { if (item && item.event) window.captureDataLayerEvent(item); });
      return _push.apply(this, args);
    };
  });

  // ─────────────────────
  // PAGE 1: HOME
  // ─────────────────────
  console.log('📄 Testing: HOME PAGE');
  console.log('─────────────────────────────────────────');
  await page.goto(BASE_URL + '/', { waitUntil: 'networkidle' });
  await page.waitForTimeout(2000);

  // Click first CTA button
  const ctaButtons = await page.$$('[data-cta]');
  if (ctaButtons.length > 0) {
    const text = await ctaButtons[0].textContent();
    console.log(`  🖱  Clicking CTA: "${text.trim()}"`);
    await ctaButtons[0].click();
    await page.waitForTimeout(1000);
    await page.goto(BASE_URL + '/', { waitUntil: 'networkidle' });
    await page.waitForTimeout(1000);
  } else {
    console.log('  ⚠️  No [data-cta] buttons found on home page');
  }

  // Click second CTA if exists
  const ctaButtons2 = await page.$$('[data-cta]');
  if (ctaButtons2.length > 1) {
    const text = await ctaButtons2[1].textContent();
    console.log(`  🖱  Clicking CTA: "${text.trim()}"`);
    await ctaButtons2[1].click();
    await page.waitForTimeout(1000);
    await page.goto(BASE_URL + '/', { waitUntil: 'networkidle' });
    await page.waitForTimeout(1000);
  }

  // Click a nav link
  const navLinks = await page.$$('[data-nav-link]');
  if (navLinks.length > 0) {
    const text = await navLinks[0].textContent();
    console.log(`  🖱  Clicking nav: "${text.trim()}"`);
    await navLinks[0].click();
    await page.waitForTimeout(1000);
  } else {
    console.log('  ⚠️  No [data-nav-link] elements found');
  }

  // ─────────────────────
  // PAGE 2: SERVICES
  // ─────────────────────
  console.log('\n📄 Testing: SERVICES PAGE');
  console.log('─────────────────────────────────────────');
  await page.goto(BASE_URL + '/services.html', { waitUntil: 'networkidle' });
  await page.waitForTimeout(2000);

  const serviceCtaButtons = await page.$$('[data-cta]');
  if (serviceCtaButtons.length > 0) {
    const text = await serviceCtaButtons[0].textContent();
    console.log(`  🖱  Clicking CTA: "${text.trim()}"`);
    await serviceCtaButtons[0].click();
    await page.waitForTimeout(1000);
    await page.goto(BASE_URL + '/services.html', { waitUntil: 'networkidle' });
    await page.waitForTimeout(1000);
  } else {
    console.log('  ⚠️  No [data-cta] buttons found on services page');
  }

  // ─────────────────────
  // PAGE 3: CONTACT
  // ─────────────────────
  console.log('\n📄 Testing: CONTACT PAGE');
  console.log('─────────────────────────────────────────');
  await page.goto(BASE_URL + '/contact.html', { waitUntil: 'networkidle' });
  await page.waitForTimeout(2000);

  // Check form exists
  const form = await page.$('#contact-form');
  if (form) {
    console.log('  ✏️  Filling contact form');

    // Fill whatever fields exist
    const nameField = await page.$('#name, #firstName, input[name="name"]');
    if (nameField) await nameField.fill('Test User');

    const firstField = await page.$('#firstName');
    if (firstField) await firstField.fill('Test');

    const lastField = await page.$('#lastName');
    if (lastField) await lastField.fill('User');

    const emailField = await page.$('#email');
    if (emailField) await emailField.fill('test@clearpath.com');

    const phoneField = await page.$('#phone');
    if (phoneField) await phoneField.fill('3125550000');

    const specialtyField = await page.$('#specialty');
    if (specialtyField) await specialtyField.selectOption({ index: 1 });

    const messageField = await page.$('#message, textarea');
    if (messageField) await messageField.fill('Automated test submission.');

    await page.waitForTimeout(500);

    console.log('  🖱  Submitting form');
    // Try submit button first, then form submit
    const submitBtn = await page.$('button[type="submit"], input[type="submit"], #submitBtn');
    if (submitBtn) {
      await submitBtn.click();
    } else {
      await form.evaluate(f => f.dispatchEvent(new Event('submit', { bubbles: true })));
    }
    await page.waitForTimeout(2000);
  } else {
    console.log('  ⚠️  No #contact-form found on contact page');
  }

  // ─────────────────────────────────────────
  // RESULTS REPORT
  // ─────────────────────────────────────────
  console.log('\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  console.log('  VALIDATION REPORT');
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');

  let passed = 0;
  let failed = 0;

  for (const expected of EXPECTED_EVENTS) {
    const match = checkExpected(expected, capturedEvents);
    if (match) {
      passed++;
      const details = Object.entries(match)
        .filter(([k, v]) => v && k !== 'event_name')
        .map(([k, v]) => `${k}: "${v}"`)
        .join(' | ');
      printResult(expected.description, true, details);
    } else {
      failed++;
      const expectedParams = Object.entries(expected.params)
        .map(([k, v]) => `${k}: "${v}"`)
        .join(' | ');
      printResult(
        expected.description,
        false,
        `Expected "${expected.event}"${expectedParams ? ' with ' + expectedParams : ''} — not found`
      );
    }
  }

  // Summary
  console.log('\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  console.log(`  TOTAL: ${passed + failed} checks | ✅ ${passed} passed | ❌ ${failed} failed`);
  if (failed === 0) {
    console.log('  🎉 All tags validated successfully!');
  } else {
    console.log('  ⚠️  Some tags need attention — check failures above.');
  }

  // All captured events
  console.log('\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  console.log('  ALL CAPTURED dataLayer EVENTS (' + capturedEvents.length + ' total):');
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  capturedEvents.forEach((e, i) => {
    console.log(`\n  [${i + 1}] event: ${e.event_name}`);
    Object.entries(e).forEach(([k, v]) => {
      if (v && k !== 'event_name') console.log(`       ${k}: ${v}`);
    });
  });

  console.log('\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');
  await browser.close();
}

runValidator().catch(console.error);
