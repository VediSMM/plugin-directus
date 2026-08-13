const { JSDOM } = require('jsdom');
const { assert } = require('./helpers');

const dom = new JSDOM('<!doctype html><html><body></body></html>');
global.window = dom.window;
global.document = dom.window.document;
global.navigator = dom.window.navigator;
global.Node = dom.window.Node;
global.SVGElement = dom.window.SVGElement;
global.Element = dom.window.Element;

(async () => {
  const { mount } = require('@vue/test-utils');
  const { TrackingSettings, normalize } = await import('../src/module/TrackingSettings.mjs');
  assert.deepEqual(normalize({ shortenLinks: 'true', addSource: 1 }), { shortenLinks: false, addSource: false });

  let saved;
  const wrapper = mount(TrackingSettings, {
    props: {
      loadSettings: async () => ({ shortenLinks: true, addSource: true }),
      saveSettings: async (value) => { saved = value; },
    },
  });
  await new Promise((resolve) => setTimeout(resolve, 0));
  await wrapper.vm.$nextTick();
  const inputs = wrapper.findAll('input[type="checkbox"]');
  const helpText = wrapper.findAll('p').map((node) => node.text()).join(' ');
  assert.ok(helpText.includes('non-empty utm_source'));
  assert.ok(helpText.includes('exactly one utm_term=<network>'));
  assert.ok(helpText.includes('непустой utm_source'));
  assert.ok(helpText.includes('ровно одним utm_term=<network>'));
  assert.equal(inputs.length, 2);
  assert.equal(inputs[0].element.checked, true);
  assert.equal(inputs[1].element.checked, true);
  assert.equal(inputs[1].element.disabled, false);
  assert.ok(inputs[0].attributes('aria-describedby'));
  await inputs[0].setValue(false);
  assert.equal(inputs[1].element.checked, false);
  assert.equal(inputs[1].element.disabled, true);
  await wrapper.find('form').trigger('submit');
  assert.deepEqual(saved, { shortenLinks: false, addSource: false });

  const module = (await import('../src/module/index.mjs')).default;
  assert.equal(module.id, 'vedismm-settings');
  assert.equal(module.routes[0].path, '');
  assert.equal(module.routes[0].component, TrackingSettings);
  assert.equal(module.preRegisterCheck({ admin_access: true }), true);
  assert.equal(module.preRegisterCheck({ admin_access: false }), false);

  console.log('Directus admin UI tests passed.');
})().catch((error) => {
  console.error(error);
  process.exit(1);
});
