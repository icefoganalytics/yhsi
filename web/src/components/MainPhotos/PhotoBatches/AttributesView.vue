<template>
  <div>
    <v-breadcrumbs
      :items="[
        { title: 'Home', to: '/', exact: true },
        { title: 'Photo Batches', to: '/photobatches', exact: true },
        { title: displayName || 'Attributes' },
      ]"
    ></v-breadcrumbs>
    <h1>Batch Attributes</h1>
    <v-row>
      <v-col
        cols="12"
        class="d-flex"
      >
        <h1>{{ displayName }}</h1>
        <v-spacer></v-spacer>
        <v-btn
          class="text-black mx-1 form-header"
          @click="goBack"
        >
          <v-icon class="mr-1">mdi-arrow-left</v-icon>
          Go Back
        </v-btn>
        <v-btn
          class="mx-1 form-header"
          color="primary"
          @click="editMode()"
        >
          <v-icon class="mr-1">mdi-pencil</v-icon>
          Edit
        </v-btn>
        <v-btn
          class="mx-1 form-header"
          color="secondary"
          @click="processBatch()"
        >
          <v-icon class="mr-1">mdi-check</v-icon>
          Process Batch
        </v-btn>
      </v-col>
    </v-row>

    <v-row
      v-if="imagesLoaded"
      class="scroll"
    >
      <v-col
        v-for="(item, i) in photos"
        :key="`photo-${i}`"
        class="d-flex child-flex"
        cols="2"
      >
        <v-card class="mx-auto">
          <v-img
            :src="item.thumbFile.base64"
            :lazy-src="item.thumbFile.base64"
            class="text-white align-end"
            aspect-ratio="1"
          >
          </v-img>

          <v-card-actions>
            <v-card-subtitle>{{ item.photoFileName }}</v-card-subtitle>
          </v-card-actions>
        </v-card>
      </v-col>
      <v-col v-if="photos.length == 0">
        <div class="loading">No images found</div>
      </v-col>
    </v-row>
    <v-row v-if="!imagesLoaded">
      <div class="loading">Loading images...</div>
    </v-row>

    <v-divider class="mt-4"></v-divider>

    <div ref="feature">
      <Feature
        v-if="infoLoaded"
        :fields="fields"
        :mode="mode"
        :itemType="'batch'"
        @featureChange="featureChange"
        @featureValidChange="featureValidChange"
        ref="feature"
      />
    </div>
    <div ref="siteRecord">
      <SiteRecord
        v-if="infoLoaded"
        :fields="fields"
        :mode="mode"
        :itemType="'batch'"
        @siteRecordChange="siteRecordChange"
        ref="siteRecord"
      />
    </div>
    <PhotoBatchAssociations
      :batch-id="batchId"
      mode="view"
    />
    <div ref="historicSites">
      <HistoricSites
        v-if="infoLoaded"
        :fields="fields"
        :mode="mode"
        :itemType="'batch'"
        @historicSiteChange="historicSiteChange"
        @siteValidChange="siteValidChange"
        ref="historicSites"
      />
    </div>
    <div ref="photo">
      <Photo
        v-if="infoLoaded"
        :fields="fields"
        :mode="mode"
        :itemType="'batch'"
        @photoChange="photoChange"
        @photoValidChange="photoValidChange"
        ref="photo"
      />
    </div>
  </div>
</template>

<script>
import axios from "axios"

import { usePhotosUiState } from "@/use-legacy/use-photos-ui-state"
import { useSnack } from "@/use-legacy/use-snack"

import { PHOTO_BATCH_URL } from "../../../urls"

import PhotoBatchAssociations from "./PhotoBatchAssociations.vue"
import Feature from "../PhotosComponents/Feature.vue"
import SiteRecord from "../PhotosComponents/SiteRecord.vue"
import HistoricSites from "../PhotosComponents/HistoricSites.vue"
import Photo from "../PhotosComponents/Photo.vue"

