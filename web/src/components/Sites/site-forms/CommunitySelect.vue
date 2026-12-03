<template>
  <v-select
    label="Community"
    :items="communities"
    :loading="loading"
    item-value="id"
    item-text="name"
    v-bind="$attrs"
    v-on="$listeners"
    :readonly="!isEditing"
  >
    <template
      v-for="(_, slot) of $scopedSlots"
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
import { useCommunities } from "@/use/use-communities"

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
