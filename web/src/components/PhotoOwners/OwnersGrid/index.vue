<template>
  <div class="">
    <v-toolbar
      color="primary"
      flat
    >
      <v-btn color="primary">
        <v-icon>mdi-image-album</v-icon>
        <div class="ml-2">
          <v-toolbar-title> Photo Owners </v-toolbar-title>
        </div>
      </v-btn>
      <v-spacer></v-spacer>
      <div>
        <v-text-field
          density="compact"
          variant="solo-inverted"
          flat
          append-inner-icon="mdi-magnify"
          class="mx-4"
          hide-details
          label="Search"
          v-model="search"
        ></v-text-field>
      </div>
      <v-btn
        color="primary"
        @click="handleClickAdd({ id: owners.length + 1 })"
      >
        <v-icon class="mr-2">mdi-plus</v-icon>
        Add Photo Owner
      </v-btn>
    </v-toolbar>

    <v-container fluid>
      <v-row>
        <v-col cols="12">
          <h2>{{ owners.length }} Results</h2>
          <!-- value doesnt get modified by the search filter, this is due to the automated search that the vuetify datatable provides -->
        </v-col>
      </v-row>
      <v-divider
        inset
        class="mb-4"
      ></v-divider>
      <v-row>
        <v-col>
          <v-data-table
            :items="owners"
            :headers="headers"
            :loading="loading"
            :search="search"
          >
            <template v-slot:item.name="{ item }">
              <div
                @click="handleClickEdit(item)"
                class="hoverclicklink"
              >
                {{ item.name }}
              </div>
            </template>
          </v-data-table>
        </v-col>
      </v-row>
    </v-container>
  </div>
</template>

<script>
export default {
  name: "ownersgrid",
  data: () => ({
    loading: false,
    owners: [],
    search: "",
    totalLength: 0,
    headers: [
      { title: "Name", key: "name" },
      { title: "Contact", key: "contact" },
      { title: "Email", key: "email" },
      { title: "Telephone", key: "telephone" },
    ],
    page: 1,
    pageCount: 0,
    iteamsPerPage: 10,
  }),
  mounted() {
    this.getDataFromApi()
  },
  methods: {
    handleClickEdit(value) {
      //Redirects the user to the edit user form
      this.$router.push(`/photo-owners/edit/${value.id}`)
    },
    handleClickAdd() {
      //Redirects the user to the edit user form
      this.$router.push(`/photo-owners/add`)
    },
    removeItem(item) {
      //removes one element from the users array
      const index = this.owners.indexOf(item)
      if (index > -1) {
        this.owners.splice(index, 1)
      }
    },
    getDataFromApi() {
      this.loading = true
      this.owners = [
        {
          id: 1,
          name: "Name 1",
          contact: "Contact Name",
          email: "example@email.com",
          telephone: "1234567",
        },
        {
          id: 2,
          name: "Name 2",
          contact: "Contact Name",
          email: "example@email.com",
          telephone: "1234567",
        },
        {
          id: 3,
          name: "Name 3",
          contact: "Contact Name",
          email: "example@email.com",
          telephone: "1234567",
        },
        {
          id: 4,
          name: "Name 4",
          contact: "Contact Name",
          email: "example@email.com",
          telephone: "1234567",
        },
        {
          id: 5,
          name: "Name 5",
          contact: "Contact Name",
          email: "example@email.com",
          telephone: "1234567",
        },
      ]
      this.totalLength = this.owners.length
      this.loading = false
    },
  },
}
</script>

<style scoped>
.hoverclicklink:hover {
  color: #0097a9;
  text-decoration: underline;
  cursor: pointer;
}
</style>
