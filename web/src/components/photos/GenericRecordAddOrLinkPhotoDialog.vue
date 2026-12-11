<!-- 
Photo create dialog form for a generic record type

Supported records:
- place
- boat
- (untested) aircrash
- ytplace
- burial
- (untested) interpretive-sites
- people
-->
<template>
  <v-dialog
    v-model="dialog"
    max-width="600"
    scrollable
  >
    <v-card>
      <v-tabs
        v-model="tab"
        color="primary"
      >
        <v-tab :value="0">Add Photo</v-tab>
        <v-tab :value="1">Search Photo Library</v-tab>
      </v-tabs>
      <v-window
        v-model="tab"
        class="overflow-y-auto"
      >
        <v-window-item :value="0">
          <v-container>
            <v-form ref="formRef">
              <v-row>
                <v-col cols="12">
                  <v-row>
                    <v-col
                      cols="12"
                      class="d-flex my-0 py-0"
                    >
                      <v-spacer></v-spacer>
                      <v-checkbox
                        class="align-self-end"
                        label="Private"
                        v-model="fields.isPrivate"
                      ></v-checkbox>
                    </v-col>
                  </v-row>
                  <v-text-field
                    variant="outlined"
                    density="compact"
                    v-model="fields.FeatureName"
                    :rules="generalRules"
                  >
                    <template #label> Feature Name <span class="text-error">*</span> </template>
                  </v-text-field>
                  <div class="d-flex align-start">
                    <v-autocomplete
                      v-model="fields.ownerId"
                      :items="photoOwners"
                      item-value="id"
                      item-title="name"
                      clearable
                      density="compact"
                      variant="outlined"
                      class="flex-grow-1"
                      :rules="ownerRules"
                      :loading="isLoadingOwner"
                      @click="getPhotoOwners"
                    >
                      <template #label> Owner Name <span class="text-error">*</span> </template>
                    </v-autocomplete>
                    <v-btn
                      icon
                      variant="text"
                      size="small"
                      class="ml-1 mt-1"
                      title="Create new owner"
                      @click="openCreateOwnerDialog"
                    >
                      <v-icon>mdi-plus-circle</v-icon>
                    </v-btn>
                  </div>
                  <PhotoOwnerCreateDialog
                    v-model="createOwnerDialog"
                    :owners="photoOwners"
                    @created="onOwnerCreated"
                  />
                  <v-combobox
                    v-model="fields.communityId"
                    :items="availableCommunities"
                    item-value="Id"
                    item-title="Name"
                    variant="outlined"
                    density="compact"
                    clearable
                    :loading="isLoadingCommunities"
                    label="Community"
                    @click="getCommunities"
                  >
                  </v-combobox>
                  <v-combobox
                    v-model="fields.originalMediaId"
                    variant="outlined"
                    density="compact"
                    :items="availableOriginalMedia"
                    clearable
                    :loading="isLoadingMedias"
                    item-title="Type"
                    item-value="Id"
                    label="Original Media"
                    @click="getOriginalMedia"
                  >
                  </v-combobox>
                  <v-combobox
                    v-model="fields.copyright"
                    variant="outlined"
                    density="compact"
                    :items="copyrightOptions"
                    item-value="id"
                    item-title="text"
                    :rules="generalRules"
                  >
                    <template #label> Copyright <span class="text-error">*</span> </template>
                  </v-combobox>
                  <v-combobox
                    v-model="fields.usageRights"
                    :items="usageRightOptions"
                    item-title="text"
                    item-value="id"
                    variant="outlined"
                    density="compact"
                    label="Usage Rights"
                  >
                  </v-combobox>
                  <v-textarea
                    v-model="fields.Caption"
                    variant="outlined"
                    density="compact"
                    rows="2"
                    :rules="generalRules"
                  >
                    <template #label> Caption <span class="text-error">*</span> </template>
                  </v-textarea>
                  <v-textarea
                    v-model="fields.Comments"
                    variant="outlined"
                    density="compact"
                    label="Comments"
                    rows="2"
                  >
                  </v-textarea>
                  <v-textarea
                    v-model="fields.CreditLine"
                    variant="outlined"
                    density="compact"
                    label="Credit Line"
                    rows="2"
                  >
                  </v-textarea>

                  <v-combobox
                    v-model="fields.program"
                    variant="outlined"
                    density="compact"
                    :items="programOptions"
                    item-value="value"
                    item-title="text"
                    label="Program Type"
                  >
                  </v-combobox>

                  <div class="d-flex">
                    <p class="mt-auto mb-auto text-grey-darken-2">Rating</p>
                    <v-spacer></v-spacer>
                    <v-rating
                      v-model="fields.Rating"
                      color="orange-lighten-3"
                      active-color="orange"
                      length="5"
                      size="large"
                    ></v-rating>
                  </div>

                  <v-file-input
                    variant="outlined"
                    density="compact"
                    accept="image/*"
                    prepend-icon="mdi-camera"
                    :rules="generalRules"
                    @update:model-value="onFileSelected"
                  >
                    <template #label>
                      Choose photo for upload <span class="text-error">*</span>
                    </template>
                  </v-file-input>
                </v-col>
                <v-overlay
                  :model-value="isLoading"
                  class="align-center justify-center"
                >
                  <v-progress-circular
                    indeterminate
                    size="64"
                  ></v-progress-circular>
                </v-overlay>
              </v-row>
              <v-divider></v-divider>
              <v-row>
                <v-col
                  cols="12"
                  class="d-flex"
                >
                  <v-btn
                    variant="text"
                    class="ma-1"
                    @click="reset"
                  >
                    Cancel
                  </v-btn>
                  <v-spacer></v-spacer>
                  <v-btn
                    color="primary-darken-1"
                    variant="text"
                    class="ma-1"
                    @click="validateAndSavePhoto"
                  >
                    Save
                  </v-btn>
                </v-col>
              </v-row>
            </v-form>
          </v-container>
        </v-window-item>
        <v-window-item :value="1">
          <v-container class="scroll">
            <v-row>
              <v-col class="d-flex">
                <v-text-field
                  v-model="search"
                  label="Search"
                  variant="outlined"
                  density="compact"
                  @keyup.enter="searchForAvailablePhotos"
                >
                </v-text-field>
                <v-btn
                  icon
                  variant="text"
                  class="mt-1 mb-1"
                  @click="searchForAvailablePhotos"
                >
                  <v-icon>mdi-magnify</v-icon>
                </v-btn>
              </v-col>
            </v-row>
            <div v-if="availablePhotosForLink.length === 0 && !isLoadingPhotosForLink">
              <v-row>
                <v-col cols="12">
                  <v-alert
                    density="compact"
                    prominent
                    border="top"
                    type="info"
                    variant="tonal"
                  >
                    Search the photo library by
                    <strong>Community, Address, Place, Feature or File Name</strong>, then press
                    enter to start the search.
                  </v-alert>
                </v-col>
              </v-row>
            </div>
            <div v-if="isLoadingPhotosForLink">
              <v-row>
                <v-col
                  v-for="i in [1, 2, 3, 4, 5, 6]"
                  :key="i"
                  class="d-flex child-flex"
                  cols="4"
                >
                  <v-sheet color="grey-lighten-4">
                    <v-skeleton-loader
                      class="mx-auto"
                      max-width="300"
                      type="card"
                    ></v-skeleton-loader>
                  </v-sheet>
                </v-col>
              </v-row>
            </div>
            <div v-if="!isLoadingPhotosForLink">
              <v-row>
                <v-col
                  v-for="(item, i) in availablePhotosForLink"
                  :key="`ph-${i}`"
                  class="d-flex child-flex"
                  cols="4"
                >
                  <v-hover>
                    <template v-slot:default="{ isHovering, props: hoverProps }">
                      <v-card
                        border
                        hover
                        v-bind="hoverProps"
                      >
                        <v-img
                          :src="item.ThumbFile.base64"
                          :lazy-src="item.ThumbFile.base64"
                          aspect-ratio="1"
                          class="bg-grey-lighten-2"
                        ></v-img>

                        <v-row>
                          <v-col
                            cols="12"
                            class="d-flex"
                          >
                            <v-card-text
                              v-if="item.Caption"
                              class="text-truncate text-body-small"
                            >
                              {{ item.Caption }}
                            </v-card-text>
                            <v-card-text
                              v-else
                              class="text-body-small"
                            >
                              No caption
                            </v-card-text>
                          </v-col>
                        </v-row>
                        <v-overlay
                          :model-value="!!isHovering"
                          contained
                          scroll-strategy="none"
                          scrim="#036358"
                          class="align-center justify-center"
                        >
                          <v-checkbox v-model="item.selected"></v-checkbox>
                        </v-overlay>
                      </v-card>
                    </template>
                  </v-hover>
                </v-col>
              </v-row>
            </div>
          </v-container>
          <v-row
            v-if="availablePhotosForLink.length > 0"
            class="mb-2"
          >
            <v-col>
              <div class="text-center">
                <v-pagination
                  v-model="page"
                  :length="numberOfPages"
                  :total-visible="5"
                ></v-pagination>
              </div>
            </v-col>
          </v-row>
          <v-divider></v-divider>
          <v-row>
            <v-col
              cols="12"
              class="d-flex"
            >
              <v-btn
                variant="text"
                class="ma-1"
                @click="reset"
              >
                Cancel
              </v-btn>
              <v-spacer></v-spacer>
              <v-btn
                color="primary-darken-1"
                variant="text"
                class="ma-1"
                @click="saveAndLink"
              >
                Save and Link
              </v-btn>
            </v-col>
          </v-row>
        </v-window-item>
      </v-window>
    </v-card>
  </v-dialog>
