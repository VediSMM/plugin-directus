import { h, onMounted, ref } from 'vue';
import { useApi } from '@directus/extensions-sdk';

export function normalize(value = {}) {
  const shortenLinks = value.shortenLinks === true;
  return { shortenLinks, addSource: shortenLinks && value.addSource === true };
}

export const TrackingSettings = {
  name: 'VediSMMTrackingSettings',
  props: {
    loadSettings: { type: Function, default: null },
    saveSettings: { type: Function, default: null },
  },
  setup(props) {
    const api = props.loadSettings && props.saveSettings ? null : useApi();
    const load = props.loadSettings || (async () => (await api.get('/vedismm/settings')).data);
    const save = props.saveSettings || (async (value) => api.put('/vedismm/settings', value));
    const settings = ref(normalize());
    const status = ref('');

    onMounted(async () => { settings.value = normalize(await load()); });
    const setShorten = (event) => {
      const shortenLinks = event.target.checked === true;
      settings.value = { shortenLinks, addSource: shortenLinks && settings.value.addSource };
    };
    const setSource = (event) => {
      settings.value = { ...settings.value, addSource: settings.value.shortenLinks && event.target.checked === true };
    };
    const submit = async (event) => {
      event.preventDefault();
      const value = normalize(settings.value);
      await save(value);
      settings.value = value;
      status.value = 'Saved';
    };

    return () => h('main', {}, [
      h('h1', {}, 'VediSMM link tracking'),
      h('p', {}, [
        h('a', { href: 'https://vedismm.ru/app/accounts' }, 'Connected accounts'), ' · ',
        h('a', { href: 'https://vedismm.ru/app/calendar' }, 'Calendar'), ' · ',
        h('a', { href: 'https://vedismm.ru/app/calendar/import' }, 'Import CSV'),
      ]),
      h('form', { onSubmit: submit }, [
        h('label', { for: 'vedismm-shorten-links' }, [
          h('input', {
            id: 'vedismm-shorten-links', type: 'checkbox', checked: settings.value.shortenLinks,
            onChange: setShorten, 'aria-describedby': 'vedismm-shorten-help',
          }), ' Shorten links',
        ]),
        h('p', { id: 'vedismm-shorten-help' }, 'Create a separate short link for each target network.'),
        h('label', { for: 'vedismm-add-source' }, [
          h('input', {
            id: 'vedismm-add-source', type: 'checkbox', checked: settings.value.addSource,
            disabled: !settings.value.shortenLinks, onChange: setSource,
            'aria-describedby': 'vedismm-source-help-en vedismm-source-help-ru',
          }), ' Add network source',
        ]),
        h('p', { id: 'vedismm-source-help-en', lang: 'en' },
          'When non-empty utm_source is absent, VediSMM adds utm_source=<network> and preserves existing utm_term. '
          + 'When utm_source exists, VediSMM preserves it and replaces all existing utm_term values (or adds one) '
          + 'with exactly one utm_term=<network>. Other query parameters, encoded values, their order, and the fragment remain unchanged.'),
        h('p', { id: 'vedismm-source-help-ru', lang: 'ru' },
          'Если непустой utm_source отсутствует, ВедиSMM добавляет utm_source=<network> и сохраняет существующий utm_term. '
          + 'Если utm_source уже есть, ВедиSMM сохраняет его, а все значения utm_term заменяет (или добавляет одно) '
          + 'ровно одним utm_term=<network>. Остальные query-параметры, encoded values, их порядок и fragment остаются без изменений.'),
        h('button', { type: 'submit' }, 'Save'),
        h('output', { 'aria-live': 'polite' }, status.value),
      ]),
    ]);
  },
};

export default TrackingSettings;
