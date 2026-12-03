<template>
  <v-row>
    <v-col cols="5">
      <v-alert
        variant="outlined"
        color="primary"
      >
        <div class="text-body-large pb-3">Location</div>

        <v-row>
          <v-col>
            <v-select
              variant="outlined"
              density="compact"
              :items="coordinateSystemOptions"
              return-object
              item-title="text"
              item-value="id"
              label="Coordinate System"
              :disabled="mode !== 'view'"
              v-model="selectedSystem"
            ></v-select>
          </v-col>
          <v-col>
            <v-select
              variant="outlined"
              density="compact"
              disabled
              :items="projectionOptions"
              return-object
              item-title="name"
              item-value="id"
              label="Projection"
              v-model="selectedProjection"
            ></v-select>
          </v-col>
        </v-row>
        <v-form
          ref="coordinateFormRef"
          :readonly="mode == 'view'"
          :disabled="mode == 'view'"
        >
          <v-row>
            <div class="text-body-large pl-4">Coordinate</div>
          </v-row>

          <v-row>
            <v-col cols="1" />
            <v-col cols="9">
              <v-text-field
                v-model="lat"
                variant="outlined"
                density="compact"
                label="Latitude"
                :rules="[requiredCoordinateRule]"
              >
              </v-text-field>
            </v-col>
          </v-row>
          <v-row>
            <v-col cols="1" />
            <v-col cols="9">
              <v-text-field
                v-model="long"
                variant="outlined"
                density="compact"
                label="Longitude"
                :rules="[requiredCoordinateRule]"
              >
              </v-text-field>
            </v-col>
          </v-row>

          <v-row v-if="isEmpty">
            <v-col>
              <v-alert
                density="compact"
                variant="outlined"
                type="warning"
              >
                No coordinates...
              </v-alert>
            </v-col>
          </v-row>
          <v-row v-else-if="isOutsideYukon">
            <v-col>
              <v-alert
                density="compact"
                variant="outlined"
                type="warning"
              >
                The location you entered is not in the <strong>Yukon</strong>
              </v-alert>
            </v-col>
          </v-row>
        </v-form>
      </v-alert>
    </v-col>

    <v-col cols="2">
      <v-form
        :readonly="mode == 'view'"
        :disabled="mode == 'view'"
      >
        <v-textarea
          variant="outlined"
          density="compact"
          label="Crash Location Description"
          v-model="locationDescription"
          :readonly="mode == 'view'"
        ></v-textarea>
        <v-select
          variant="outlined"
          density="compact"
          label="Location Accuracy"
          v-model="accuracy"
          :items="locationAccuracyOptions"
        ></v-select>
        <v-checkbox
          :model-value="!isOutsideYukon"
          :readonly="true"
          label="Crash site within Yukon"
        >
        </v-checkbox>
      </v-form>
    </v-col>

    <v-col cols="5">
      <div>
        <div
          ref="map"
          class="map"
          style="height: 350px; width: 100%"
        ></div>
        <div ref="homeControl">
          <v-card class="pa-2">
            <v-tooltip location="left">
              <template v-slot:activator="{ props }">
                <v-icon
                  color="primary"
                  v-bind="props"
                  @click="recenterMap()"
                >
                  mdi-home
                </v-icon>
              </template>
              <span>Home</span>
            </v-tooltip>
          </v-card>
        </div>
        <div
          ref="watermarkControl"
          class="custom-control-watermark"
        >
          Crash Site
        </div>
      </div>
    </v-col>
  </v-row>
</template>

<script>
/*
    This component is supposed to be reusable for other vue projects, but needs to work with an external container component that can provide it with the necessary data.
    Bind the location data on the props for a scenario where there is already info available, the component should display the location marker/pin on the map.
    Bind the location object or empty data AND also bind or expect an event to the container component, this event will be emmited when the user has added data, also
    the changes will be updated on the map to show the desired pin/marker.
*/
/* eslint-disable */
import {
  latLng,
  Icon,
  Control,
  DomEvent,
  control,
  map as createMap,
  marker as createMarker,
  tileLayer as createTileLayer,
} from "leaflet"
import "leaflet/dist/leaflet.css"
import markerIcon2xUrl from "leaflet/dist/images/marker-icon-2x.png"
import markerIconUrl from "leaflet/dist/images/marker-icon.png"
import markerShadowUrl from "leaflet/dist/images/marker-shadow.png"
import { inYukon } from "../../../misc/yukon_territory_polygon"
import { AirCrashLocation } from "../models/AircrashModels"
import proj4 from "proj4"

// const pointInPolygon = require('point-in-polygon');

