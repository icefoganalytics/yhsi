import { InfoSource } from "./InfoSource"

export class AirCrashLocation {
  constructor(data = {}) {
    this.latitude = data.latitude || 0
    this.longitude = data.longitude || 0
    this.inYukon = data.inYukon || ""
    this.accuracy = data.accuracy || ""
    this.crashLocation = data.crashLocation || ""
  }
}

export class AircraftCrash {
  constructor(data = {}) {
    this.latitude = data.latitude ?? ""
    this.longitude = data.longitude ?? ""
    this.accuracy = data.accuracy || ""
    this.aircraftRegistration = data.aircraftRegistration || ""
    this.aircraftType = data.aircraftType || ""
    this.comments = data.comments || ""
    this.crashDate = this.formatCrashDate(data.crashDate) || ""
    this.crashLocation = data.crashLocation || ""
    this.descriptionOfCrashEvent = data.descriptionOfCrashEvent || ""
    this.extentOfRemainsOnSite = data.extentOfRemainsOnSite || ""
    this.fatalities = data.fatalities ?? ""
    this.injuries = data.injuries ?? ""
    this.inYukon = data.inYukon || ""
    this.militaryCivilian = data.militaryCivilian || ""
    this.nation = data.nation || ""
    this.otherLocationsOfRemains = data.otherLocationsOfRemains || ""
    this.pilotFirstName = data.pilotFirstName || ""
    this.pilotLastName = data.pilotLastName || ""
    this.pilot = this.pilotFullName() || ""
    this.pilotRank = data.pilotRank || ""
    this.remainsOnSite = data.remainsOnSite ?? null
    this.significanceOfAircraft = data.significanceOfAircraft || ""
    this.soulsOnBoard = data.soulsOnBoard ?? ""
    this.infoSources = (data.infoSources || []).map((source) => new InfoSource(source))
    this.yacsiNumber = data.yacsiNumber || undefined
    this.dateNote = data.dateNote || ""
    this.dateDescriptor = data.dateDescriptor || ""
  }
  formatCrashDate(val) {
    if (!val) return ""
    return val.split("T")[0]
  }
  pilotFullName() {
    return [this.pilotLastName, this.pilotFirstName].join()
  }
  airCrashLocation() {
    return new AirCrashLocation(this)
  }
}
