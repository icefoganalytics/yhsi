<template>
  <div>
    <v-breadcrumbs
      :items="[{ title: 'Home', to: '/', exact: true }, { title: 'People' }]"
    ></v-breadcrumbs>

    <h1>People</h1>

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
              @keyup.enter="searchChange()"
              v-on:update:model-value="searchChange()"
            />
            <v-btn
              color="primary"
              class="my-0 mr-2"
              style="height: 40px"
              @click="addNewPerson"
            >
              Add Person
            </v-btn>
            <v-btn
              color="info"
              class="my-0 mr-2"
              style="height: 40px"
              @click="downloadPdf"
              :loading="loadingPdf"
              title="Print"
            >
              <v-icon>mdi-printer</v-icon>
            </v-btn>
            <v-btn
              v-if="!loading"
              color="info"
              class="my-0"
              style="height: 40px"
              :disabled="peopleData.length === 0"
              title="Export CSV"
              @click="exportCsv"
            >
              <v-icon>mdi-export</v-icon>
            </v-btn>
            <v-btn
              color="info"
              class="my-0"
              style="height: 40px"
              disabled
              v-else
              title="Export CSV"
            >
              <v-icon>mdi-export</v-icon>
            </v-btn>
          </div>

          <v-data-table
            :items="people"
            :headers="headers"
            :loading="loading"
            :search="search"
            @update:options="updateOptions"
            @click:row="handleClick"
            :items-per-page-options="[10, 30, 50, 100]"
            class="clickable-row"
          >
            <template v-slot:item.BirthYear="{ item }">
              <span>{{ item.BirthYear ? item.BirthYear : "n/a" }}</span>
            </template>
            <template v-slot:item.DeathYear="{ item }">
              <span>{{ item.DeathYear ? item.DeathYear : "n/a" }}</span>
            </template>
          </v-data-table>
        </v-card-text>
      </v-card>
    </div>
  </div>
</template>

<script>
import _ from "lodash"
import { downloadCsv } from "@/utils/csv"
import people from "@/controllers/people"

export default {
  name: "PeoplePage",
  data: () => ({
    loading: false,
    people: [],
    search: "",
    options: {},
    headers: [
      { title: "Given Name", key: "GivenName" },
      { title: "Surname", key: "Surname" },
      { title: "Birth Year", key: "BirthYear" },
      { title: "Death Year", key: "DeathYear" },
    ],
    peopleData: [],
    loadingPdf: false,
  }),
  mounted() {
    this.getDataFromApi()
  },
  methods: {
    exportCsv() {
      downloadCsv(this.peopleData)
    },
    searchChange: _.debounce(function () {
      this.getDataFromApi()
    }, 400),
    updateOptions({ sortBy }) {
      this.options = {
        sortBy: sortBy.map((s) => s.key),
        sortDesc: sortBy.map((s) => s.order === "desc"),
      }
    },
    handleClick(_event, { item }) {
      this.$router.push({
        name: "personView",
        params: { id: item.PersonID },
      })
    },
    async getDataFromApi() {
      this.loading = true
      const { sortBy, sortDesc } = this.options
      this.peopleData = await people.getExport(
        this.search,
        sortBy && sortBy[0] ? sortBy[0] : "GivenName",
        sortDesc && sortDesc[0] ? "desc" : "asc"
      )
      this.people = this.peopleData || []
      this.loading = false
    },
    async downloadPdf() {
      this.loadingPdf = true
      const { sortBy, sortDesc } = this.options
      const res = await people.getGridPdf(
        this.search,
        sortBy && sortBy[0] ? sortBy[0] : "GivenName",
        sortDesc && sortDesc[0] ? "desc" : "asc"
      )
      const blob = new Blob([res], { type: "application/octetstream" })
      const url = window.URL || window.webkitURL
      const link = url.createObjectURL(blob)
      const a = document.createElement("a")
      a.setAttribute("download", "People.pdf")
      a.setAttribute("href", link)
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)
      this.loadingPdf = false
    },
    addNewPerson() {
      this.$router.push({ name: "personAddView" })
    },
  },
  watch: {
    options: {
      handler() {
        this.getDataFromApi()
      },
      deep: true,
    },
  },
}
</script>
