<template>
  <div class="px-5 py-3">
    <h3>Contacts</h3>
    <template v-if="contacts.length === 0"><span>No contacts</span></template>
    <template v-else>
      <div
        v-for="(item, i) in contacts"
        :key="`contact-${i + 1}`"
      >
        <v-row>
          <v-col cols="6">
            <ContactTypeSelect
              :model-value="item.contactType"
              readonly
              density="compact"
              variant="outlined"
              hide-details
            ></ContactTypeSelect>
          </v-col>
        </v-row>
        <v-row>
          <v-col cols="6">
            <v-text-field
              :model-value="item.firstName"
              label="First Name"
              readonly
              required
              density="compact"
              variant="outlined"
            ></v-text-field>
            <v-text-field
              :model-value="item.phoneNumber"
              label="Phone"
              readonly
              required
              density="compact"
              variant="outlined"
            ></v-text-field>
            <v-textarea
              :model-value="item.mailingAddress"
              label="Mailing Address"
              readonly
              density="compact"
              variant="outlined"
              hide-details
            ></v-textarea>
          </v-col>
          <v-col cols="6">
            <v-text-field
              :model-value="item.lastName"
              label="Last Name"
              readonly
              required
              density="compact"
              variant="outlined"
            ></v-text-field>
            <v-text-field
              :model-value="item.email"
              label="Email"
              readonly
              required
              density="compact"
              variant="outlined"
            ></v-text-field>
            <v-textarea
              :model-value="item.description"
              label="Description"
              readonly
              density="compact"
              variant="outlined"
              hide-details
            ></v-textarea>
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
    </template>
  </div>
</template>

<script>
import ContactTypeSelect from "@/components/Sites/site-forms/management/ContactTypeSelect.vue"

export default {
  name: "ContactsViewer",
  components: {
    ContactTypeSelect,
  },
  props: {
    modelValue: {
      type: Array,
      default: () => [],
    },
  },
  computed: {
    contacts() {
      return this.modelValue
    },
  },
}
</script>

<style scoped></style>
