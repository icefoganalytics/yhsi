<template>
  <div class="d-flex">
    <SiteFormsSidebar :site-id="id" />
    <div class="flex-grow-1">
      <v-toolbar
        color="primary"
        flat
      >
        <v-btn
          color="primary"
          :to="sitesTableRoute"
          exact
        >
          <v-icon>mdi-arrow-left-drop-circle</v-icon>
          <div class="ml-2">Back to Sites</div>
        </v-btn>
        <v-spacer />
        <v-progress-circular
          v-if="loading"
          indeterminate
          size="20"
          width="2"
        />
        <span v-else>
          {{ siteName }}
        </span>
        <v-spacer />
        <v-btn
          v-if="isEditor"
          color="primary"
          :loading="isDeleting"
          @click="confirmThenDeleteThisSite"
        >
          <v-icon class="mr-2">mdi-delete</v-icon>
          Delete
        </v-btn>
        <v-btn
          v-if="showDoEdit"
          color="primary"
          :to="editSiteURL"
          exact
        >
          <v-icon class="mr-2">mdi-pencil</v-icon>

          Edit
        </v-btn>
        <v-btn
          color="primary"
          @click="showDialog"
        >
          <v-icon class="mr-2">mdi-printer</v-icon>
          <div>Print Site</div>
        </v-btn>
      </v-toolbar>
      <PrintDialog
        :dialog="dialog"
        :sitename="siteName"
        :siteId="id"
        @closeDialog="closeDialog"
        @showSuccess="showSuccess"
      />
      <div>
        <template v-if="loading || !isPlaceLoaded">
          <v-skeleton-loader
            v-for="n in 9"
            :key="n"
            type="card"
          />
        </template>
        <template v-else>
          <component
            :is="summaryComponent"
            id="summary"
            :place-id="id"
          />
          <component
            :is="locationComponent"
            id="location"
            :place-id="id"
          />
          <component
            :is="datesComponent"
            id="dates-and-condition"
            :place-id="id"
          />
          <component
            :is="themesAndFunctionsComponent"
            id="themes-and-function"
            :place-id="id"
          />
          <component
            :is="associationsComponent"
            id="associations"
            :place-id="id"
          />
          <component
            :is="legalAndZoningComponent"
            id="legal-and-zoning"
            :place-id="id"
          />
          <component
            :is="managementComponent"
            id="management"
            :place-id="id"
          />
          <component
            :is="descriptionComponent"
            id="description"
            :place-id="id"
          />
        </template>
      </div>
    </div>
  </div>
</template>

<script>
import { sitesTableRoute } from "@/utils/sites-search-context"
import { usePlace } from "@/use-legacy/use-place"
import { useSiteHistory } from "@/use-legacy/use-site-history"

import AssociationsSiteFormEditor from "@/components/Sites/site-forms/AssociationsSiteFormEditor.vue"
//import AssociationsSiteFormViewer from '@/components/Sites/site-forms/AssociationsSiteFormViewer.vue';
import DatesAndConditions from "@/components/Sites/site-forms/DatesAndConditions.vue"
//import DatesAndConditionsViewer from '@/components/Sites/site-forms/DatesAndConditionsViewer.vue';
import Description from "@/components/Sites/site-forms/Description.vue"
//import DescriptionViewer from '@/components/Sites/site-forms/DescriptionViewer.vue';
import LegalAndZoning from "@/components/Sites/site-forms/LegalAndZoning.vue"
//import LegalAndZoningViewer from '@/components/Sites/site-forms/LegalAndZoningViewer.vue';
import Location from "@/components/Sites/site-forms/Location.vue"
//import LocationReadonly from '@/components/Sites/site-forms/LocationReadonly.vue';
import Management from "@/components/Sites/site-forms/Management.vue"
//import ManagementViewer from '@/components/Sites/site-forms/ManagementViewer.vue';
import PrintDialog from "@/components/Sites/SiteFormsPrintDialog.vue"
import SiteFormsSidebar from "@/components/Sites/SiteFormsSidebar.vue"
import Summary from "@/components/Sites/site-forms/Summary.vue"
//import SummaryReadonly from '@/components/Sites/site-forms/SummaryReadonly.vue';
import ThemesAndFunctions from "@/components/Sites/site-forms/ThemesAndFunctions.vue"
//import ThemesAndFunctionsViewer from '@/components/Sites/site-forms/ThemesAndFunctionsViewer.vue';

