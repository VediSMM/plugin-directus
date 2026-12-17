import { TrackingSettings } from './TrackingSettings.mjs';
import messages from './messages.mjs';

export default {
  id: 'vedismm-settings',
  get name() {
    return messages(globalThis.document?.documentElement.lang).brand;
  },
  icon: 'link',
  routes: [{ path: '', component: TrackingSettings }],
  preRegisterCheck(user) {
    // Directus 11 resolves policies on the user. Directus 10 uses the role.
    return (user?.admin_access ?? user?.role?.admin_access) === true;
  },
};
