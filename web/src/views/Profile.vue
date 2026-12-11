<template>
  <div>
    <h1>My Profile</h1>
    <p>** This information is all read-only</p>

    <v-row>
      <v-col
        cols="12"
        md="6"
        class="mb-3"
      >
        <v-text-field
          :model-value="firstName"
          density="compact"
          variant="outlined"
          label="First name"
          readonly
          hide-details
        ></v-text-field>
      </v-col>
      <v-col
        cols="12"
        md="6"
        class="mb-3"
      >
        <v-text-field
          :model-value="lastName"
          density="compact"
          variant="outlined"
          label="Last name"
          readonly
          hide-details
        ></v-text-field>
      </v-col>

      <v-col
        cols="12"
        md="6"
        class="mb-3"
      >
        <v-text-field
          :model-value="email"
          variant="outlined"
          density="compact"
          label="Email"
          readonly
          hide-details
        ></v-text-field>
      </v-col>
      <v-col
        cols="12"
        md="6"
      >
        <v-text-field
          :model-value="expireDate"
          variant="outlined"
          density="compact"
          label="Expire date"
          readonly
          hide-details
        ></v-text-field>
      </v-col>

      <v-col
        cols="12"
        md="6"
      >
        <h2>Roles</h2>
        <ul>
          <li
            v-for="item of roles"
            :key="item"
          >
            {{ item }}
          </li>
        </ul>
      </v-col>
      <v-col
        cols="12"
        md="6"
      >
        <h2>Access</h2>
        <ul>
          <li
            v-for="item of siteAccesses"
            :key="item.id"
          >
            {{ item.accessTypeName }}: {{ item.accessTextName }}
          </li>
        </ul>
      </v-col>
    </v-row>
  </div>
</template>

<script>
import { computed } from "vue"

import { useCurrentUser } from "../use-legacy/use-current-user"

export default {
  name: "Profile",
  setup() {
    const { user, checkAuthentication } = useCurrentUser()
    return {
      firstName: computed(() => user.value?.firstName),
      lastName: computed(() => user.value?.lastName),
      // DATEONLY column, already serialized as yyyy-MM-dd
      expireDate: computed(() => user.value?.expireDate),
      email: computed(() => user.value?.email),
      roles: computed(() => user.value?.roles ?? []),
      siteAccesses: computed(() => user.value?.siteAccesses ?? []),
      checkAuthentication,
    }
  },
  data: () => ({}),
  async created() {
    await this.checkAuthentication()
  },
}
</script>
