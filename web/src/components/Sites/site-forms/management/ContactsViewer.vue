<template>
  <v-card
    class="default mb-0"
    tag="section"
  >
    <v-card-title
      class="mb-0 text-headline-small"
      tag="h3"
      >Contacts</v-card-title
    >
    <v-card-text tag="form">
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
                bg-color="white"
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
                bg-color="white"
              ></v-text-field>
              <v-text-field
                :model-value="item.phoneNumber"
                label="Phone"
                readonly
                required
                density="compact"
                variant="outlined"
                bg-color="white"
              ></v-text-field>
              <v-textarea
                :model-value="item.mailingAddress"
                label="Mailing Address"
                readonly
                density="compact"
                variant="outlined"
                hide-details
                bg-color="white"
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
                bg-color="white"
              ></v-text-field>
              <v-text-field
                :model-value="item.email"
                label="Email"
                readonly
                required
                density="compact"
                variant="outlined"
                bg-color="white"
              ></v-text-field>
              <v-textarea
                :model-value="item.description"
                label="Description"
                readonly
                density="compact"
                variant="outlined"
                hide-details
                bg-color="white"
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
    </v-card-text>
  </v-card>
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
