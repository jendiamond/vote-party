<script setup>
// The hand-drawn gingerbread man: walks left to right, waddling and chewing.
// Head and body are separate images so the head can bob down onto the cookie.
import gingerHead from '../assets/ginger-head.png'
import gingerBody from '../assets/ginger-body.png'
</script>

<template>
  <div class="ginger-walk" aria-hidden="true">
    <div class="ginger-waddle">
      <img class="ginger-body" :src="gingerBody" alt="" />
      <img class="ginger-head" :src="gingerHead" alt="" />
    </div>
  </div>
</template>
