<template>
  <v-select
    label="Community"
    :items="communities"
    :loading="loading"
    item-value="id"
    item-title="name"
    v-bind="$attrs"
    :readonly="!isEditing"
  >
    <template
      v-for="(_, slot) of $slots"
      v-slot:[slot]="scope"
    >
      <slot
        :name="slot"
        v-bind="scope"
      ></slot>
    </template>
  </v-select>
</template>

<script>
import { useCommunities } from "@/use-legacy/use-communities"

export default {
  name: "CommunitySelect",
  setup() {
    const { communities, loading, initialize } = useCommunities()
    return { communities, loading, initialize }
  },
  computed: {
    isEditing() {
      return this.$route.path.includes("/edit") || this.$route.path.includes("/create")
    },
  },
  mounted() {
    this.initialize()
  },
}
</script>

<style scoped></style>
