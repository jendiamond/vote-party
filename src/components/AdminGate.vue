<script setup>
import { ref } from 'vue'
import { admin } from '../store.js'

const pin = ref('')
const error = ref('')
function tryUnlock() {
  error.value = admin.unlock(pin.value) ? '' : 'Wrong PIN'
  pin.value = ''
}
</script>

<template>
  <slot v-if="admin.unlocked" />
  <form v-else class="card form narrow" @submit.prevent="tryUnlock">
    <label>
      Admin PIN
      <input v-model="pin" type="password" inputmode="numeric" autocomplete="off" autofocus />
    </label>
    <button class="btn primary">Unlock</button>
    <p v-if="error" class="banner error">{{ error }}</p>
  </form>
</template>
