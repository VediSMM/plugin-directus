import { TrackingSettings } from './TrackingSettings.mjs';

export default {
  id: 'vedismm-settings',
  name: 'VediSMM',
  icon: 'link',
  routes: [{ path: '', component: TrackingSettings }],
  preRegisterCheck(user) {
    return user?.admin_access === true;
  },
};