</template>

<script>
import { isNil } from "lodash"
import axios from "axios"

import { STATIC_URL } from "@/urls"

import catalogs from "@/api-legacy/catalogs"
import photos from "@/api-legacy/photos"
import { api } from "@/api-legacy/config"
import { useSnack } from "@/use-legacy/use-snack"
import { isFormValid } from "@/utils/is-form-valid"
import { recordPhotosLinkUrl } from "@/utils/record-photos-link-url"

import PhotoOwnerCreateDialog from "@/components/photos/PhotoOwnerCreateDialog.vue"

export default {
  name: "GenericRecordAddOrLinkPhotoDialog",
  components: { PhotoOwnerCreateDialog },
  props: {
    record: {
      type: String,
      required: true,
    },
    recordId: {
      required: true,
    },
  },
  setup() {
    const { notify } = useSnack()
    return { notify }
  },
  data: () => ({
    dialog: false,
    tab: 0,
    isCreating: false,
    fields: {
      Caption: "",
      FeatureName: "",
      ownerId: null,
      usageRights: null,
      communityId: null,
      Comments: "",
      CreditLine: "",
      photoProjectId: 0,
      isOtherRecord: 0,
      originalMediaId: null,
      mediaStorage: 4,
      copyright: null,
      program: null,
      isComplete: false,
      isSiteDefault: false,
      Rating: 1,
      isPrivate: 0,
    },
    usageRightOptions: [
      {
        id: 0,
        text: "Non reuse permitted",
      },
      {
        id: 1,
        text: "Non-commercial reuse permitted",
      },
    ],
    copyrightOptions: [
      {
        id: 1,
        text: "Use Credit Line",
      },
      {
        id: 2,
        text: "No reproduction without permission from Archives",
      },
      {
        id: 3,
        text: "No reproduction without permission from donor",
      },
      {
        id: 4,
        text: "No reproduction for commercial purposes",
      },
      {
        id: 5,
        text: "Incomplete Image Information - check ownership",
      },
      {
        id: 6,
        text: "Use Owner",
      },
    ],
    programOptions: [
      {
        text: "General",
        value: 1,
      },
      {
        text: "HPAC",
        value: 2,
      },
      {
        text: "Interpretation",
        value: 3,
      },
      {
        text: "YHSI",
        value: 4,
      },
      {
        text: "Place",
        value: 5,
      },
    ],
    availableCommunities: [],
    isLoadingCommunities: false,
    availableOriginalMedia: [],
    isLoadingMedias: false,
    photoOwners: [],
    isLoadingOwner: false,
    createOwnerDialog: false,
    ownerRules: [(v) => !!v || "Owner Name is required"],
    generalRules: [(v) => !!v || "This field is required"],
    file: false,
    search: null,
    availablePhotosForLink: [],
    isLoadingPhotosForLink: false,
    numberOfPages: 10,
    page: 1,
    isLinking: false,
  }),
  methods: {
    show() {
      this.dialog = true
    },
    close() {
      this.reset()
    },
    reset() {
      this.dialog = false
      this.$refs.formRef.reset()
    },
    async getCommunities() {
      this.isLoadingCommunities = true
      this.availableCommunities = await catalogs.getCommunities()
      this.isLoadingCommunities = false
    },
    async getOriginalMedia() {
      this.isLoadingMedias = true
      this.availableOriginalMedia = await catalogs.getOriginalMedia()
      this.isLoadingMedias = false
    },
    async getPhotoOwners() {
      this.isLoadingOwner = true
      try {
        const { data } = await axios.get(`${STATIC_URL}/photo-owner`)
        this.photoOwners = data.data
          .slice()
          .sort((a, b) => (a.name > b.name ? 1 : b.name > a.name ? -1 : 0))
      } catch (error) {
        console.error(error)
      } finally {
        this.isLoadingOwner = false
      }
    },
    openCreateOwnerDialog() {
      this.createOwnerDialog = true
      this.getPhotoOwners()
    },
    onOwnerCreated(newOwner) {
      this.photoOwners = [...this.photoOwners, newOwner].sort((a, b) =>
        a.name > b.name ? 1 : b.name > a.name ? -1 : 0
      )
      this.fields.ownerId = newOwner.id
    },
    async onFileSelected(event) {
      this.file = event
    },
    async validateAndSavePhoto() {
      const valid = await isFormValid(this.$refs.formRef)
      if (!valid) return

      switch (this.record) {
        case "place":
        case "boat":
        case "aircrash":
        case "ytplace":
        case "burial":
        case "interpretive-sites":
        case "people":
          break
        default:
          throw new Error("Invalid record type")
      }

      if (isNil(this.file)) {
        throw new Error("No file selected")
      }

      this.isCreating = true

      const { isComplete, program, communityId, copyright, originalMediaId, usageRights } =
        this.fields
      const sendObject = {
        ...this.fields,
        isComplete: isComplete ? 1 : 0,
        program: program?.value,
        communityId: communityId?.Id,
        copyright: copyright.id,
        originalMediaId: originalMediaId?.Id,
        usageRights: usageRights?.id,
      }

      try {
        const formData = new FormData()
        const prevFields = Object.entries(sendObject)
        for (let i = 0; i < prevFields.length; i++) {
          if (prevFields[i][1] != null && prevFields[i][1] != "undefined") {
            formData.append(prevFields[i][0], prevFields[i][1])
          }
        }
        formData.append("file", this.file)

        // _TODO_ maybe worth fixing backend so it doesnt return array?
        const { data } = await api.post(`/photo/`, formData)
        const { ThumbFile, ...photoData } = data.data[0]

        await api.post(recordPhotosLinkUrl(this.record, this.recordId), {
          linkPhotos: [photoData],
        })

        this.notify("Photo created successfully", { type: "success", timeout: 5000 })

        this.reset()
        this.$router.go(0)
      } catch (error) {
        console.error(error)
        this.notify(error, { type: "warning", timeout: 5000 })
      } finally {
        this.isCreating = false
      }
    },
    async searchForAvailablePhotos() {
      this.isLoadingPhotosForLink = true

      let resp = await photos.getAll(this.page, this.search)
      if (resp) {
        this.availablePhotosForLink = resp.body.map((x) => {
          x.ThumbFile.base64 = `data:image/png;base64,${this.toBase64(x.ThumbFile.data)}`
          x.selected = false
          return x
        })
        this.numberOfPages = Math.round(resp.count / 6)

        this.isLoadingPhotosForLink = false
      }
    },
    toBase64(arr) {
      return btoa(arr.reduce((data, byte) => data + String.fromCharCode(byte), ""))
    },
    async saveAndLink() {
      switch (this.record) {
        case "place":
        case "boat":
        case "aircrash":
        case "ytplace":
        case "burial":
        case "interpretive-sites":
        case "people":
          break
        default:
          throw new Error("Invalid record type")
      }

      this.isLinking = true

      try {
        const photosToLink = this.availablePhotosForLink
          .filter((photo) => photo.selected == true)
          .map((photo) => {
            return { rowId: photo.RowId }
          })

        await api.post(recordPhotosLinkUrl(this.record, this.recordId), {
          linkPhotos: photosToLink,
        })

        this.notify("Photo associated with record successfully", {
          type: "success",
          timeout: 5000,
        })

        this.reset()
        this.$router.go(0)
      } catch (error) {
        this.notify(error, { type: "warning", timeout: 5000 })
      } finally {
        this.isLinking = false
      }
    },
  },
  computed: {
    isLoading() {
      return (
        this.isCreating ||
        this.isLoadingCommunities ||
        this.isLoadingMedias ||
        this.isLoadingOwner ||
        this.isLinking
      )
    },
  },
  watch: {
    page() {
      this.searchForAvailablePhotos()
    },
  },
}
</script>

<style scoped>
.scroll {
  height: 720px;
  overflow: auto;
}
</style>
