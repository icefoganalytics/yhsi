<template>
  <v-snackbar
    v-model="alert"
    :multi-line="true"
    :timeout="timeout == 0 ? -1 : timeout"
    :color="type"
    outline
    text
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

    <template v-slot:action="{ attrs }">
      <v-btn
        :color="type == 'success' ? 'success' : 'warning'"
        text
        v-bind="attrs"
        @click="closeAlert()"
      >
        Close
      </v-btn>
    </template>
  </v-snackbar>
</template>

<script>
import { useSnack } from "@/use/use-snack"

export default {
  setup() {
    const { alert, text, type, timeout, close } = useSnack()
    return { alert, text, type, timeout, closeAlert: close }
  },
}
</script>
