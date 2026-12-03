<template>
  <v-card
    class="default mb-0"
    tag="section"
  >
    <v-card-title
      class="mb-0 text-h6"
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
                :value="item.contactType"
                background-color="white"
                readonly
                dense
                outlined
                hide-details
              ></ContactTypeSelect>
            </v-col>
          </v-row>
          <v-row>
            <v-col cols="6">
              <v-text-field
                :value="item.firstName"
                label="First Name"
                readonly
                required
                dense
                outlined
                background-color="white"
              ></v-text-field>
              <v-text-field
                :value="item.phoneNumber"
                label="Phone"
                readonly
                required
                dense
                outlined
                background-color="white"
              ></v-text-field>
              <v-textarea
                :value="item.mailingAddress"
                label="Mailing Address"
                readonly
                dense
                outlined
                hide-details
                background-color="white"
              ></v-textarea>
            </v-col>
            <v-col cols="6">
              <v-text-field
                :value="item.lastName"
                label="Last Name"
                readonly
                required
                dense
                outlined
                background-color="white"
              ></v-text-field>
              <v-text-field
                :value="item.email"
                label="Email"
                readonly
                required
                dense
                outlined
                background-color="white"
              ></v-text-field>
              <v-textarea
                :value="item.description"
                label="Description"
                readonly
                dense
                outlined
                hide-details
                background-color="white"
              ></v-textarea>
            </v-col>
          </v-row>
          <v-row
            class="my-0"
            v-if="i < contacts.length - 1"
          >
            <v-col cols="12">
              <v-divider class="my-1 black"></v-divider>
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
    value: {
      type: Array,
      default: () => [],
    },
  },
  computed: {
    contacts() {
      return this.value
    },
  },
}
</script>

<style scoped></style>
