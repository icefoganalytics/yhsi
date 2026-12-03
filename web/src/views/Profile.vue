<template>
  <div>
    <h1>My Profile</h1>
    <p>** This information is all read-only</p>

    <div class="row">
      <div class="col-md-6 mb-3">
        <v-text-field
          v-model="firstName"
          dense
          outlined
          label="First name"
          readonly
          hide-details
        ></v-text-field>
      </div>
      <div class="col-md-6 mb-3">
        <v-text-field
          v-model="lastName"
          dense
          outlined
          label="Last name"
          readonly
          hide-details
        ></v-text-field>
      </div>

      <div class="col-md-6 mb-3">
        <v-text-field
          v-model="email"
          outlined
          dense
          label="Email"
          readonly
          hide-details
        ></v-text-field>
      </div>
      <div class="col-md-6">
        <v-text-field
          v-model="expire_date_display"
          outlined
          dense
          label="Expire date"
          readonly
          hide-details
        ></v-text-field>
      </div>

      <div class="col-md-6">
        <h2>Roles</h2>
        <ul>
          <li
            v-for="item of role_list"
            :key="item"
          >
            {{ item }}
          </li>
        </ul>
      </div>
      <div class="col-md-6">
        <h2>Access</h2>
        <ul>
          <li
            v-for="item of site_access"
            :key="item.id"
          >
            {{ item.access_type_name }}: {{ item.access_text_name }}
          </li>
        </ul>
      </div>
    </div>
  </div>
</template>

<script>
import { computed } from "vue"

import { useCurrentUser } from "../use/use-current-user"

export default {
  name: "Profile",
  setup() {
    const { user, checkAuthentication } = useCurrentUser()
    return {
      firstName: computed(() => user.value?.first_name),
      lastName: computed(() => user.value?.last_name),
      expire_date_display: computed(() => user.value?.expire_date_display),
      email: computed(() => user.value?.email),
      role_list: computed(() => user.value?.role_list ?? []),
      site_access: computed(() => user.value?.site_access ?? []),
      checkAuthentication,
    }
  },
  data: () => ({}),
  async created() {
    await this.checkAuthentication()
  },
}
</script>
