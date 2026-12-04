import dbLegacy from "@/db/db-client-legacy"

export class PeopleService {
  async getAll() {
    const sortBy = "GivenName"
    const sort = "asc"

    return await dbLegacy.from("Person.Person").orderBy(`${sortBy}`, `${sort}`)
  }

  async getById(personId: string) {
    const person = await dbLegacy.from("Person.Person").where("Person.PersonID", personId).first()
    person.histories = await dbLegacy.from("Person.History").where("History.PersonID", personId)
    return person
  }

  async doSearch(_page: number, limit: number, offset: number, filters: any) {
    const { textToMatch = "", sortBy = "GivenName", sort = "asc" } = filters

    let counter = [{ count: 0 }]
    let people = []

    if (limit === 0) {
      counter = await dbLegacy
        .from("Person.Person")
        .where("Surname", "like", `%${textToMatch}%`)
        .orWhere("GivenName", "like", `%${textToMatch}%`)
        .orWhere("BirthYear", "like", `%${textToMatch}%`)
        .orWhere("BirthAccuracy", "like", `%${textToMatch}%`)
        .orWhere("DeathYear", "like", `%${textToMatch}%`)
        .orWhere("DeathAccuracy", "like", `%${textToMatch}%`)
        .count("PersonID", { as: "count" })

      people = await dbLegacy
        .from("Person.Person")
        .where("Surname", "like", `%${textToMatch}%`)
        .orWhere("GivenName", "like", `%${textToMatch}%`)
        .orWhere("BirthYear", "like", `%${textToMatch}%`)
        .orWhere("BirthAccuracy", "like", `%${textToMatch}%`)
        .orWhere("DeathYear", "like", `%${textToMatch}%`)
        .orWhere("DeathAccuracy", "like", `%${textToMatch}%`)
        .orderBy(`${sortBy}`, `${sort}`)
    } else if (textToMatch) {
      counter = await dbLegacy
        .from("Person.Person")
        .where("Surname", "like", `%${textToMatch}%`)
        .orWhere("GivenName", "like", `%${textToMatch}%`)
        .orWhere("BirthYear", "like", `%${textToMatch}%`)
        .orWhere("BirthAccuracy", "like", `%${textToMatch}%`)
        .orWhere("DeathYear", "like", `%${textToMatch}%`)
        .orWhere("DeathAccuracy", "like", `%${textToMatch}%`)
        .count("PersonID", { as: "count" })

      people = await dbLegacy
        .from("Person.Person")
        .where("Surname", "like", `%${textToMatch}%`)
        .orWhere("GivenName", "like", `%${textToMatch}%`)
        .orWhere("BirthYear", "like", `%${textToMatch}%`)
        .orWhere("BirthAccuracy", "like", `%${textToMatch}%`)
        .orWhere("DeathYear", "like", `%${textToMatch}%`)
        .orWhere("DeathAccuracy", "like", `%${textToMatch}%`)
        .orderBy(`${sortBy}`, `${sort}`)
        .limit(limit)
        .offset(offset)
    } else {
      counter = await dbLegacy.from("Person.Person").count("PersonID", { as: "count" })

      people = await dbLegacy
        .from("Person.Person")
        .orderBy(`${sortBy}`, `${sort}`)
        .limit(limit)
        .offset(offset)
    }

    return { count: people.length, body: people }
  }
}
