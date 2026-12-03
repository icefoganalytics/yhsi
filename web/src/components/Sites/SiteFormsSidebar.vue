<template>
  <v-navigation-drawer
    permanent
    color="#f1f1f1"
  >
    <v-list
      density="compact"
      nav
      class="mt-4"
    >
      <v-list-item
        v-for="section in sections"
        :key="section.name"
        link
        nav
        :prepend-icon="section.icon"
        :title="section.name"
        :to="section.to"
        :active="section.to.endsWith($route.hash || '#none')"
      />
    </v-list>
  </v-navigation-drawer>
</template>

<script>
export default {
  name: "SiteFormsSidebar",
  props: {
    siteId: {
      type: [Number, String],
      required: true,
    },
  },
  computed: {
    sections() {
      const doEdit = this.$route.path.includes("/edit") ? "/edit" : ""

      return [
        {
          name: "Summary",
          icon: "mdi-note-text-outline",
          to: `/sites/${this.siteId}${doEdit}#summary`,
        },
        {
          name: "Location",
          icon: "mdi-map-check",
          to: `/sites/${this.siteId}${doEdit}#location`,
        },
        {
          name: "Dates & Condition",
          icon: "mdi-calendar-range",
          to: `/sites/${this.siteId}${doEdit}#dates-and-condition`,
        },
        {
          name: "Themes & Function",
          icon: "mdi-shape",
          to: `/sites/${this.siteId}${doEdit}#themes-and-function`,
        },
        {
          name: "Associations",
          icon: "mdi-account-group",
          to: `/sites/${this.siteId}${doEdit}#associations`,
        },
        {
          name: "Legal & Zoning",
          icon: "mdi-script-text-outline",
          to: `/sites/${this.siteId}${doEdit}#legal-and-zoning`,
        },
        {
          name: "Management",
          icon: "mdi-hammer-wrench",
          to: `/sites/${this.siteId}${doEdit}#management`,
        },
        {
          name: "Description",
          icon: "mdi-alphabetical",
          to: `/sites/${this.siteId}${doEdit}#description`,
        },
      ]
    },
  },
}
</script>
