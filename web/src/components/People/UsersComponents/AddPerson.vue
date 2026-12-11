<template>
  <v-sheet>
    <v-breadcrumbs
      :items="[
        { title: 'Home', to: '/', exact: true },
        { title: 'People', to: '/people', exact: true },
        { title: 'New Person' },
      ]"
    ></v-breadcrumbs>

    <div class="d-flex align-center mb-4">
      <h1>New Person</h1>
      <v-spacer></v-spacer>
      <v-btn
        variant="outlined"
        color="warning"
        class="mr-2"
        @click="cancel"
        >Cancel</v-btn
      >
      <v-btn
        color="success"
        @click="save"
        :loading="saving"
      >
        <v-icon class="mr-1">mdi-check</v-icon>
        Create Person
      </v-btn>
    </div>

    <v-card class="default px-3 py-3">
      <v-card-text>
        <v-row>
          <v-col cols="7">
            <v-row>
              <v-col cols="4">
                <v-text-field
                  variant="outlined"
                  density="compact"
                  bg-color="white"
                  label="Surname"
                  v-model="fields.Surname"
                ></v-text-field>
                <v-text-field
                  variant="outlined"
                  density="compact"
                  bg-color="white"
                  label="Given Name"
                  v-model="fields.GivenName"
                ></v-text-field>
              </v-col>
              <v-col cols="4">
                <v-text-field
                  variant="outlined"
                  density="compact"
                  bg-color="white"
                  label="Birth Year"
                  v-model="fields.BirthYear"
                ></v-text-field>
                <v-text-field
                  variant="outlined"
                  density="compact"
                  bg-color="white"
                  label="Death Year"
                  v-model="fields.DeathYear"
                ></v-text-field>
              </v-col>
              <v-col cols="4">
                <v-select
                  variant="outlined"
                  density="compact"
                  bg-color="white"
                  :items="accuracyList"
                  v-model="fields.BirthAccuracy"
                  item-title="name"
                  item-value="val"
                  label="Birth Accuracy"
                ></v-select>
                <v-select
                  variant="outlined"
                  density="compact"
                  bg-color="white"
                  :items="accuracyList"
                  v-model="fields.DeathAccuracy"
                  item-title="name"
                  item-value="val"
                  label="Death Accuracy"
                ></v-select>
              </v-col>
            </v-row>
            <v-row>
              <v-col cols="12">
                <v-textarea
                  variant="outlined"
                  density="compact"
                  bg-color="white"
                  label="Notes"
                  v-model="fields.Notes"
                ></v-textarea>
              </v-col>
            </v-row>
          </v-col>
        </v-row>
      </v-card-text>
    </v-card>

    <v-overlay :model-value="saving">
      <v-progress-circular
        indeterminate
        size="64"
      ></v-progress-circular>
    </v-overlay>
  </v-sheet>
</template>

<script>
import people from "../../../controllers/people"
import { useSnack } from "@/use-legacy/use-snack"

export default {
  name: "AddPerson",
  setup() {
    const { notify } = useSnack()
    return { notify }
  },
  data: () => ({
    saving: false,
    fields: {
      Surname: "",
      GivenName: "",
      BirthYear: null,
      BirthAccuracy: "",
      DeathYear: null,
      DeathAccuracy: "",
      Notes: "",
    },
    accuracyList: [
      { name: "Estimated", val: "E" },
      { name: "Approximate", val: "A" },
    ],
  }),
  methods: {
    cancel() {
      this.$router.push("/people")
    },
    async save() {
      this.saving = true
      const { Surname, GivenName, BirthYear, BirthAccuracy, DeathAccuracy, DeathYear, Notes } =
        this.fields
      const resp = await people.post({
        person: { Surname, GivenName, BirthYear, BirthAccuracy, DeathYear, DeathAccuracy, Notes },
      })
      this.saving = false

      if (resp && resp.response && resp.response.status === 409) {
        this.notify("A person with that registration already exists.", {
          type: "warning",
          timeout: 5000,
        })
      } else {
        this.$router.push("/people")
      }
    },
  },
}
</script>
