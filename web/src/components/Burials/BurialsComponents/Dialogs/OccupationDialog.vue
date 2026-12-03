<template>
  <div>
    <v-dialog
      v-if="mode == 'new'"
      v-model="dialog"
      persistent
      max-width="600px"
    >
      <template v-slot:activator="{ props }">
        <v-btn
          color="primary"
          v-bind="props"
          variant="outlined"
          class="ml-auto mr-1"
        >
          ADD OCUPATION
        </v-btn>
      </template>
      <v-card>
        <v-card-title>
          <span class="text-headline-medium">New Occupation</span>
        </v-card-title>
        <v-card-text>
          <v-container>
            <v-form
              v-model="form1"
              ref="occupationDialog"
            >
              <v-row>
                <v-col cols="12">
                  <v-select
                    :items="data"
                    return-object
                    item-title="Occupation"
                    v-model="occupation"
                    label="Occupation"
                    :rules="rules"
                  ></v-select>
                </v-col>
              </v-row>
            </v-form>
          </v-container>
        </v-card-text>
        <v-card-actions>
          <v-spacer></v-spacer>
          <v-btn
            color="blue-darken-1"
            variant="text"
            @click="dialog = false"
          >
            Close
          </v-btn>
          <v-btn
            color="blue-darken-1"
            variant="text"
            @click="saveNew"
            :disabled="!form1"
          >
            Save
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>

    <!-- edit dialog -->
    <v-dialog
      v-if="mode == 'edit'"
      v-model="editDialog"
      persistent
      max-width="600px"
    >
      <template #activator="{ props: dialogProps }">
        <v-tooltip location="bottom">
          <template #activator="{ props: tooltipProps }">
            <v-btn
              v-bind="{ ...dialogProps, ...tooltipProps }"
              icon
              variant="text"
              class="text-grey-darken-2"
              @click="openEditDialog()"
            >
              <v-icon size="small">mdi-pencil</v-icon>
            </v-btn>
          </template>
          <span>Edit</span>
        </v-tooltip>
      </template>

      <v-card>
        <v-card-title>
          <span class="text-headline-medium">Edit Occupation</span>
        </v-card-title>
        <v-card-text>
          <v-container>
            <v-form
              v-model="form2"
              ref="occupationEditDialog"
            >
              <v-row>
                <v-col cols="12">
                  <v-select
                    :items="data"
                    return-object
                    item-title="Occupation"
                    v-model="occupationEdit"
                    label="Occupation"
                    :rules="rules"
                  ></v-select>
                </v-col>
              </v-row>
            </v-form>
          </v-container>
        </v-card-text>
        <v-card-actions>
          <v-spacer></v-spacer>
          <v-btn
            color="blue-darken-1"
            variant="text"
            @click="editDialog = false"
          >
            Close
          </v-btn>
          <v-btn
            color="blue-darken-1"
            variant="text"
            @click="saveEdit()"
            :disabled="!form2"
          >
            Save
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
  </div>
</template>

<script>
export default {
  props: ["data", "mode", "occupationToEdit"],
  emits: ["newOccupation", "editOccupation"],
  data: () => ({
    dialog: false,
    editDialog: false,
    form1: false,
    form2: false,
    occupation: "",
    occupationEdit: "",
    rules: [(value) => !!value || "Required."],
  }),
  methods: {
    saveNew() {
      this.occupation.new = true
      this.$emit("newOccupation", this.occupation)
      this.$refs.occupationDialog.reset()
      this.dialog = false
    },
    saveEdit() {
      //console.log(this.occupationEdit);
      this.occupationEdit.edited = true
      this.$emit("editOccupation", this.occupationEdit, this.occupationToEdit.index)
      this.$refs.occupationEditDialog.reset()
      this.editDialog = false
    },
    openEditDialog() {
      this.occupationEdit = this.occupationToEdit.Occupation
      this.editDialog = true
    },
  },
}
</script>
