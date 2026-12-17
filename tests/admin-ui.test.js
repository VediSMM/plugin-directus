const { JSDOM } = require('jsdom');
const { assert } = require('./helpers');

const dom = new JSDOM('<!doctype html><html><body></body></html>');
global.window = dom.window;
global.document = dom.window.document;
global.Node = dom.window.Node;
global.SVGElement = dom.window.SVGElement;
global.Element = dom.window.Element;

(async () => {
  const { mount, flushPromises } = require('@vue/test-utils');
  const { h } = require('vue');
  const { TrackingSettings, normalize } = await import('../src/module/TrackingSettings.mjs');
  const module = (await import('../src/module/index.mjs')).default;
  assert.deepEqual(normalize({ shortenLinks: 'true', addSource: 1 }), { shortenLinks: false, addSource: false });

  const components = {
    'private-view': { props: ['title'], render() { return h('main', [this.title, this.$slots.default()]); } },
    'v-checkbox': {
      props: ['label', 'modelValue'],
      emits: ['update:modelValue'],
      render() {
        return h('label', [h('input', {
          ...this.$attrs, type: 'checkbox', checked: this.modelValue,
          onChange: (event) => this.$emit('update:modelValue', event.target.checked),
        }), this.label]);
      },
    },
    'v-button': { render() { return h('button', this.$slots.default()); } },
  };
  const render = async (props) => {
    const wrapper = mount(TrackingSettings, { global: { components }, props });
    await flushPromises();
    return wrapper;
  };
  for (const lang of ['en-US', 'ru-RU']) {
    document.documentElement.lang = lang;
    const ru = lang === 'ru-RU';
    assert.equal(module.name, ru ? 'ВедиSMM' : 'VediSMM');
    let saved;
    const wrapper = await render({
      loadSettings: async () => ({ shortenLinks: true, addSource: true, tokenConfigured: true }),
      saveSettings: async (value) => { saved = value; },
    });
    assert.match(wrapper.text(), ru ? /ВедиSMM/ : /VediSMM/);
    assert.doesNotMatch(wrapper.text(), ru ? /VediSMM|Shorten links/ : /ВедиSMM|Сокращать ссылки/);
    assert.match(wrapper.text(), /utm_source.*utm_term/);
    const [button, ...inputs] = wrapper.findAll('input[type="checkbox"]');
    assert.equal(button.element.checked, false);
    await button.setValue(true);
    assert.equal(inputs.length, 2);
    assert.equal(inputs[0].element.checked, true);
    assert.equal(inputs[1].element.checked, true);
    assert.equal(inputs[1].element.disabled, false);
    assert.ok(inputs[0].attributes('aria-describedby'));
    await inputs[0].setValue(false);
    assert.equal(inputs[1].element.checked, false);
    assert.equal(inputs[1].element.disabled, true);
    await wrapper.find('form').trigger('submit');
    await flushPromises();
    assert.deepEqual(saved, { shortenLinks: false, addSource: false, vkMessageButton: true });
    assert.match(wrapper.text(), ru ? /Настройки сохранены/ : /Settings saved/);
    await inputs[0].setValue(true);
    assert.doesNotMatch(wrapper.text(), /Настройки сохранены|Settings saved/);
  }

  const calls = [];
  const native = mount(module.routes[0].component, {
    global: {
      components,
      provide: {
        stores: { useUserStore: () => ({ language: 'en-US' }) },
        api: {
          get: async (path) => {
            calls.push(['GET', path]);
            return { data: { shortenLinks: true, addSource: true, tokenConfigured: true } };
          },
          put: async (path, body) => { calls.push(['PUT', path, body]); },
        },
      },
    },
  });
  await flushPromises();
  assert.match(native.text(), /Shorten links/);
  await native.get('form').trigger('submit');
  await flushPromises();
  assert.deepEqual(calls, [
    ['GET', '/vedismm/settings'],
    ['PUT', '/vedismm/settings', { shortenLinks: true, addSource: true }],
  ]);

  let loads = 0;
  const failed = await render({
    loadSettings: async () => {
      if (!loads++) throw new Error('sensitive');
      return { shortenLinks: false, addSource: false, tokenConfigured: false };
    },
    saveSettings: async () => { throw new Error('sensitive'); },
  });
  assert.match(failed.get('[role="alert"]').text(), /Не удалось загрузить/);
  assert.ok(failed.findAll('input').every((input) => input.element.disabled));
  await failed.get('button').trigger('click');
  await flushPromises();
  assert.match(failed.text(), /VEDISMM_API_TOKEN/);
  await failed.get('form').trigger('submit');
  await flushPromises();
  assert.match(failed.get('[role="alert"]').text(), /Не удалось сохранить/);
  assert.doesNotMatch(failed.text(), /sensitive/);

  assert.equal(module.id, 'vedismm-settings');
  assert.equal(module.routes[0].path, '');
  assert.equal(module.routes[0].component, TrackingSettings);
  assert.equal(module.preRegisterCheck({ admin_access: true }), true);
  assert.equal(module.preRegisterCheck({ admin_access: false }), false);
  assert.equal(module.preRegisterCheck({ role: { admin_access: true } }), true);
  assert.equal(module.preRegisterCheck({ admin_access: false, role: { admin_access: true } }), false);
  console.log('Directus admin UI tests passed.');
})().catch((error) => {
  console.error(error);
  process.exit(1);
});
