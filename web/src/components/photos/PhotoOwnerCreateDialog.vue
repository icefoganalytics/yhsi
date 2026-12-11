<template>
  <v-dialog
    v-model="isOpen"
    max-width="400px"
    persistent
  >
    <v-card>
      <v-card-title>New Photo Owner</v-card-title>
      <v-card-text>
        <v-text-field
          v-model="name"
          label="Owner Name"
          variant="outlined"
          density="compact"
          autofocus
          :rules="nameRules"
          :error-messages="errorMessage"
          @update:model-value="errorMessage = null"
          @keyup.enter="create"
        ></v-text-field>
      </v-card-text>
      <v-card-actions>
        <v-spacer></v-spacer>
        <v-btn
          variant="text"
          @click="close"
          >Cancel</v-btn
        >
        <v-btn
          color="primary"
          :disabled="!name.trim() || isNameTaken"
          :loading="isCreating"
          @click="create"
          >Create</v-btn
        >
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>

<script setup lang="ts">
import { computed, ref } from "vue"
import { isAxiosError } from "axios"

import { api } from "@/api-legacy/config"

export type PhotoOwner = {
  id: number
  name: string
}

const props = defineProps<{
  owners: PhotoOwner[]
}>()

const emit = defineEmits<{
  created: [owner: PhotoOwner]
}>()

const isOpen = defineModel<boolean>({ default: false })

const name = ref("")
const errorMessage = ref<string | null>(null)
const isCreating = ref(false)

const isNameTaken = computed(() => {
  const normalizedName = name.value.trim().toLowerCase()
  return props.owners.some((owner) => owner.name?.trim().toLowerCase() === normalizedName)
})

const nameRules = [
  (value: string) => !!value.trim() || "Name is required",
  () => !isNameTaken.value || "An owner with this name already exists",
]

function close() {
  isOpen.value = false
  name.value = ""
  errorMessage.value = null
}

async function create() {
  if (!name.value.trim() || isNameTaken.value) return

  isCreating.value = true
  try {
    const { data } = await api.post("/photo-owner", { name: name.value.trim() })
    const owner: PhotoOwner = Array.isArray(data.data) ? data.data[0] : data.data
    emit("created", owner)
    close()
  } catch (error) {
    console.error("Failed to create owner", error)
    const firstErrorMessage = isAxiosError(error) ? error.response?.data?.errors?.[0]?.msg : null
    errorMessage.value = firstErrorMessage || "Failed to create owner"
  } finally {
    isCreating.value = false
  }
}
</script>
