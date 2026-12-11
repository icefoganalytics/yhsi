<template>
  <div>
    <v-breadcrumbs
      :items="[{ title: 'Home', to: '/', exact: true }, { title: 'Photo Batches' }]"
    ></v-breadcrumbs>

    <h1>Photo Batches</h1>

    <div class="mt-2">
      <v-card class="default">
        <v-card-text>
          <div class="d-flex mb-6">
            <v-text-field
              prepend-inner-icon="mdi-magnify"
              bg-color="white"
              variant="outlined"
              density="compact"
              hide-details
              label="Search"
              v-model="search"
              class="mr-5"
              v-on:update:model-value="searchChange()"
            ></v-text-field>

            <v-menu
              transition="slide-y-transition"
              location="bottom"
              :close-on-content-click="false"
            >
              <template v-slot:activator="{ props }">
                <v-btn
                  color="transparent"
                  class="text-black my-0 mr-2"
                  style="height: 40px"
                  v-bind="props"
                >
                  <v-icon class="text-black mr-1">mdi-filter</v-icon>
                  Filter
                  <v-icon class="text-black">mdi-chevron-right</v-icon>
                </v-btn>
              </template>
              <v-list>
                <v-list-item
                  v-for="(item, i) in filterOptions"
                  :key="i"
                  link
                >
                  <v-text-field
                    clearable
                    v-model="item.value"
                    :label="item.name"
                  ></v-text-field>
                </v-list-item>
              </v-list>
            </v-menu>

            <v-btn
              color="primary"
              class="my-0 mr-2"
              style="height: 40px"
              @click="openDialog"
            >
              Add Batch
            </v-btn>
            <PhotoBatchCreateDialog
              ref="photoBatchCreateDialog"
              @created="handleCreatedPhotoBatch"
            />
          </div>

          <v-data-table-server
            :items="filteredData"
            :headers="headers"
            :loading="loading"
            :items-length="totalLength"
            :items-per-page-options="[50, 100]"
            class="clickable-row"
            @update:options="updateOptions"
            @click:row="handleClick"
          ></v-data-table-server>
        </v-card-text>
      </v-card>
    </div>
  </div>
</template>

<script>
import _ from "lodash"

import axios from "axios"
import { PHOTO_BATCH_URL } from "../../../urls"
import PhotoBatchCreateDialog from "./PhotoBatchCreateDialog.vue"

import { useCurrentUser } from "@/use-legacy/use-current-user"
import { usePhotosUiState } from "@/use-legacy/use-photos-ui-state"
import { useSnack } from "@/use-legacy/use-snack"

export default {
  name: "photobatchgrid",
  components: { PhotoBatchCreateDialog },
  setup() {
    const { currentUserId, checkAuthentication } = useCurrentUser()
    const { batchId } = usePhotosUiState()
    const { notify } = useSnack()
    return { currentUserId, checkAuthentication, batchId, notify }
  },
  data: () => ({
    route: "",
    loading: false,
    batches: [],
    search: "",
    headers: [
      { title: "Batch Name", key: "name" },
      { title: "User", key: "userName" },
      { title: "Uploaded", key: "dateCreated" },
      { title: "PhotoCount", key: "photoCount" },
    ],
    //table options
    page: 0,
    pageCount: 6,
    totalLength: 0,
    options: { page: 1, itemsPerPage: 10, sortBy: [], sortDesc: [] },
    filterOptions: [{ name: "User", value: "" }],
  }),
  mounted() {
    this.checkAuthentication()
  },
  methods: {
    searchChange: _.debounce(function () {
      this.getDataFromApi()
    }, 400),
    updateOptions({ page, itemsPerPage, sortBy }) {
      this.options = {
        page,
        itemsPerPage,
        sortBy: sortBy.map((s) => s.key),
        sortDesc: sortBy.map((s) => s.order === "desc"),
      }
      this.getDataFromApi()
    },
    async handleClick(_event, { item }) {
      this.batchId = item.batchId
      this.$router.push(`/photobatches/attributes`)
    },
    async handleCreatedPhotoBatch(batchId) {
      this.batchId = batchId
      await this.getDataFromApi()
      this.$refs.photoBatchCreateDialog.closeDialog()
    },
    async getDataFromApi() {
      this.loading = true

      let body = _.clone(this.options)
      body.query = [
        { field: "name", operator: "contains", value: this.search },
        { field: "photobatch.userid", operator: "contains", value: this.search },
      ]

      axios
        .post(`${PHOTO_BATCH_URL}/search`, body)
        .then((resp) => {
          this.batches = resp.data.data
          this.batches = this.batches.map((x) => {
            x.dateCreated = this.formatDate(x.dateCreated)
            return x
          })
          this.totalLength = resp.data.meta.item_count
        })
        .catch((err) => console.error("Error in getDataFromApi: " + err))
        .finally(() => {
          this.loading = false
        })
    },
    openDialog() {
      this.$refs.photoBatchCreateDialog.openDialog()
    },
    formatDate(date) {
      if (!date) return null
      return date.substr(0, 10)
    },
    saveDialog(batchName) {
      let body = { name: batchName, userId: this.currentUserId }
      axios
        .post(`${PHOTO_BATCH_URL}`, body)
        .then((resp) => {
          this.batchId = resp.data.data[0].id
          this.$router.push(`/photobatches/attributes`)
          this.notify("Batch added", { type: "success", timeout: 5000 })
        })
        .catch((err) => {
          this.notify(err, { type: "warning", timeout: 5000 })
        })
    },
  },
  computed: {
    filteredData() {
      if (this.filterOptions) {
        let filters = JSON.parse(JSON.stringify(this.filterOptions))
        let data = JSON.parse(JSON.stringify(this.batches))

        data =
          filters[0].value == null || filters[0].value == ""
            ? data
            : data.filter((x) =>
                x.userName
                  ? x.userName.toLowerCase().includes(filters[0].value.toLowerCase())
                  : false
              )
        return data
      } else {
        return this.batches
      }
    },
  },
}
</script>
