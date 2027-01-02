import { h, onMounted, ref, resolveComponent } from 'vue';
import { useApi, useStores } from '@directus/extensions-sdk';
import messages from './messages.mjs';
import logo from './logo.mjs';

export function normalize(value = {}) {
  const shortenLinks = value.shortenLinks === true;
  return {
    shortenLinks, addSource: shortenLinks && value.addSource === true,
    ...(value.vkMessageButton === true ? { vkMessageButton: true } : {}),
  };
}

export const TrackingSettings = {
  name: 'VediSMMTrackingSettings',
  props: {
    loadSettings: { type: Function, default: null },
    saveSettings: { type: Function, default: null },
  },
  setup(props) {
    const api = props.loadSettings && props.saveSettings ? null : useApi();
    const user = api && useStores().useUserStore();
    const load = props.loadSettings || (async () => (await api.get('/vedismm/settings')).data);
    const save = props.saveSettings || (async (value) => api.put('/vedismm/settings', value));
    const settings = ref(normalize());
    const configured = ref(false);
    const status = ref('loading');
    const PrivateView = resolveComponent('private-view');
    const Checkbox = resolveComponent('v-checkbox');
    const Button = resolveComponent('v-button');

    async function reload() {
      status.value = 'loading';
      try {
        const data = await load();
        settings.value = normalize(data);
        configured.value = data.tokenConfigured === true;
        status.value = '';
      } catch {
        status.value = 'loadError';
      }
    }
    onMounted(reload);

    const locked = () => ['loading', 'loadError', 'saving'].includes(status.value);
    function update(key, value) {
      if (locked()) return;
      settings.value = normalize({ ...settings.value, [key]: value });
      status.value = '';
    }
    async function submit(event) {
      event.preventDefault();
      if (locked()) return;
      status.value = 'saving';
      try {
        await save(normalize(settings.value));
        status.value = 'saved';
      } catch {
        status.value = 'saveError';
      }
    }

    const link = (path, title) => h('a', {
      href: 'https://vedismm.ru' + path, target: '_blank', rel: 'noopener noreferrer',
      style: { textDecoration: 'underline', textUnderlineOffset: '3px' },
    }, title);
    const field = (id, key, label, help, disabled) => h('div', [
      h(Checkbox, {
        id, label, modelValue: settings.value[key] === true, disabled: locked() || disabled,
        'onUpdate:modelValue': (value) => update(key, value),
        'aria-describedby': id + '-help',
      }),
      h('p', { id: id + '-help', style: { margin: '4px 0 0 32px' } }, help),
    ]);
    const row = { display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '14px' };

    return () => {
      const t = messages(user?.language || user?.currentUser?.language || document.documentElement.lang);
      const error = status.value === 'loadError' || status.value === 'saveError';
      return h(PrivateView, { title: t.brand }, {
        'title-outer:prepend': () => h('img', { src: logo, width: 36, height: 36, alt: '' }),
        default: () => h('section', {
          lang: t.lang,
          style: { padding: '12px var(--content-padding, 24px) 32px', maxWidth: '740px', overflowWrap: 'anywhere' },
        }, [
          h('form', {
            onSubmit: submit, 'aria-busy': ['loading', 'saving'].includes(status.value),
            style: { display: 'grid', gap: '22px' },
          }, [
            h('div', [
              h('h2', { class: 'type-title', style: { marginBottom: '6px' } }, t.title),
              h('p', t.intro),
            ]),
            !['loading', 'loadError'].includes(status.value) && h('p', [
              configured.value ? t.configured : t.missing, ' ', link('/app/api', t.token), ' · ', link('/app/audience', t.audience),
            ]),
            h('p', [link('/app/rss?edit=1', t.rss), ' ', t.rssHelp]),
            field('vedismm-vk-button', 'vkMessageButton', t.vkButton, t.vkHelp, false),
            field('vedismm-shorten-links', 'shortenLinks', t.shorten, t.shortenHelp, false),
            field('vedismm-add-source', 'addSource', t.source,
              settings.value.shortenLinks ? t.sourceHelp : t.disabledHelp, !settings.value.shortenLinks),
            h('div', { style: row }, [
              status.value === 'loadError'
                ? h(Button, { key: 'retry', type: 'button', onClick: reload }, () => t.retry)
                : h(Button, { key: 'save', type: 'submit', disabled: locked(), loading: status.value === 'saving' }, () => t.save),
              h('div', { role: error ? 'alert' : 'status', style: error ? { color: 'var(--theme--danger, var(--danger))' } : {} },
                t[status.value] || ''),
            ]),
          ]),
          h('nav', { style: { ...row, marginTop: '24px' } }, [
            link('/app/accounts', t.accounts), link('/app/calendar', t.calendar),
            link('/app/calendar/import', t.importCsv), link('/plugins#directus', t.guide),
          ]),
        ]),
      });
    };
  },
};

export default TrackingSettings;