/* eslint-enable */
export default {
  props: {
    airCrashLocation: {
      type: Object,
      required: true,
      default: () => new AirCrashLocation(),
    },

    // fields: {
    // 	type: Object,
    // 	required: true,
    // },
    mode: {
      type: String,
      required: true,
      default: "view",
    },
    mapType: {
      type: String,
      required: true,
      default: "aircrash",
    },
  },
  emits: ["update:airCrashLocation"],
  data: () => ({
    flag: 1, // tells the component if it should accept new prop data
    //showTopographicMap: false,
    // set a default location. Use for centering if no location is provided.
    location: {
      lat: 64.0,
      long: -135.0,
    },
    // modifiableFields: {
    // 	accuracy: '',
    // 	inyukon: '',
    // 	crashlocation: '',
    // 	lat: 0.0,
    // 	long: 0.0,
    // 	Location: '',
    // },
    //fields for the types of coordinate systems

    //Selection vars
    selectedSystem: { id: 1, text: "Decimal Degrees" },
    selectedProjection: { id: 1, name: "WGS 84" },
    locationAccuracyOptions: ["Approximate", "Map Measurement", "GPS", "Approx."],
    projectionOptions: [
      //datums
      {
        id: 1,
        name: "WGS 84",
        spec: "EPSG:4326",
      },
      {
        id: 2,
        name: "NAD 83",
        spec: "EPSG:3978",
      },
      {
        id: 3,
        name: "NAD 83 CSRS",
        spec: "EPSG:3979",
      },
    ],

    coordinateSystemOptions: [
      { id: 1, text: "Decimal Degrees" },
      // { id: 2, text: 'UTM' },
      { id: 3, text: "Degrees, Minutes, Seconds" },
    ],
    //Crash site marker
    marker: {
      visible: false,
      latLng: [0, 0],
      tooltip: "Selected crash site",
    },
    //predefined map & marker
    maps: [
      {
        // zoom: 8,
        // center: latLng(64.000000, -135.000000),
        url: "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", //https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png
        attribution: '&copy; <a href="http://osm.org/copyright">OpenStreetMap</a> contributors',
        name: "OpenStreetMap",
        visible: true,
      },
      {
        // zoom: 8,
        // center: latLng(64.000000, -135.000000),
        url: "https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png",
        attribution: '&copy; <a href="http://osm.org/copyright">OpenTopoMap</a> contributors',
        name: "OpenTopoMap",
        visible: false,
      },
    ],
    zoom: 6,
    center: [64.0, -135.0],
    requiredCoordinateRule: (value) => {
      if (!value || value === "") {
        return "Coordinate is required"
      }

      if (value == 0) {
        return "Coordinate cannot be 0"
      }
      return true
    },
  }),
  mounted() {
    // this.getFields();
    this.fixMarkers()
    this.initMap()
    ////console.log(proj4);
  },
  beforeUnmount() {
    this.destroyMap()
  },
  methods: {
    fixMarkers() {
      //This code snippet fixes an issue where the marker icons dont appear (according to the vueleaflet docs)
      delete Icon.Default.prototype._getIconUrl
      Icon.Default.mergeOptions({
        iconRetinaUrl: markerIcon2xUrl,
        iconUrl: markerIconUrl,
        shadowUrl: markerShadowUrl,
      })
    },
    // Leaflet objects are stored on non-reactive instance fields (this.map, this.siteMarker, ...)
    // so Vue never proxies them.
    initMap() {
      this.map = createMap(this.$refs.map, { center: this.center.slice(), zoom: this.zoom })

      const layersControl = control.layers(null, null, { position: "topright" }).addTo(this.map)
      this.maps.forEach((baseMap) => {
        const layer = createTileLayer(baseMap.url, { attribution: baseMap.attribution })
        layersControl.addBaseLayer(layer, baseMap.name)
        if (baseMap.visible) layer.addTo(this.map)
      })

      this.defaultMarker = createMarker([0, 0])
      this.siteMarker = createMarker([0, 0], { draggable: false })
        .bindPopup(this.marker.tooltip)
        .bindTooltip(this.marker.tooltip)
      this.syncMarkers()

      this.addElementControl(this.$refs.homeControl, "bottomright")
      this.addElementControl(this.$refs.watermarkControl, "bottomleft")
    },
    addElementControl(element, position) {
      const ElementControl = Control.extend({ onAdd: () => element })
      DomEvent.disableClickPropagation(element)
      new ElementControl({ position }).addTo(this.map)
    },
    setLayerVisible(layer, visible) {
      if (visible) this.map.addLayer(layer)
      else this.map.removeLayer(layer)
    },
    syncMarkers() {
      if (!this.map) return

      const [siteLat, siteLng] = this.siteLocation.map(Number)
      if (!isNaN(siteLat) && !isNaN(siteLng)) this.defaultMarker.setLatLng([siteLat, siteLng])

      const { lat, lng } = latLng(this.marker.latLng)
      this.siteMarker.setLatLng([lat, lng])
      this.siteMarker.setPopupContent(this.marker.tooltip)
      this.siteMarker.setTooltipContent(this.marker.tooltip)
      this.setLayerVisible(this.siteMarker, this.marker.visible)
      this.setLayerVisible(this.defaultMarker, !this.marker.visible)
    },
    destroyMap() {
      if (!this.map) return

      this.map.remove()
      this.map = null
    },
    recenterMap() {
      this.map.panTo(this.siteLocation)
      //this.maps[ this.showTopographicMap ? 1 : 0].center = latLng(lat, lng);
    },
    setCenter(lat, lng) {
      //This method sets the center focus of the map
      if (isNaN(lat) || isNaN(lng)) return

      //this.map.center = latLng(lat, lng);
      this.maps[this.showTopographicMap ? 1 : 0].center = latLng(lat, lng)
    },
    addMarker(lat, lng) {
      if (isNaN(lat) || isNaN(lng)) return
      this.marker.latLng = latLng(lat, lng)
      this.marker.visible = true
    },
    changedLocation() {
      // //This method handles the user input, when the data has changed, it reloads the map with the new values
      // this.addMarker(lat, long);
      // this.setCenter(lat, long);
    },
    decimalToDMS: function (decimalDegrees, isLongitude) {
      // is a duplicate of convertDDToDMS but uses less 'magic'
      let degrees = 0

      if (decimalDegrees < 0) {
        degrees = Math.ceil(decimalDegrees)
      } else {
        degrees = Math.floor(decimalDegrees)
      }

      const minutesFloat = Math.abs(decimalDegrees - degrees) * 60
      const minutes = Math.floor(minutesFloat)
      const seconds = ((minutesFloat - minutes) * 60).toFixed(0)

      // Determine the direction
      let direction
      if (isLongitude) {
        direction = decimalDegrees >= 0 ? "E" : "W"
      } else {
        direction = decimalDegrees >= 0 ? "N" : "S"
      }

      return `${Math.abs(degrees)}°${minutes}'${seconds}"${direction}`
    },
    validate() {
      // quick and dirt validation for a hot fix, this should be refactored
      return this.$refs.coordinateFormRef.validate()
    },
  },
  computed: {
    siteLocation: function () {
      return [this.airCrashLocation.lat, this.airCrashLocation.long]
    },

    locationDescription: {
      get: function () {
        return this.airCrashLocation.crashlocation
      },
      set: function (value) {
        this.airCrashLocation.crashlocation = value
        this.$emit("update:airCrashLocation", this.airCrashLocation)
      },
    },

    accuracy: {
      get: function () {
        return this.airCrashLocation.accuracy
      },
      set: function (value) {
        this.airCrashLocation.accuracy = value
        this.$emit("update:airCrashLocation", this.airCrashLocation)
      },
    },

    lat: {
      get: function () {
        if (this.selectedSystem.id === 1) {
          return this.airCrashLocation.lat
        }
        return this.decimalToDMS(this.airCrashLocation.lat, false)
      },
      set: function (val) {
        if (this.selectedSystem.id === 1) {
          this.airCrashLocation.lat = val
          this.$emit("update:airCrashLocation", this.airCrashLocation)
        } else {
          console.alert("We only implement DD for now")
          //this.airCrashLocation.lat = this.convertDMSToDD(val, false);
        }
      },
    },
    long: {
      get() {
        if (this.selectedSystem.id === 1) {
          return this.airCrashLocation.long
        }
        return this.decimalToDMS(this.airCrashLocation.long, true)
      },
      set: function (val) {
        if (this.selectedSystem.id === 1) {
          this.airCrashLocation.long = val
          this.$emit("update:airCrashLocation", this.airCrashLocation)
        } else {
          console.alert("We only implement DD for now")
          //this.airCrashLocation.long = this.convertDMSToDD(val, true);
        }
      },
    },

    isOutsideYukon: function () {
      return !inYukon(this.airCrashLocation.lat, this.airCrashLocation.long)
    },
    isEmpty: function () {
      if (this.airCrashLocation.lat && this.airCrashLocation.long) {
        return false
      }
      return true
    },
  },
  watch: {
    mode() {
      if (this.mode === "edit") {
        this.selectedSystem = { id: 1, text: "Decimal Degrees" }
      }
    },
    isOutsideYukon: function () {
      this.airCrashLocation.inYukon = !this.isOutsideYukon || false
      this.$emit("update:airCrashLocation", this.airCrashLocation)
    },
    siteLocation() {
      this.syncMarkers()
    },
    marker: {
      handler() {
        this.syncMarkers()
      },
      deep: true,
    },
  },
}
</script>

<style scoped>
.map {
  z-index: 1;
}
</style>