export default {
  name: "PhotoBatchAttributes",
  components: { Feature, SiteRecord, HistoricSites, Photo, PhotoBatchAssociations },
  setup() {
    const { batchId } = usePhotosUiState()
    const { notify } = useSnack()
    return { batchId, notify }
  },
  data: () => ({
    photos: [],
    displayName: null,
    infoLoaded: false,
    imagesLoaded: false,
    fields: { dateCreated: new Date().toISOString().substr(0, 10) },
    changesMade: 0,
    body: {},
    featureValid: false,
    photoValid: false,
    siteValid: false,
  }),
  created() {
    this.loadBatch()
    this.loadPhotos()
  },
  methods: {
    loadBatch() {
      this.loading = true
      axios
        .get(`${PHOTO_BATCH_URL}/${this.batchId}`)
        .then((resp) => {
          this.fields = resp.data.data
          this.fields.subjects = this.fields.subjects ? this.fields.subjects.split(",") : null
          this.fields.dateCreated = this.fields.dateCreated
            ? this.fields.dateCreated.substr(0, 10)
            : ""
          this.displayName = resp.data.data.name
        })
        .catch((error) => console.error(error))
        .finally(() => {
          this.infoLoaded = true
        })
    },
    loadPhotos() {
      axios
        .get(`${PHOTO_BATCH_URL}/${this.batchId}/photos`)
        .then((resp) => {
          this.photos = resp.data.data.map((x) => {
            x.thumbFile.base64 = `data:image/png;base64,${this.toBase64(x.thumbFile.data)}`
            return x
          })
        })
        .catch((err) => console.error("Error in loadBatch: " + err))
        .finally(() => {
          this.imagesLoaded = true
        })
    },
    toBase64(arr) {
      return btoa(arr.reduce((data, byte) => data + String.fromCharCode(byte), ""))
    },
    featureChange(val) {
      this.fields.address = val.address
      this.fields.communityId = val.communityId
      this.fields.name = val.name
      this.fields.location = val.location
      this.fields.nTSMapNumber = val.nTSMapNumber
      this.changesMade = this.changesMade + 1
    },
    featureValidChange(val) {
      this.featureValid = val
    },
    siteRecordChange(val) {
      this.fields.isOtherRecord = val.isOtherRecord
      this.fields.bordenRecord = val.bordenRecord
      this.fields.archivalRecord = val.archivalRecord
      this.fields.paleoRecord = val.paleoRecord
      this.changesMade = this.changesMade + 1
    },
    historicSiteChange(val) {
      this.fields.creator = val.creator
      //this.fields.dateCreated = val.dateCreated;
      this.fields.mediaStorage = val.mediaStorage
      this.fields.originalMediaId = val.originalMediaId
      this.fields.originalRecord = val.originalRecord
      this.fields.photoProjectId = val.photoProjectId
      this.fields.program = val.program
      this.changesMade = this.changesMade + 1
    },
    siteValidChange(val) {
      this.siteValid = val
    },
    photoChange(val) {
      this.fields.caption = val.caption
      this.fields.creditLine = val.creditLine
      this.fields.copyright = val.copyright
      this.fields.isComplete = val.isComplete
      this.fields.isPrivate = val.isPrivate
      this.fields.ownerId = val.ownerId
      this.fields.comments = val.comments
      this.fields.subjects = val.subjects
      this.fields.usageRights = val.usageRights
      this.changesMade = this.changesMade + 1
    },
    photoValidChange(val) {
      this.photoValid = val
    },
    editMode() {
      this.$router.push(`/photobatches/attributes/edit`)
      this.changesMade = 0
      this.displayName = "Edit " + this.fields.name
    },
    async processBatch() {
      // Community is required, so a batch without one has not had its attributes filled in.
      if (!this.fields.communityId) {
        this.notify("Batch attributes must be filled in before processing the batch", {
          type: "warning",
          timeout: 5000,
        })
        return
      }

      if (
        !confirm(
          "When you hit OK this batch and all photos will be added into the photo database and linked to the batch's associations. Are you sure you want to process this photo batch?"
        )
      ) {
        return
      }

      try {
        await axios.put(`${PHOTO_BATCH_URL}/${this.batchId}/process-batch`)
        this.$router.push(`/photobatches`)
        this.notify("Batch processed successfully", { type: "success", timeout: 5000 })
      } catch (error) {
        console.error(error)
        this.notify("Photo batch processing failed", { type: "warning", timeout: 5000 })
      }
    },
    runFormValidations() {
      this.$refs.feature.validate()
      this.$refs.siteRecord.validate()
      this.$refs.historicSites.validate()
      this.$refs.photo.validate()
    },
    goBack() {
      this.$router.push(`/photobatches`)
    },
  },
  computed: {
    mode() {
      return "view"
    },
    valid() {
      return this.featureValid && this.photoValid && this.siteValid && this.changesMade > 0
    },
  },
}
</script>

<style scoped>
.scroll {
  max-height: 340px;
  overflow: auto;
}
</style>
