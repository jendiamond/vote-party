import { createApp } from 'vue'
import { createRouter, createWebHashHistory } from 'vue-router'
import App from './App.vue'
import Parties from './views/Parties.vue'
import NewParty from './views/NewParty.vue'
import PartyLayout from './views/PartyLayout.vue'
import Home from './views/Home.vue'
import Enter from './views/Enter.vue'
import Vote from './views/Vote.vue'
import Results from './views/Results.vue'
import Admin from './views/Admin.vue'
import './style.css'

// Hash routing (#/p/abc/vote) works on any static host with no server config.
const router = createRouter({
  history: createWebHashHistory(),
  routes: [
    { path: '/', component: Parties },
    { path: '/new', component: NewParty },
    {
      path: '/p/:pid',
      component: PartyLayout,
      children: [
        { path: '', component: Home },
        { path: 'enter', component: Enter },
        { path: 'vote', component: Vote },
        { path: 'results', component: Results },
        { path: 'admin', component: Admin },
      ],
    },
    { path: '/:rest(.*)*', redirect: '/' },
  ],
  scrollBehavior: () => ({ top: 0 }),
})

createApp(App).use(router).mount('#app')
