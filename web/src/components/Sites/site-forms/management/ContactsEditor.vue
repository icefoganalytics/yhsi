<template>
  <v-card
    class="default mb-0"
    tag="section"
  >
    <v-card-text tag="form">
      <h3>Contacts</h3>
      <div v-if="!contacts.length">No contacts found.</div>
      <div
        v-for="(item, i) in contacts"
        :key="`contact-${i + 1}`"
      >
        <v-row>
          <v-col cols="6">
            <ContactTypeSelect
              v-model="item.contactType"
              bg-color="white"
              density="compact"
              variant="outlined"
              hide-details
            />
          </v-col>
          <v-col cols="6">
            <v-btn
              v-if="isEditing"
              class="my-0 float-right"
              color="warning"
              size="x-small"
              icon
              title="Remove"
              @click="removeContact(i)"
            >
              <v-icon>mdi-close</v-icon>
            </v-btn>
          </v-col>
        </v-row>
        <v-row>
          <v-col cols="6">
            <v-text-field
              :readonly="!isEditing"
              v-model="item.firstName"
              label="First Name"
              required
              density="compact"
              variant="outlined"
              bg-color="white"
            />
            <v-text-field
              :readonly="!isEditing"
              v-model="item.phoneNumber"
              label="Phone"
              required
              density="compact"
              variant="outlined"
              bg-color="white"
            />
            <v-textarea
              :readonly="!isEditing"
              v-model="item.mailingAddress"
              label="Mailing Address"
              density="compact"
              variant="outlined"
              hide-details
              bg-color="white"
            />
          </v-col>
          <v-col cols="6">
            <v-text-field
              :readonly="!isEditing"
              v-model="item.lastName"
              label="Last Name"
              required
              density="compact"
              variant="outlined"
              bg-color="white"
            />
            <v-text-field
              :readonly="!isEditing"
              v-model="item.email"
              label="Email"
              required
              density="compact"
              variant="outlined"
              bg-color="white"
            />
            <v-textarea
              :readonly="!isEditing"
              v-model="item.description"
              label="Description"
              density="compact"
              variant="outlined"
              hide-details
              bg-color="white"
            />
          </v-col>
        </v-row>
        <v-row
          class="my-0"
          v-if="i < contacts.length - 1"
        >
          <v-col cols="12">
            <v-divider class="my-1 bg-black"></v-divider>
          </v-col>
        </v-row>
      </div>
    </v-card-text>
    <v-card-actions v-if="isEditing">
      <v-btn
        class="my-0"
        color="primary"
        @click="addContact"
      >
        Add New
      </v-btn>
    </v-card-actions>
  </v-card>
</template>

<script>
import ContactTypeSelect from "@/components/Sites/site-forms/management/ContactTypeSelect.vue"

export default {
  name: "ContactsEditor",
  components: {
    ContactTypeSelect,
  },
  props: {
    modelValue: {
      type: Array,
      default: () => [],
    },
    placeId: {
      type: [String, Number],
      required: true,
    },
  },
  computed: {
    contacts() {
      return this.modelValue
    },
    isEditing() {
      return this.$route.path.includes("/edit")
    },
  },
  methods: {
    addContact() {
      this.contacts.push({ placeId: this.placeId, contactType: 1 })
    },
    removeContact(index) {
      this.contacts.splice(index, 1)
    },
  },
}
</script>

<style scoped></style>
