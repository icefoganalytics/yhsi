<template>
  <v-container fluid>
    <v-breadcrumbs
      :items="[
        { title: 'Home', to: '/', exact: true },
        { title: 'Burials', to: '/burials', exact: true },
        { title: 'New Burial', disabled: true },
      ]"
      divider=">"
      class="px-0"
    ></v-breadcrumbs>
    <h3>Create Burial</h3>
    <BurialCreateForm />
  </v-container>
</template>

<script>
import BurialCreateForm from "@/components/Burials/BurialCreateForm.vue"

export default {
  name: "BurialsNewPage",
  components: {
    BurialCreateForm,
  },
}
</script>
