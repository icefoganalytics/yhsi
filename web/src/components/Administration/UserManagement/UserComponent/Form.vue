<template>
  <div>
    <!-- <v-btn color="secondary" class="float-right mb-0 mt-2 pl-2" to="/admin/users" exact style="height: auto; font-size: .8rem; padding: 6px 10px;"
      ><v-icon class="mr-2" small>mdi-arrow-left</v-icon> Back to User Management</v-btn
    > -->
    <v-breadcrumbs
      :items="[
        { title: 'Adminstration', to: '/admin', exact: true },
        { title: 'User Management', to: '/admin/users', exact: true },
        { title: `${user.firstName ?? ''} ${user.lastName ?? ''}` },
      ]"
    ></v-breadcrumbs>
    <h1>
      User Editor:
      <small
        >{{ user.firstName }} {{ user.lastName }}

        <small
          class="text-error"
          v-if="user.status != 'Active'"
          >({{ user.status }})</small
        >
      </small>
    </h1>

    <hr class="mb-4" />
    <v-row>
      <v-col
        cols="12"
        md="6"
      >
        <v-card class="default">
          <v-card-title>User Details</v-card-title>
          <v-card-text>
            <v-form>
              <v-row>
                <v-col
                  cols="12"
                  sm="6"
                >
                  <v-text-field
                    v-model="user.firstName"
                    label="First name"
                    density="compact"
                    variant="outlined"
                    bg-color="white"
                    required
                    hide-details
                  ></v-text-field>
                </v-col>
                <v-col
                  cols="12"
                  sm="6"
                >
                  <v-text-field
                    v-model="user.lastName"
                    label="Last name"
                    density="compact"
                    variant="outlined"
                    bg-color="white"
                    required
                    hide-details
                  ></v-text-field>
                </v-col>
                <v-col
                  cols="12"
                  sm="6"
                >
                  <v-text-field
                    v-model="user.email"
                    label="Email"
                    density="compact"
                    variant="outlined"
                    bg-color="white"
                    required
                    hide-details
                  ></v-text-field>
                </v-col>
                <v-col
                  cols="12"
                  sm="6"
                >
                  <DateField
                    v-model="user.expireDate"
                    label="Expiration date"
                    clearable
                    density="compact"
                    variant="outlined"
                    bg-color="white"
                    hide-details
                  />
                </v-col>
                <v-col cols="12">
                  <v-select
                    label="Status"
                    :items="statusOptions"
                    density="compact"
                    variant="outlined"
                    v-model="user.status"
                    bg-color="white"
                    hide-details
                  ></v-select>
                </v-col>
                <v-col cols="12">
                  <v-autocomplete
                    label="Roles"
                    :items="roles"
                    variant="outlined"
                    multiple
                    chips
                    clearable
                    v-model="user.roles"
                    bg-color="white"
                    hide-details
                  ></v-autocomplete>
                </v-col>
              </v-row>
            </v-form>
            <v-row>
              <v-col>
                <!--
                    <v-btn class="black--text" depressed elevation="0"
                      v-if="isEditable">
                        Reset Password
                    </v-btn>
                    -->
              </v-col>
            </v-row>
            <v-row>
              <v-col
                cols="12"
                class="d-flex py-0"
              >
                <v-spacer></v-spacer>
                <v-btn
                  color="primary"
                  class="mr-5 mt-0"
                  @click="doSave"
                >
                  Save user
                </v-btn>
              </v-col>
            </v-row>
          </v-card-text>
        </v-card>
      </v-col>
      <v-col>
        <v-card class="default">
          <v-card-title>Site Access</v-card-title>
          <v-card-text>
            <v-data-table
              :headers="[
                { title: 'Access type', key: 'accessTypeName' },
                { title: 'Value', key: 'accessTextName' },
              ]"
              :items="user.siteAccesses"
              hide-default-footer
              @click:row="openAccess"
              class="clickable-row"
            ></v-data-table>

            <v-row>
              <v-col
                cols="12"
                class="d-flex pt-5 mb"
              >
                <v-spacer></v-spacer>
                <v-btn
                  color="info mb-1"
                  @click="addAccess"
                  >Add site access</v-btn
                >
              </v-col>
            </v-row>
          </v-card-text>
        </v-card>
      </v-col>
    </v-row>

    <v-overlay :model-value="overlay">
      <v-progress-circular
        indeterminate
        size="64"
      ></v-progress-circular>
    </v-overlay>

    <v-dialog
      v-model="showAccessDialog"
      persistent
      max-width="600px"
    >
      <v-card>
        <v-card-title>Add site access</v-card-title>
        <v-card-text class="pt-5">
          <v-select
            density="compact"
            variant="outlined"
            bg-color="white"
            label="Access type"
            v-model="accessItem.accessTypeId"
            :items="accessOptions"
            item-title="text"
            @update:model-value="accessItem.accessText = ''"
          ></v-select>

          <v-autocomplete
            v-model="accessItem.accessText"
            :items="ntsMapSheets"
            :loading="ntsMapSheetsLoading"
            item-title="name"
            item-value="name"
            density="compact"
            variant="outlined"
            bg-color="white"
            label="Map sheet"
            v-if="accessItem.accessTypeId == SiteAccessTypes.MAP_SHEET"
          ></v-autocomplete>
          <v-select
            v-model="accessItem.accessText"
            :items="communities"
            item-title="name"
            item-value="id"
            density="compact"
            variant="outlined"
            bg-color="white"
            label="Community"
            v-if="accessItem.accessTypeId == SiteAccessTypes.COMMUNITY"
          ></v-select>
          <v-select
            v-model="accessItem.accessText"
            :items="firstNations"
            item-title="description"
            item-value="id"
            density="compact"
            variant="outlined"
            bg-color="white"
            label="First Nation"
            v-if="accessItem.accessTypeId == SiteAccessTypes.FIRST_NATION"
          ></v-select>

          <div class="d-flex">
            <v-btn
              @click="showAccessDialog = false"
              color="secondary"
              class="my-0"
              >Cancel</v-btn
            >
            <v-spacer></v-spacer>
            <v-btn
              @click="removeAccess"
              color="error"
              class="my-0 mr-3"
              v-if="accessItem.id"
              >Remove</v-btn
            >
            <v-btn
              @click="saveAccess"
              color="primary"
              class="my-0"
              :disabled="canSaveAccess"
              >Save</v-btn
            >
          </div>
        </v-card-text>
      </v-card>
    </v-dialog>
    <notifications ref="notifier"></notifications>
  </div>
