<template>
  <div>
    <Accordion>
      <template v-slot:title>
        <v-card-title style="display: inline-block"> Photo </v-card-title>
      </template>
      <template v-slot:content>
        <v-form
          v-model="valid"
          ref="photoForm"
        >
          <v-row class="my-1">
            <v-col cols="6">
              <div v-if="imageLoaded && fields.file && fields.file.base64">
                <v-card class="mx-auto">
                  <v-img
                    :src="fields.file.base64"
                    :lazy-src="fields.file.base64"
                    class="mr-auto ml-auto"
                    max-height="317"
                  ></v-img>
                </v-card>
                <v-btn
                  v-if="mode == 'edit'"
                  class="text-black mx-1"
                  @click="rotateImage()"
                >
                  <v-icon>mdi-rotate-right</v-icon>
                  <div class="ml-2">Rotate</div>
                </v-btn>
                <v-btn
                  class="text-black mx-1"
                  @click="downloadImage()"
                >
                  <v-icon>mdi-download</v-icon>
                  <div class="ml-2">Download</div>
                </v-btn>
                <!-- Hidden items for rotate -->
                <img
                  style="display: none"
                  id="imgFile"
                  :src="fields.file.base64"
                  :lazy-src="fields.file.base64"
                  class="mr-auto ml-auto"
                />
                <canvas
                  id="canvas"
                  style="display: none"
                ></canvas>
              </div>

              <v-file-input
                v-if="mode != 'view' && itemType == 'photo'"
                prepend-icon="mdi-camera"
                accept="image/*"
                @update:model-value="onFileSelection"
                density="compact"
                variant="outlined"
                bg-color="white"
              >
                <template #label>
                  Choose photo to upload
                  <span
                    v-if="mode == 'add'"
                    class="text-error"
                    >*</span
                  >
                </template>
              </v-file-input>

              <div
                v-if="itemType == 'photo'"
                class="d-flex default"
              >
                <p class="mt-auto mb-auto text-grey-darken-2">Rating</p>
                <v-spacer></v-spacer>
                <v-rating
                  v-model="fields.rating"
                  color="orange-lighten-3"
                  active-color="orange"
                  length="5"
                  size="large"
                  :readonly="mode == 'view'"
                ></v-rating>
              </div>

              <v-checkbox
                v-model="fields.isComplete"
                :label="'Is Complete?'"
                density="compact"
                :readonly="mode == 'view'"
              ></v-checkbox>

              <v-checkbox
                v-model="fields.isPrivate"
                :label="'Is Private?'"
                density="compact"
                :readonly="mode == 'view'"
              ></v-checkbox>

              <v-checkbox
                v-model="fields.showInRegister"
                :label="'Show in Register?'"
                density="compact"
                :readonly="mode == 'view'"
              ></v-checkbox>

              <v-checkbox
                v-model="fields.isYRHPCoverImage"
                :label="'Is YRHP Cover Image?'"
                density="compact"
                :readonly="mode == 'view'"
              ></v-checkbox>

              <v-text-field
                v-model.number="fields.yRHPOrder"
                label="YRHP Order"
                type="number"
                density="compact"
                variant="outlined"
                bg-color="white"
                :readonly="mode == 'view'"
              ></v-text-field>
            </v-col>

            <v-col cols="6">
              <div class="d-flex align-start">
                <v-select
                  v-model="fields.ownerId"
                  :items="ownerOptions"
                  :rules="generalRules"
                  item-title="name"
                  item-value="id"
                  density="compact"
                  variant="outlined"
                  bg-color="white"
                  :readonly="mode == 'view'"
                  :class="{ 'read-only-form-item': mode == 'view' }"
                  class="flex-grow-1"
                >
                  <template #label>
                    Owner
                    <span
                      v-if="mode != 'view'"
                      class="text-error"
                      >*</span
                    >
                  </template>
                </v-select>
                <v-btn
                  v-if="mode != 'view'"
                  icon
                  variant="text"
                  size="small"
                  class="ml-1 mt-1"
                  title="Create new owner"
                  @click="createOwnerDialog = true"
                >
                  <v-icon>mdi-plus-circle</v-icon>
                </v-btn>
              </div>

              <v-dialog
                v-model="createOwnerDialog"
                max-width="400px"
                persistent
              >
                <v-card>
                  <v-card-title>New Photo Owner</v-card-title>
                  <v-card-text>
                    <v-text-field
                      v-model="newOwnerName"
                      label="Owner Name"
                      variant="outlined"
                      density="compact"
                      autofocus
                      :rules="newOwnerNameRules"
                      :error-messages="createOwnerError"
                      @update:model-value="createOwnerError = null"
                      @keyup.enter="createOwner"
                    ></v-text-field>
                  </v-card-text>
                  <v-card-actions>
                    <v-spacer></v-spacer>
                    <v-btn
                      variant="text"
                      @click="cancelCreateOwner"
                      >Cancel</v-btn
                    >
                    <v-btn
                      color="primary"
                      :disabled="!newOwnerName.trim() || isNewOwnerNameTaken"
                      :loading="creatingOwner"
                      @click="createOwner"
                      >Create</v-btn
                    >
                  </v-card-actions>
                </v-card>
              </v-dialog>

              <v-select
                v-model="fields.copyright"
                :items="copyrightOptions"
                item-title="text"
                :rules="generalRules"
                density="compact"
                variant="outlined"
                bg-color="white"
                :readonly="mode == 'view'"
                :class="{ 'read-only-form-item': mode == 'view' }"
              >
                <template #label>
                  Copyright
                  <span
                    v-if="mode != 'view'"
                    class="text-error"
                    >*</span
                  >
                </template>
              </v-select>

              <v-select
                v-model="fields.usageRights"
                :items="usageRightOptions"
                item-title="text"
                label="Usage Rights"
                density="compact"
                variant="outlined"
                bg-color="white"
                :readonly="mode == 'view'"
                :class="{ 'read-only-form-item': mode == 'view' }"
              ></v-select>

              <v-select
                v-model="fields.subjects"
                multiple
                clearable
                :items="subjectOptions"
                item-title="name"
                item-value="name"
                label="Subjects"
                :class="{ 'read-only-form-item': mode == 'view' }"
                density="compact"
                variant="outlined"
                bg-color="white"
                :readonly="mode == 'view'"
              ></v-select>

              <v-textarea
                v-model="fields.caption"
                rows="3"
                :rules="generalRules"
                density="compact"
                variant="outlined"
                bg-color="white"
                :readonly="mode == 'view'"
              >
                <template #label>
                  Caption
                  <span
                    v-if="mode != 'view'"
                    class="text-error"
                    >*</span
                  >
                </template>
              </v-textarea>

              <v-textarea
                v-model="fields.comments"
                label="Comments"
                rows="3"
                required
                density="compact"
                variant="outlined"
                bg-color="white"
                :readonly="mode == 'view'"
              ></v-textarea>

              <v-textarea
                v-model="fields.creditLine"
                rows="3"
                :rules="generalRules"
                density="compact"
                variant="outlined"
                bg-color="white"
                :readonly="mode == 'view'"
              >
                <template #label>
                  Credit Line
                  <span
                    v-if="mode != 'view'"
                    class="text-error"
                    >*</span
                  >
                </template>
              </v-textarea>

              <v-textarea
                v-if="itemType == 'photo'"
                v-model="fields.legacyBatchInfo"
                label="Legacy Batch"
                rows="3"
                required
                density="compact"
                variant="outlined"
                bg-color="white"
                :readonly="mode == 'view'"
              ></v-textarea>
            </v-col>
          </v-row>
        </v-form>
      </template>
    </Accordion>
  </div>
