<template>
  <div>
    <v-breadcrumbs
      :items="[{ title: 'Administration', to: '/admin', exact: true }, { title: 'Community' }]"
    ></v-breadcrumbs>

    <h1>Community</h1>

    <div class="mt-2">
      <v-card class="default px-3 py-3">
        <v-card-text>
          <div class="d-flex mb-6">
            <v-text-field
              prepend-inner-icon="mdi-magnify"
              bg-color="white"
              variant="outlined"
              density="compact"
              label="Search"
              v-model="search"
              hide-details
              class="mr-5"
            />
            <AddDialog @saved="load" />
          </div>

          <v-data-table
            :items="communities"
            :headers="headers"
            :loading="loading"
            :search="search"
            @click:row="handleClick"
            :items-per-page-options="[10, 30, 100]"
            class="clickable-row"
          ></v-data-table>
        </v-card-text>
      </v-card>
    </div>

    <EditDialog
      v-model:dialog="editDialog"
      :data="displayCommunity"
      @closeEditDialog="editDialog = false"
      @saved="load"
    />
  </div>
</template>

<script>
import catalogs from "../../../../controllers/catalogs"
import EditDialog from "./EditDialog.vue"
import AddDialog from "./AddDialog.vue"

export default {
  name: "communitygrid",
  components: { EditDialog, AddDialog },
  data: () => ({
    loading: false,
    communities: [],
    search: "",
    headers: [
      { title: "Name", key: "Name" },
      { title: "Name (French)", key: "FR_Name" },
    ],
    displayCommunity: {},
    editDialog: false,
  }),
  mounted() {
    this.load()
  },
  methods: {
    async load() {
      this.loading = true
      try {
        const data = await catalogs.getCommunities(0, 1000, "", "Name", "asc")
        this.communities = data || []
      } catch (e) {
        console.error(e)
      } finally {
        this.loading = false
      }
    },
    handleClick(value) {
      this.displayCommunity = value
      this.editDialog = true
    },
  },
}
</script>