</template>

<script>
import DateField from "@/components/DateField.vue"
import Notifications from "../../../Notifications.vue"
import usersApi from "@/api/users-api"
import userSiteAccessesApi, { SiteAccessTypes } from "@/api/user-site-accesses-api"
import { useNtsMapSheets } from "@/use-legacy/use-nts-map-sheets"
import { useUserAdministration } from "@/use-legacy/use-user-administration"

export default {
  components: { DateField, Notifications },
  setup() {
    const {
      ntsMapSheets,
      loading: ntsMapSheetsLoading,
      initialize: loadNtsMapSheets,
    } = useNtsMapSheets()
    const { roles, communities, firstNations, loadRoles, loadFirstNations, loadCommunities } =
      useUserAdministration()
    return {
      ntsMapSheets,
      ntsMapSheetsLoading,
      loadNtsMapSheets,
      roles,
      communities,
      firstNations,
      loadRoles,
      loadFirstNations,
      loadCommunities,
      SiteAccessTypes,
    }
  },
  data: () => ({
    overlay: false,
    accessOptions: [
      { text: "Map sheet", value: SiteAccessTypes.MAP_SHEET },
      { text: "Community", value: SiteAccessTypes.COMMUNITY },
      { text: "First Nation", value: SiteAccessTypes.FIRST_NATION },
      { text: "All Sites", value: SiteAccessTypes.ALL_SITES },
    ],
    statusOptions: ["Active", "Pending", "Inactive", "Expired"],
    accessItem: {},

    dataAccessValidation: false,

    user: { roles: [], siteAccesses: [] },

    showAccessDialog: false,
  }),
  mounted() {
    this.loadRoles()
    this.loadFirstNations()
    this.loadCommunities()
    this.loadNtsMapSheets()
    this.doLoad()
  },
  computed: {
    canSaveAccess: function () {
      if (this.accessItem.accessTypeId == SiteAccessTypes.ALL_SITES) return false
      if (this.accessItem.accessText) return false
      return true
    },
  },
  methods: {
    async doLoad() {
      try {
        const { user } = await usersApi.get(this.$route.params.id)
        this.user = user
      } catch (error) {
        console.error(error)
        this.$router.push("/admin/users")
      }
    },
    async doSave() {
      const { firstName, lastName, expireDate, status, roles } = this.user
      try {
        const { user } = await usersApi.update(this.user.id, {
          firstName,
          lastName,
          expireDate,
          status,
          roles,
        })
        this.user = user
        this.$refs.notifier.showSuccess("User saved")
      } catch (error) {
        this.$refs.notifier.showError(error.message)
      }
    },
    addAccess() {
      this.accessItem = {
        accessTypeId: SiteAccessTypes.MAP_SHEET,
        accessText: "",
      }
      this.showAccessDialog = true
    },
    async saveAccess() {
      const { id, accessTypeId, accessText } = this.accessItem
      try {
        if (id) {
          await userSiteAccessesApi.update(this.user.id, id, { accessTypeId, accessText })
        } else {
          await userSiteAccessesApi.create(this.user.id, { accessTypeId, accessText })
        }
        this.$refs.notifier.showSuccess("Site access saved")
      } catch (error) {
        this.$refs.notifier.showError(error.message)
      }

      this.doLoad()
      this.showAccessDialog = false
    },
    openAccess(_event, { item }) {
      // The community and first nation selects match on numeric ids.
      const isIdAccess = [SiteAccessTypes.COMMUNITY, SiteAccessTypes.FIRST_NATION].includes(
        item.accessTypeId
      )
      this.accessItem = {
        id: item.id,
        accessTypeId: item.accessTypeId,
        accessText: isIdAccess ? parseInt(item.accessText) : item.accessText,
      }
      this.showAccessDialog = true
    },
    async removeAccess() {
      try {
        await userSiteAccessesApi.delete(this.user.id, this.accessItem.id)
        this.$refs.notifier.showSuccess("Site access removed")
      } catch (error) {
        this.$refs.notifier.showError(error.message)
      }

      this.doLoad()
      this.showAccessDialog = false
    },
  },
}
</script>
