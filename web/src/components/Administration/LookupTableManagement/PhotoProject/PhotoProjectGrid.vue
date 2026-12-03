<template>
  <div>
    <v-breadcrumbs
      :items="[{ title: 'Administration', to: '/admin', exact: true }, { title: 'Photo Projects' }]"
    ></v-breadcrumbs>

    <h1>Photo Projects</h1>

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
            :items="filteredItems"
            :headers="headers"
            :loading="loading"
            :search="search"
            @click:row="handleClick"
            :items-per-page-options="[10, 30, 100]"
            class="clickable-row mt-2"
          >
          </v-data-table>
        </v-card-text>
      </v-card>
    </div>

    <EditDialog
      v-model:dialog="editDialog"
      :item="selectedItem"
      @close="editDialog = false"
      @saved="load"
    />
  </div>
</template>

<script>
import catalogs from "../../../../controllers/catalogs"
import EditDialog from "./EditDialog.vue"
import AddDialog from "./AddDialog.vue"

export default {
  name: "PhotoProjectGrid",
  components: { EditDialog, AddDialog },
  data: () => ({
    loading: false,
    items: [],
    search: "",
    headers: [
      { title: "Name", key: "Name" },
      { title: "Permit", key: "Permit" },
      { title: "Section", key: "section.text" },
      { title: "Year", key: "Year" },
    ],
    editDialog: false,
    selectedItem: null,
  }),
  mounted() {
    this.load()
  },
  computed: {
    filteredItems() {
      if (!this.search) return this.items
      const q = this.search.toLowerCase()
      return this.items.filter((x) => x.Name && x.Name.toLowerCase().includes(q))
    },
  },
  methods: {
    async load() {
      this.loading = true
      try {
        const data = await catalogs.getPhotoProjects()
        this.items = (data && data.data) || []
      } catch (e) {
        console.error(e)
      } finally {
        this.loading = false
      }
    },
    handleClick(_event, { item }) {
      this.selectedItem = { ...item }
      this.editDialog = true
    },
  },
}
</script>
