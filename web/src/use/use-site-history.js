import { reactive, toRefs } from "vue"

// Sites opened during this page session, newest first; shown by components/HistorySidebar.vue.
const state = reactive({
  siteHistory: [],
})

function addSiteHistory(site) {
  if (state.siteHistory.some((entry) => entry.id == site.id)) return

  state.siteHistory.unshift(site)
}

export function useSiteHistory() {
  return {
    ...toRefs(state),
    addSiteHistory,
  }
}

export default useSiteHistory
