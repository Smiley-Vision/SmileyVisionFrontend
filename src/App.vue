<script setup lang="ts">
import { RouterView } from 'vue-router'

import AppToast from './modules/core/components/AppToast.vue'
import Footer from './modules/core/components/Footer.vue'
import Navbar from './modules/core/components/Navbar.vue'
</script>

<template>
  <div class="grid min-h-screen grid-rows-[auto_1fr_auto]">
    <Navbar />

    <main class="flex flex-col">
      <RouterView />
    </main>

    <Footer />

    <AppToast />
  </div>
</template>
