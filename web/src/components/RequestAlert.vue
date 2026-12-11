<template>
  <v-snackbar
    v-model="alert"
    min-height="68"
    :timeout="timeout == 0 ? -1 : timeout"
    :color="type"
    variant="tonal"
  >
    <v-icon
      v-if="type == 'success'"
      color="success"
      class="mr-2"
      >mdi-checkbox-marked-circle</v-icon
    >
    <v-icon
      v-else
      color="warning"
      class="mr-2"
      >mdi-alert-circle</v-icon
    >
    {{ text }}

    <template v-slot:actions>
      <v-btn
        :color="type == 'success' ? 'success' : 'warning'"
        variant="text"
        @click="closeAlert()"
      >
        Close
      </v-btn>
    </template>
  </v-snackbar>
</template>

<script>
import { useSnack } from "@/use-legacy/use-snack"

export default {
  setup() {
    const { alert, text, type, timeout, close } = useSnack()
    return { alert, text, type, timeout, closeAlert: close }
  },
}
</script>
