<template>
  <v-data-table-server
    :items="filteredData"
    :headers="headers"
    :loading="loading"
    :search="search"
    v-model:items-per-page="options.itemsPerPage"
    :items-length="totalLength"
    @update:options="updateOptions"
    @click:row="handleClick"
    :items-per-page-options="[10, 30, 50, 100]"
  >
    <template #item.actions="{ item }">
      <ActionDialog
        :mode="'edit'"
        :type="'grid'"
        :dataToEdit="{ item }"
        @gridActionEdited="editAction"
      />
    </template>
    <template #item.ActionCompleteDate="{ item }">
      {{ formatDate(item.ActionCompleteDate) }}
    </template>
  </v-data-table-server>
</template>

<script>
import ActionDialog from "../Dialogs/ActionDialog.vue"
import interpretiveSites from "../../../controllers/interpretive-sites"
import { useInterpretiveSitesUiState } from "@/use-legacy/use-interpretive-sites-ui-state"

export default {
  name: "actionGrid",
  components: { ActionDialog },
  setup() {
    const {
      actionTableOptions,
      actionSearch: search,
      selectedActionFilters: selectedFilters,
    } = useInterpretiveSitesUiState()
    return { actionTableOptions, search, selectedFilters }
  },
  data: () => ({
    loading: false,
    list: [],
    headers: [
      { title: "Action Required", key: "ActionDesc" },
      { title: "To be Completed by", key: "CompletedBy" },
      { title: "Priority", key: "Priority" },
      { title: "Completed date", key: "ActionCompleteDate" },
      { title: "Completion Notes", key: "CompletionDesc" },
      { title: "", key: "actions" },
    ],
    filterOptions: [
      { text: "Action Required", value: "", dataAccess: "ActionDesc" },
      { text: "To be Completed by", value: "", dataAccess: "CompletedBy" },
      { text: "Priority", value: "", dataAccess: "Priority" },
      { text: "Completed date", value: "", dataAccess: "ActionCompleteDate" },
      { text: "Completion Notes", value: "", dataAccess: "CompletionDesc" },
    ],
    //table options
    options: { page: 1, itemsPerPage: 50, sortBy: [] },
    totalLength: 100,
  }),
  methods: {
    editAction() {
      this.$router.go()
    },
    newAction() {},
    updateOptions(options) {
      this.options = options
      this.getDataFromApi()
    },
    handleClick() {
      //Redirects the user to the edit user form
      // this.$router.push({
      // 	name: 'ownerView',
      // 	params: { name: value.OwnerName, id: value.id },
      // });
    },
    async getDataFromApi() {
      this.loading = true
      let { page, itemsPerPage, sortBy } = this.options
      const sort = sortBy[0]
      page = page > 0 ? page - 1 : 0
      itemsPerPage = itemsPerPage === undefined ? 10 : itemsPerPage
      let textToMatch = this.search

      const prefilters = {}
      this.filterOptions.map((x) => {
        prefilters[x.dataAccess] = x.value
      })
      let data = await interpretiveSites.getActions(
        textToMatch,
        prefilters.ToBeCompleteDate,
        prefilters.ActionCompleteDate,
        prefilters.CompletionDesc,
        prefilters.Priority,
        prefilters.CreatedBy,
        prefilters.CreatedDate,
        prefilters.CompletedBy,
        sort ? sort.key : undefined,
        sort && sort.order === "desc" ? "desc" : "asc",
        page,
        itemsPerPage
      )

      this.list = data.body.map((x) => {
        if (x.ToBeCompleteDate) x.ToBeCompleteDate = x.ToBeCompleteDate.split("T")[0]
        if (x.CreatedDate) x.CreatedDate = x.CreatedDate.split("T")[0]
        if (x.ActionCompleteDate) x.ActionCompleteDate = x.ActionCompleteDate.split("T")[0]
        return x
      })
      this.totalLength = data.count
      this.actionTableOptions = this.options
      this.loading = false
    },
    formatDate(date) {
      if (!date) return ""
      return date.split("T")[0]
    },
  },
  computed: {
    filteredData() {
      // returns a filtered users array depending on the selected filters
      return this.list
    },
  },
  watch: {
    /* eslint-disable */
    selectedFilters: {
      handler(newv) {
        this.filterOptions = newv
        this.getDataFromApi()
      },
      deep: true,
    } /* eslint-enable */,
  },
}
</script>
