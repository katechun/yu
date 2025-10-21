import { createApp } from 'vue'
import { createPinia } from 'pinia'
import Antd from 'ant-design-vue'
import 'ant-design-vue/dist/reset.css'
import './styles/tailwind.css'

import App from './app/App.vue'
import { router } from './router'
import { i18n } from './plugins/i18n'
import { ensureEnv } from './lib/env'

ensureEnv()

const app = createApp(App)
app.use(createPinia())
app.use(router)
app.use(i18n)
app.use(Antd)

app.mount('#app')
