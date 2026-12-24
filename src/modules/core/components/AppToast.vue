<script setup lang="ts">
import ToastMessageContent, { type AppToastMessage } from './ToastMessageContent.vue'

/** The app's notifications. Their time only stops under the pointer if there are handlers. */
function pauseOnHover() {}
</script>

<template>
  <Toast position="bottom-right" @mouse-enter="pauseOnHover" @mouse-leave="pauseOnHover">
    <template #message="{ message }">
      <ToastMessageContent :message="message as AppToastMessage" />
    </template>
  </Toast>
</template>
