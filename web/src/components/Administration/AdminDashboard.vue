<template>
  <div>
    <v-breadcrumbs :items="[{ title: 'Adminstration', to: '/admin', exact: true }]"></v-breadcrumbs>
    <h1>Administration</h1>
    <v-row>
      <v-col cols="6">
        <v-card elevation="1">
          <v-toolbar
            color="grey"
            flat
          >
            <v-toolbar-title>Administration</v-toolbar-title>

            <v-spacer></v-spacer>
          </v-toolbar>
          <v-list class="pb-0 pt-0">
            <v-list-item
              prepend-icon="mdi-account-group"
              @click="goTo('/admin/users')"
            >
              <v-list-item-title>User Management</v-list-item-title>
            </v-list-item>
          </v-list>
        </v-card>
      </v-col>
      <v-col cols="6">
        <v-card elevation="1">
          <v-toolbar
            color="grey"
            flat
          >
            <v-toolbar-title>Look-up Table Managment</v-toolbar-title>

            <v-spacer></v-spacer>
          </v-toolbar>
          <v-list class="pb-0 pt-0">
            <v-list-item
              v-for="(item, i) in items"
              :key="i"
              :prepend-icon="item.icon"
              @click="goTo(item.url)"
            >
              <v-list-item-title>{{ item.text }}</v-list-item-title>
            </v-list-item>
          </v-list>
        </v-card>
      </v-col>
    </v-row>
  </div>
</template>

<script>
export default {
  data: () => ({
    items: [
      {
        icon: "mdi-ferry",
        text: "Boats - Vessel Type",
        url: "/admin/vessel_types",
      },
      {
        icon: "mdi-wrench",
        text: "Burials - Occupations",
        url: "/admin/occupations",
      },
      {
        icon: "mdi-wallet-membership",
        text: "Burials - Memberships",
        url: "/admin/memberships",
      },
      {
        icon: "mdi-database",
        text: "Burials - Cemeteries",
        url: "/admin/cemeteries",
      },
      {
        icon: "mdi-shape",
        text: "Burials - Religions",
        url: "/admin/religions",
      },
      {
        icon: "mdi-bug",
        text: "Burials - Causes",
        url: "/admin/causes",
      },
      {
        icon: "mdi-wallet-membership",
        text: "Interpretive Sites - Categories",
        url: "/admin/categories",
      },
      {
        icon: "mdi-database",
        text: "Interpretive Sites - Asset types",
        url: "/admin/asset-types",
      },
      {
        icon: "mdi-database",
        text: "Interpretive Sites - Routes",
        url: "/admin/routes",
      },
      {
        icon: "mdi-database",
        text: "Interpretive Sites - Owners ",
        url: "/admin/maintainers",
      },
      {
        icon: "mdi-camera",
        text: "Photos - Owner",
        url: "/admin/photo-owner",
      },
      {
        icon: "mdi-map-marker-multiple",
        text: "Community",
        url: "/admin/community",
      },
      {
        icon: "mdi-account-group",
        text: "First Nations",
        url: "/admin/first-nations",
      },
      {
        icon: "mdi-run",
        text: "Contributing Resources",
        url: "",
      },
      {
        icon: "mdi-map",
        text: "Place Type",
        url: "/admin/placetype",
      },
    ],
    model: 1,
  }),
  methods: {
    goTo(url) {
      if (url == "") return
      this.$router.push(url)
    },
  },
}
</script>
