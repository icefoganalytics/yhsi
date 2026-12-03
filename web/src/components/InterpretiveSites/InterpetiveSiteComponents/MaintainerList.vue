<template>
  <v-card class="mx-auto">
    <v-list lines="two">
      <v-list-subheader class="maintainer-subheader">
        <div class="d-flex flex-row align-center">
          <div>Maintainers</div>
          <MaintainerDialog
            v-if="mode === 'edit'"
            class="ml-auto mr-1"
            :type="'siteview'"
            :mode="'new'"
            @newMaintainer="newMaintainer"
          />
        </div>
      </v-list-subheader>

      <v-list-item
        v-for="item in filteredList"
        :key="`maint-${item.MaintID}`"
      >
        <v-list-item-title>{{ item.Maintainer }}</v-list-item-title>

        <template #append>
          <DeleteDialog
            v-if="mode === 'edit'"
            :type="'Maintainer'"
            :id="item.MaintID"
            @deleteItem="deleteItem"
            :mode="'table'"
          />
        </template>
      </v-list-item>
    </v-list>
  </v-card>
</template>

<script>
import MaintainerDialog from "../Dialogs/MaintainerDialog.vue"
import DeleteDialog from "../Dialogs/DeleteDialog.vue"
export default {
  props: ["list", "mode"],
  emits: ["deleteMaintainer", "newMaintainer"],
  components: { DeleteDialog, MaintainerDialog },
  data: () => ({}),
  methods: {
    deleteItem(id) {
      //api delete call
      this.$emit("deleteMaintainer", id)
    },
    newMaintainer(val) {
      this.$emit("newMaintainer", val)
    },
  },
  computed: {
    filteredList() {
      if (this.list) return this.list.filter((x) => x.deleted !== true)
      return []
    },
  },
}
</script>

<style scoped>
.maintainer-subheader :deep(.v-list-subheader__text) {
  flex: 1 1 auto;
  overflow: visible;
}
</style>
