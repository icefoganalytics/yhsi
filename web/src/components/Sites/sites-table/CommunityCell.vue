<template>
  <v-progress-circular
    v-if="loading"
    indeterminate
    size="20"
    width="2"
  />
  <span v-else>
    {{ communityName }}
  </span>
</template>

<script>
import { useCommunities } from "@/use-legacy/use-communities"

export default {
  name: "CommunityCell",
  components: {},
  props: {
    communityId: {
      type: Number,
      required: true,
    },
  },
  setup() {
    const { getById, loading } = useCommunities()
    return { getById, loading }
  },
  data: () => ({}),
  computed: {
    community() {
      return this.getById(this.communityId) || {}
    },
    communityName() {
      return this.community.name
    },
  },
}
</script>

<style scoped></style>
