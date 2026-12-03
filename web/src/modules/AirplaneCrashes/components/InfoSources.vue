<template>
  <div>
    <!-- Information source list -->
    <v-card>
      <v-list class="pa-0">
        <v-list-subheader>Information Source</v-list-subheader>
        <v-divider></v-divider>
        <template
          v-for="(item, index) in infoSources"
          :key="`nl-${index}`"
        >
          <v-list-item>
            <v-list-item-title v-if="!isBeingEdited(index)">{{ item.Source }}</v-list-item-title>
            <!-- Start of Editing -->
            <v-form
              v-model="validSource"
              v-if="!isViewingCrash"
              v-on:submit.prevent
            >
              <v-text-field
                variant="outlined"
                density="compact"
                v-if="isBeingEdited(index)"
                label="Source"
                v-model="sourceText"
                :rules="sourceRules"
              ></v-text-field>
            </v-form>

            <!-- End of Editing -->

            <!-- Buttons -->
            <template #append>
              <div
                v-if="canAddOrRemoveSource"
                class="d-flex flex-row"
              >
                <v-tooltip location="bottom">
                  <template v-slot:activator="{ props }">
                    <v-btn
                      v-bind="props"
                      icon
                      variant="text"
                      class="text-grey-darken-2"
                      @click="doDeleteSource(item, index)"
                    >
                      <v-icon size="small"> mdi-delete</v-icon>
                    </v-btn>
                  </template>
                  <span>Delete</span>
                </v-tooltip>
                <v-tooltip location="bottom">
                  <template v-slot:activator="{ props }">
                    <v-btn
                      v-bind="props"
                      icon
                      variant="text"
                      class="text-grey-darken-2"
                      @click="doEditSource(item, index)"
                    >
                      <v-icon size="small"> mdi-pencil</v-icon>
                    </v-btn>
                  </template>
                  <span>Edit</span>
                </v-tooltip>
              </div>
              <!-- Buttons for confirming edis -->
              <div
                v-if="isBeingEdited(index)"
                class="d-flex flex-row"
              >
                <v-tooltip location="bottom">
                  <template v-slot:activator="{ props }">
                    <v-btn
                      v-bind="props"
                      :disabled="!validSource"
                      icon
                      variant="text"
                      class="text-grey-darken-2"
                      color="success"
                      @click="saveSource(item, index)"
                    >
                      <v-icon size="small">mdi-check</v-icon>
                    </v-btn>
                  </template>
                  <span>Save changes</span>
                </v-tooltip>
                <v-tooltip location="bottom">
                  <template v-slot:activator="{ props }">
                    <v-btn
                      v-bind="props"
                      icon
                      variant="text"
                      class="text-grey-darken-2"
                      @click="cancelEdit(item, index)"
                    >
                      <!-- <v-btn
											v-bind="attrs"
											v-on="on"
											icon
 variant="text"
											class="grey--text text--darken-2"
											@click="cancelEditTableSources()"
										> -->
                      <v-icon size="small">mdi-close</v-icon>
                    </v-btn>
                  </template>
                  <span>Cancel</span>
                </v-tooltip>
              </div>
            </template>
            <!-- Buttons -->
          </v-list-item>
          <v-divider></v-divider>
        </template>
      </v-list>
    </v-card>
    <v-row>
      <v-col
        cols="12"
        class="d-flex"
      >
        <v-spacer></v-spacer>
        <v-btn
          class="mx-1 text-black align"
          @click="addNewSource"
          v-if="canAddOrRemoveSource"
          >Add Source</v-btn
        >
      </v-col>
    </v-row>
  </div>
</template>

<script>
import { useAirCrash } from "../use/use-air-crash"

export default {
  name: "InfoSources",
  props: {
    action: {
      type: String,
      default: "view",
    },
  },
  setup() {
    const {
      indexOfSourceBeingEdited,
      infoSources,
      editedInfoSources,
      removedInfoSources,
      addNewSource,
      deleteInfoSource,
      upsertInfoSource,
      setEdit,
    } = useAirCrash()
    return {
      indexOfSourceBeingEdited,
      infoSources,
      editedInfoSources,
      removedInfoSources,
      addNewSource,
      deleteInfoSource,
      upsertInfoSource,
      setEdit,
    }
  },
  data: () => ({
    validSource: false,
    deletedSources: [],
    sourceRules: [(v) => !!v || "Source is required"],
    newSource: {},
    sourceText: "",
  }),

  computed: {
    canAddOrRemoveSource() {
      if (this.action == "view") {
        return false
      }
      if (this.indexOfSourceBeingEdited !== null) {
        return false
      }
      return true
    },
    isNewCrash() {
      return this.action == "new"
    },
    isEditingCrash() {
      return this.action == "edit"
    },
    isViewingCrash() {
      return this.action == "view"
    },
  },

  methods: {
    isBeingEdited: function (index) {
      if (this.isViewingCrash) {
        return false
      }
      return this.indexOfSourceBeingEdited === index
    },
    doEditSource(item, index) {
      this.sourceText = item.Source
      this.setEdit(index)
    },

    cancelEdit(item, index) {
      if (item.status == "New") {
        this.deleteInfoSource({ item, index })
      }
      this.setEdit(null)
    },

    saveSource(item, index) {
      if (item.Source !== this.sourceText) {
        item.Source = this.sourceText
        this.upsertInfoSource({ item, index })
      }
      this.sourceText = ""
      this.setEdit(null)
    },
    doDeleteSource(item, index) {
      this.deleteInfoSource({ item, index })
    },
  },
}
</script>
