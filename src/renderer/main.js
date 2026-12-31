import { createApp } from 'vue';
import App from './App.vue';

import './assets/reset.scss';
import '@fontsource-variable/manrope';
import 'remixicon/fonts/remixicon.css';
import './assets/colors.scss';
import './assets/app.scss';
import './assets/buttons.scss';
import router from '@/router';

createApp(App).use(router).mount('#app');
