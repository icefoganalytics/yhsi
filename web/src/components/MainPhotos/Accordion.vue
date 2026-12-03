<template>
  <div>
    <button
      @click="toggleAccordion()"
      class="flex items-center space-x-3"
      :aria-controls="`collapse${uid}`"
    >
      <v-icon
        class="chevron"
        :icon="isOpen ? 'mdi-chevron-up' : 'mdi-chevron-down'"
      />
      <slot name="title"></slot>
    </button>

    <v-divider />

    <div
      v-show="isOpen"
      :id="`collapse${uid}`"
    >
      <slot name="content" />
    </div>
  </div>
</template>

<script>
import { useId } from "vue"

export default {
  setup() {
    return { uid: useId() }
  },
  data() {
    return {
      isOpen: true,
    }
  },
  methods: {
    toggleAccordion() {
      this.isOpen = !this.isOpen
    },
  },
}
</script>

<style scoped>
.v-icon.v-icon.chevron {
  font-size: 36px;
}
</style>
