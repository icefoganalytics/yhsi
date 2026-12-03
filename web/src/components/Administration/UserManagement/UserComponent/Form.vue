<template>
  <div>
    <!-- <v-btn color="secondary" class="float-right mb-0 mt-2 pl-2" to="/admin/users" exact style="height: auto; font-size: .8rem; padding: 6px 10px;"
      ><v-icon class="mr-2" small>mdi-arrow-left</v-icon> Back to User Management</v-btn
    > -->
    <v-breadcrumbs
      :items="[
        { title: 'Adminstration', to: '/admin', exact: true },
        { title: 'User Management', to: '/admin/users', exact: true },
        { title: `${user.first_name}  ${user.last_name}` },
      ]"
    ></v-breadcrumbs>
    <h1>
      User Editor:
      <small
        >{{ user.first_name }} {{ user.last_name }}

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
                    v-model="user.first_name"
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
                    v-model="user.last_name"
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
                    v-model="user.expire_date_display"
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
                    v-model="user.role_list"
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
                { title: 'Access type', key: 'access_type_name' },
                { title: 'Value', key: 'access_text_name' },
              ]"
              :items="user.site_access"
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
            v-model="accessItem.access_type_id"
            :items="accessOptions"
            item-title="text"
            @update:model-value="accessItem.access_text = ''"
          ></v-select>

          <v-autocomplete
            v-model="accessItem.access_text"
            :items="ntsMapSheets"
            :loading="ntsMapSheetsLoading"
            item-title="name"
            item-value="name"
            density="compact"
            variant="outlined"
            bg-color="white"
            label="Map sheet"
            v-if="accessItem.access_type_id == 1"
          ></v-autocomplete>
          <v-select
            v-model="accessItem.access_text"
            :items="communities"
            item-title="name"
            item-value="id"
            density="compact"
            variant="outlined"
            bg-color="white"
            label="Community"
            v-if="accessItem.access_type_id == 2"
          ></v-select>
          <v-select
            v-model="accessItem.access_text"
            :items="firstNations"
            item-title="description"
            item-value="id"
            density="compact"
            variant="outlined"
            bg-color="white"
            label="First Nation"
            v-if="accessItem.access_type_id == 3"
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
import { useNtsMapSheets } from "@/use/use-nts-map-sheets"
import { useUserAdministration } from "@/use/use-user-administration"

export default {
  components: { DateField, Notifications },
  setup() {
    const {
      ntsMapSheets,
      loading: ntsMapSheetsLoading,
      initialize: loadNtsMapSheets,
    } = useNtsMapSheets()
    const {
      roles,
      communities,
      firstNations,
      loadUser,
      loadRoles,
      loadFirstNations,
      loadCommunities,
      updateUser,
      saveUserAccess,
      removeUserAccess,
    } = useUserAdministration()
    return {
      ntsMapSheets,
      ntsMapSheetsLoading,
      loadNtsMapSheets,
      roles,
      communities,
      firstNations,
      loadUser,
      loadRoles,
      loadFirstNations,
      loadCommunities,
      updateUser,
      saveUserAccess,
      removeUserAccess,
    }
  },
  data: () => ({
    overlay: false,
    accessOptions: [
      { text: "Map sheet", value: 1 },
      { text: "Community", value: 2 },
      { text: "First Nation", value: 3 },
      { text: "All Sites", value: 4 },
    ],
    statusOptions: ["Active", "Pending", "Inactive", "Expired"],
    accessItem: {},

    dataAccessValidation: false,

    user: { roles: [], site_access: [] },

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
      if (this.accessItem.access_type_id == 4) return false
      if (this.accessItem.access_text) return false
      return true
    },
  },
  methods: {
    doLoad() {
      this.loadUser(this.$route.params.id)
        .then((resp) => {
          if (resp.error) {
            //console.log('Response Error:', resp.error.message);
            this.$router.push("/admin/users")
          } else {
            this.user = resp.data
          }
        })
        .catch((err) => {
          console.error(err)
        })
        .finally(() => {
          this.loading = false
        })
    },
    async doSave() {
      let message = await this.updateUser(this.user)
      this.$refs.notifier.showAPIMessages(message.data)
      this.doLoad()
    },
    addAccess() {
      this.accessItem = {
        access_type_id: 1,
        access_text: "",
        user_id: this.user.id,
      }
      this.showAccessDialog = true
    },
    async saveAccess() {
      let message = await this.saveUserAccess(this.accessItem)
      this.$refs.notifier.showAPIMessages(message.data)

      this.doLoad()
      this.showAccessDialog = false
    },
    openAccess(_event, { item }) {
      if (item.AccessType != 1) item.AccessText = parseInt(item.AccessText)

      this.accessItem = item
      this.showAccessDialog = true
    },
    async removeAccess() {
      let message = await this.removeUserAccess(this.accessItem)
      this.$refs.notifier.showAPIMessages(message.data)

      this.doLoad()
      this.showAccessDialog = false
    },
  },
}
</script>
