class InfoSource {
  constructor(data = {}) {
    this.id = data.id
    this.yacsiNumber = data.yacsiNumber || ""
    this.source = data.source || ""
    this.type = data.type || "Reference"
  }
}

export { InfoSource }
