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
          ADD SOURCE
        </v-btn>
      </template>
      <v-card>
        <v-card-title>
          <span class="text-headline-medium">New Source</span>
        </v-card-title>
        <v-card-text>
          <v-container>
            <v-form
              v-model="valid"
              ref="sourceDialog"
            >
              <v-row>
                <v-col cols="12">
                  <v-text-field
                    v-model="Source"
                    label="Source"
                    :rules="rules"
                  ></v-text-field>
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
            @click="saveNew()"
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
              ref="sourceEditDialog"
            >
              <v-row>
                <v-col cols="12">
                  <v-text-field
                    v-model="SourceEdit"
                    label="Source"
                    :rules="rules"
                  ></v-text-field>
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
  props: ["mode", "sourceToEdit"],
  emits: ["newSource", "editSource"],
  data: () => ({
    dialog: false,
    Source: "",
    valid: false,
    rules: [(value) => !!value || "Required."],
    //editDialog
    editDialog: false,
    form2: false,
    SourceEdit: "",
  }),
  methods: {
    saveNew() {
      this.$emit("newSource", { Source: this.Source, new: true })
      this.$refs.sourceDialog.reset()
      this.dialog = false
    },
    saveEdit() {
      this.$emit(
        "editSource",
        { Source: this.SourceEdit, edited: true, SourceID: this.sourceToEdit.Source.SourceID },
        this.sourceToEdit.index
      )
      this.$refs.sourceEditDialog.reset()
      this.editDialog = false
    },
    openEditDialog() {
      this.SourceEdit = this.sourceToEdit.Source.Source
      this.editDialog = true
    },
  },
}
</script>
