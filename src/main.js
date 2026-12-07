import { createApp } from 'vue'
import { createRouter, createWebHashHistory } from 'vue-router'
import App from './App.vue'
import Home from './views/Home.vue'
import Enter from './views/Enter.vue'
import Vote from './views/Vote.vue'
import Results from './views/Results.vue'
import Admin from './views/Admin.vue'
import { init } from './store.js'
import './style.css'

// Hash routing (#/vote) works on any static host with no server config.
const router = createRouter({
  history: createWebHashHistory(),
  routes: [
    { path: '/', component: Home },
    { path: '/enter', component: Enter },
    { path: '/vote', component: Vote },
    { path: '/results', component: Results },
    { path: '/admin', component: Admin },
  ],
  scrollBehavior: () => ({ top: 0 }),
})

init()
createApp(App).use(router).mount('#app')
