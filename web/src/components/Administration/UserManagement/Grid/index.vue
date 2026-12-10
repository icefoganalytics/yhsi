<template>
  <div class="">
    <!-- <v-btn color="secondary" class="float-right mb-0 mt-2 pl-2" to="/admin" exact style="height: auto; font-size: .8rem; padding: 6px 10px;"
      ><v-icon class="mr-2" small>mdi-arrow-left</v-icon> Back to Administration</v-btn
    > -->
    <v-breadcrumbs
      :items="[{ title: 'Adminstration', to: '/admin', exact: true }, { title: 'User Management' }]"
    ></v-breadcrumbs>

    <h1>User Management</h1>

    <div class="mt-2">
      <v-card class="default px-3 py-3">
        <v-card-text>
          <v-row>
            <v-col
              cols="8"
              class="d-flex"
            >
              <v-text-field
                prepend-inner-icon="mdi-magnify"
                bg-color="white"
                variant="outlined"
                density="compact"
                label="Search"
                v-model="search"
                hide-details
              ></v-text-field>
            </v-col>
            <v-col
              cols="4"
              class="d-flex"
            >
              <v-select
                chips
                multiple
                :items="filterOptions"
                v-model="selectedFilter"
                label="Status filter"
                density="compact"
                variant="outlined"
                bg-color="white"
                hide-details
              ></v-select>
            </v-col>
            <v-spacer></v-spacer>
            <v-col cols="auto"> </v-col>
          </v-row>

          <v-data-table
            :items="filteredData"
            :headers="headers"
            :loading="loading"
            :search="search"
            @click:row="handleClick"
            :items-per-page-options="[10, 30, 100]"
            class="clickable-row"
          >
          </v-data-table
        ></v-card-text>
      </v-card>
    </div>
    <notifications ref="notifier"></notifications>
  </div>
</template>

<script>
import Notifications from "../../../Notifications.vue"
import usersApi from "@/api/users-api"
import { MAX_PER_PAGE } from "@/api/base-api"

// Matches the "yyyy-MM-dd @ h:mmAM" format the user list has always shown, in local time.
function formatLastLoginDate(value) {
  if (!value) return ""

  const date = new Date(value)
  const month = String(date.getMonth() + 1).padStart(2, "0")
  const day = String(date.getDate()).padStart(2, "0")
  const hours = date.getHours() % 12 || 12
  const minutes = String(date.getMinutes()).padStart(2, "0")
  const meridiem = date.getHours() < 12 ? "AM" : "PM"
  return `${date.getFullYear()}-${month}-${day} @ ${hours}:${minutes}${meridiem}`
}

export default {
  components: { Notifications },
  name: "usersgrid",
  data: () => ({
    loading: false,
    users: [],
    search: "",
    options: {},
    totalLength: 0,
    headers: [
      { title: "Email", key: "email" },
      { title: "First Name", key: "firstName" },
      { title: "Last Name", key: "lastName" },
      { title: "Status", key: "status" },
      {
        title: "Last Login",
        key: "lastLoginDate",
        value: (user) => formatLastLoginDate(user.lastLoginDate),
      },
    ],
    page: 1,
    pageCount: 0,
    iteamsPerPage: 10,
    selectedFilter: ["Active"],
    filterOptions: ["Active", "Expired", "Inactive", "Pending"],
  }),
  async mounted() {
    this.loading = true
    try {
      const { users } = await usersApi.list({ perPage: MAX_PER_PAGE })
      this.users = users
    } catch (error) {
      console.error(error)
      this.$router.push("/admin")
    } finally {
      this.loading = false
    }
  },
  methods: {
    handleClick(_event, { item: value }) {
      //Redirects the user to the edit user form
      this.$router.push(`/admin/users/${value.id}`)
    },
  },
  computed: {
    filteredData() {
      if (this.selectedFilter.length == 0) return this.users

      let data = []

      for (let usr of this.users) {
        if (this.selectedFilter.indexOf(usr.status) >= 0) {
          data.push(usr)
        }
      }

      return data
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
