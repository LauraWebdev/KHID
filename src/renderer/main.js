import { createApp } from 'vue';
import App from './App.vue';

import './assets/reset.scss';
import '@fontsource-variable/inter';
import './assets/colors.scss';
import './assets/app.scss';
import './assets/buttons.scss';
import tooltip from '@/directives/tooltip';

createApp(App).directive('tooltip', tooltip).mount('#app');