</template>

<script>
import Accordion from "../Accordion.vue"
import axios from "axios"
import { api } from "../../../api-legacy/config"
import { STATIC_URL } from "../../../urls"

export default {
  name: "photo",
  components: { Accordion },
  props: ["fields", "mode", "itemType", "imageLoaded"],
  emits: ["photoChange", "photoValidChange", "photoRotate"],
  data: () => ({
    valid: false,
    generalRules: [(v) => !!v || "This field is required"],
    subjectOptions: [],
    ownerOptions: [],
    copyrightOptions: [],
    usageRightOptions: [],
    infoLoaded: false,
    createOwnerDialog: false,
    newOwnerName: "",
    creatingOwner: false,
    createOwnerError: null,
  }),
  computed: {
    isNewOwnerNameTaken() {
      const name = this.newOwnerName.trim().toLowerCase()
      return this.ownerOptions.some((owner) => owner.name?.trim().toLowerCase() === name)
    },
    newOwnerNameRules() {
      return [
        (v) => !!v.trim() || "Name is required",
        () => !this.isNewOwnerNameTaken || "An owner with this name already exists",
      ]
    },
  },
  created() {
    axios.get(`${STATIC_URL}/photo-owner`).then((resp) => {
      this.ownerOptions = resp.data.data
      this.ownerOptions = this.ownerOptions
        .slice()
        .sort((a, b) =>
          a.name.toLowerCase() > b.name.toLowerCase()
            ? 1
            : b.name.toLowerCase() > a.name.toLowerCase()
              ? -1
              : 0
        )
    })

    axios.get(`${STATIC_URL}/photo-copyright`).then((resp) => {
      this.copyrightOptions = resp.data.data
    })

    axios.get(`${STATIC_URL}/usage-right`).then((resp) => {
      this.usageRightOptions = resp.data.data
    })

    axios.get(`${STATIC_URL}/photo-subject`).then((resp) => {
      this.subjectOptions = resp.data.data
      this.subjectOptions = this.subjectOptions
        .slice()
        .sort((a, b) =>
          a.name.toLowerCase() > b.name.toLowerCase()
            ? 1
            : b.name.toLowerCase() > a.name.toLowerCase()
              ? -1
              : 0
        )
    })
  },
  watch: {
    fields: {
      handler() {
        this.$emit("photoChange", this.fields)
      },
      deep: true,
    },
    valid: {
      handler() {
        this.$emit("photoValidChange", this.valid)
      },
      immediate: true,
    },
  },
  methods: {
    validate() {
      this.$refs.photoForm.validate()
    },
    onFileSelection(event) {
      if (event) {
        //this.fields.photos[i].img = URL.createObjectURL(event.target.files[0]);
        //this.fields.file = URL.createObjectURL(event);
        this.fields.file = event
        this.$emit("photoChange", this.fields)
      } else {
        this.fields.file = null
      }
    },
    downloadImage() {
      let img = document.getElementById("imgFile")
      let a = document.createElement("a")
      a.href = img.src
      a.download = this.fields.originalFileName
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)
    },
    cancelCreateOwner() {
      this.createOwnerDialog = false
      this.newOwnerName = ""
      this.createOwnerError = null
    },
    async createOwner() {
      if (!this.newOwnerName.trim() || this.isNewOwnerNameTaken) return
      this.creatingOwner = true
      try {
        const resp = await api.post("/photo-owner", { name: this.newOwnerName.trim() })
        const data = resp.data.data
        const newOwner = Array.isArray(data) ? data[0] : data
        this.ownerOptions = [...this.ownerOptions, newOwner].sort((a, b) =>
          a.name.toLowerCase() > b.name.toLowerCase() ? 1 : -1
        )
        this.fields.ownerId = newOwner.id
        this.createOwnerDialog = false
        this.newOwnerName = ""
      } catch (err) {
        console.error("Failed to create owner", err)
        const firstError = err?.response?.data?.errors?.[0]
        this.createOwnerError = firstError?.msg || "Failed to create owner"
      } finally {
        this.creatingOwner = false
      }
    },
    rotateImage() {
      let img = document.getElementById("imgFile")
      let canvas = document.getElementById("canvas")

      var cContext = canvas.getContext("2d")
      var cw = img.width,
        ch = img.height,
        cx = 0,
        cy = 0
      cy = img.height * -1

      //  Rotate image
      canvas.setAttribute("width", cw)
      canvas.setAttribute("height", ch)
      cContext.rotate((90 * Math.PI) / 180)
      cContext.drawImage(img, cx, cy)

      // Save image file
      let dataUrl = canvas.toDataURL("image/png")
      var arr = dataUrl.split(","),
        mime = "img/jpeg",
        bstr = atob(arr[1]),
        n = bstr.length,
        u8arr = new Uint8Array(n)
      while (n--) {
        u8arr[n] = bstr.charCodeAt(n)
      }
      this.fields.file = new File([u8arr], this.fields.originalFileName, {
        type: mime,
      })

      this.$emit("photoRotate", this.fields.file)
    },
  },
}
</script>
