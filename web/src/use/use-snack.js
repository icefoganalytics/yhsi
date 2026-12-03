import { reactive, toRefs } from "vue"

// Global snackbar state rendered by components/RequestAlert.vue.
const state = reactive({
  alert: false,
  text: null,
  type: null,
  timeout: 0,
})

/**
 * @example
 * const { notify } = useSnack()
 * notify("Saved", { type: "success", timeout: 3000 })
 */
export function useSnack() {
  function notify(text, { type = "success", timeout = 3000 } = {}) {
    state.text = text
    state.type = type
    state.timeout = timeout
    state.alert = true
  }

  function close() {
    state.alert = false
  }

  return {
    ...toRefs(state),
    notify,
    close,
  }
}

export default useSnack