export default {
  name: "SiteForms",
  components: {
    AssociationsSiteFormEditor,
    //AssociationsSiteFormViewer,
    DatesAndConditions,
    //DatesAndConditionsViewer,
    Description,
    //DescriptionViewer,
    LegalAndZoning,
    //LegalAndZoningViewer,
    Location,
    //LocationReadonly,
    Management,
    PrintDialog,
    SiteFormsSidebar,
    Summary,
    //SummaryReadonly,
    ThemesAndFunctions,
    //ThemesAndFunctionsViewer,
  },
  setup() {
    const {
      hasPendingChanges,
      loading,
      place,
      primaryName: siteName,
      isEditor,
      initialize: initializePlace,
      delete: deletePlace,
    } = usePlace()
    const { addSiteHistory } = useSiteHistory()
    return {
      hasPendingChanges,
      loading,
      place,
      siteName,
      isEditor,
      initializePlace,
      deletePlace,
      addSiteHistory,
    }
  },
  emits: ["showError", "showSuccess", "showAPIMessages"],
  props: {
    id: {
      type: [Number, String],
      required: true,
    },
  },
  data: () => ({
    dialog: false, //tells the print dialog when to show itself
    isDeleting: false,
  }),
  computed: {
    sitesTableRoute,
    isPlaceLoaded() {
      return String(this.place.id) === String(this.id)
    },
    editSiteURL() {
      return `/sites/${this.$route.params.id}/edit`
    },
    showDoEdit() {
      return this.isEditor && !this.$route.path.includes("edit", "new")
    },
    associationsComponent() {
      //if (this.hasPendingChanges) return AssociationsSiteFormViewer;

      return AssociationsSiteFormEditor
    },
    datesComponent() {
      //if (this.hasPendingChanges) return DatesAndConditionsViewer;

      return DatesAndConditions
    },
    descriptionComponent() {
      //if (this.hasPendingChanges) return DescriptionViewer;

      return Description
    },
    legalAndZoningComponent() {
      //if (this.hasPendingChanges) return LegalAndZoningViewer;

      return LegalAndZoning
    },
    locationComponent() {
      //if (this.hasPendingChanges) return LocationReadonly;

      return Location
    },
    managementComponent() {
      //if (this.hasPendingChanges) return ManagementViewer;

      return Management
    },
    summaryComponent() {
      //if (this.hasPendingChanges) return SummaryReadonly;

      return Summary
    },
    themesAndFunctionsComponent() {
      //if (this.hasPendingChanges) return ThemesAndFunctionsViewer;

      return ThemesAndFunctions
    },
  },
  mounted() {
    this.loadPlace(this.id)
  },
  watch: {
    id(newId, oldId) {
      if (newId !== oldId) {
        this.loadPlace(newId)
      }
    },
  },
  methods: {
    loadPlace(id) {
      this.initializePlace(id)
        .then((place) => {
          this.addSiteHistory(place)
          if (this.$route.hash) {
            this.$nextTick(() => {
              const target = document.querySelector(this.$route.hash)
              if (!target) return

              const top = target.getBoundingClientRect().top + window.scrollY - 75
              window.scrollTo({ top, behavior: "smooth" })
            })
          }
        })
        .catch((error) => {
          console.log("ERROR LOADING PLACE", error.message)
          this.$router.push(this.sitesTableRoute)
        })
    },
    showDialog() {
      this.dialog = true
    },
    closeDialog() {
      this.dialog = false
    },
    showError: function (msg) {
      this.$emit("showError", msg)
    },
    showSuccess: function (msg) {
      this.$emit("showSuccess", msg)
    },
    showAPIMessages: function (msg) {
      this.$emit("showAPIMessages", msg)
    },
    confirmThenDeleteThisSite() {
      const result = confirm("Are you sure you want to delete this site?")
      if (result === false) return

      this.isDeleting = true
      try {
        this.deletePlace(this.id)
        this.$router.push(this.sitesTableRoute)
      } catch (error) {
        console.log(`Failed to delete place: ${error}`, { error })
      } finally {
        this.isDeleting = false
      }
    },
  },
}
</script>

<style scoped>
.list-menu {
  padding: 0px 8px 0px 0px;
}
</style>
