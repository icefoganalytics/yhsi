import _ from "lodash"

import dbLegacy from "@/db/db-client-legacy"

import { QueryStatement, SortStatement } from "./"
import {
  PhotoBatch,
  PhotoBatchAssociation,
  PhotoBatchAssociationRecordType,
  PhotoBatchPhoto,
  PHOTO_BATCH_FIELDS,
} from "../data"
import { normalizeSubjects } from "../utils/subjects"

export type PhotoBatchAssociationRecord = {
  name: string
  description: string | null
}

export class PhotoBatchService {
  async getAll(skip: number, take: number): Promise<Array<any>> {
    return dbLegacy("photobatch")
      .select(PHOTO_BATCH_FIELDS)
      .select(dbLegacy.raw("photobatch.id as batchId"))
      .leftOuterJoin("photobatchphoto", "photobatch.id", "photobatchphoto.photobatchid")
      .count("photobatchphoto.id", { as: "photoCount" })
      .groupBy(PHOTO_BATCH_FIELDS)
      .groupBy(dbLegacy.raw("photobatch.id"))
      .orderBy("photobatch.name")
      .offset(skip)
      .limit(take)
  }

  async getPhotoBatchCount(): Promise<number> {
    const results = await dbLegacy<number>("photobatch").count("*", {
      as: "count",
    })

    if (!results) {
      throw new Error("No results found")
    }

    return results[0].count as number
  }

  async doSearch(
    query: Array<QueryStatement>,
    sort: Array<SortStatement>,
    page: number,
    page_size: number,
    skip: number,
    take: number
  ): Promise<any> {
    const selectStmt = dbLegacy("photobatch")
      .select(PHOTO_BATCH_FIELDS)
      .select(dbLegacy.raw("photobatch.id as batchId"))
      .select(
        dbLegacy.raw("security.[user].first_name + ' ' + security.[user].last_name as userName")
      )
      .leftOuterJoin("photobatchphoto", "photobatch.id", "photobatchphoto.photobatchid")
      .leftOuterJoin("security.[user]", "photobatch.userid", "security.[user].id")
      .count("photobatchphoto.id", { as: "photoCount" })
      .groupBy(PHOTO_BATCH_FIELDS)
      .groupBy(dbLegacy.raw("security.[user].first_name"))
      .groupBy(dbLegacy.raw("security.[user].last_name"))
      .groupBy(dbLegacy.raw("photobatch.id"))
      .groupBy(dbLegacy.raw("photobatch.userId"))
      .orderBy("photobatch.dateCreated", "desc")

    if (query && query.length > 0) {
      query.forEach((stmt: any) => {
        switch (stmt.operator) {
          case "eq": {
            const p = {}
            const m = `{"${stmt.field}": "${stmt.value}"}`
            Object.assign(p, JSON.parse(m))
            selectStmt.orWhere(p)
            break
          }
          case "in": {
            const items = stmt.value.split(",")
            selectStmt.orWhereIn(stmt.field, items)
            break
          }
          case "notin": {
            const items = stmt.value.split(",")
            selectStmt.whereNotIn(stmt.field, items)
            break
          }
          case "gt": {
            selectStmt.orWhere(stmt.field, ">", stmt.value)
            break
          }
          case "gte": {
            selectStmt.orWhere(stmt.field, ">=", stmt.value)
            break
          }
          case "lt": {
            selectStmt.orWhere(stmt.field, "<", stmt.value)
            break
          }
          case "lte": {
            selectStmt.orWhere(stmt.field, "<=", stmt.value)
            break
          }
          case "contains": {
            selectStmt.orWhereRaw(`LOWER(${stmt.field}) like '%${stmt.value.toLowerCase()}%'`)
            break
          }
          default: {
            //console.log(`IGNORING ${stmt.field} on ${stmt.value}`);
          }
        }
      })
    }

    if (sort && sort.length > 0) {
      sort.forEach((stmt) => {
        selectStmt.orderBy(stmt.field, stmt.direction)
      })
    } else {
      selectStmt.orderBy("photobatch.name")
    }

    const fullData = await selectStmt
    //const uniqIds = _.uniq(fullData.map(i => i.batchId));
    const count = fullData.length
    const page_count = Math.ceil(count / page_size)

    const data = await selectStmt.offset(skip).limit(take)
    const results = {
      data,
      meta: { page, page_size, item_count: count, page_count },
    }

    return results
  }

  async getById(id: string): Promise<PhotoBatch | undefined> {
    return dbLegacy("photobatch")
      .select<PhotoBatch>(PHOTO_BATCH_FIELDS)
      .where({ id: id })
      .first()
      .catch(() => {
        return undefined
      })
  }

  async findBatchByName(name: string): Promise<PhotoBatch | undefined> {
    return dbLegacy("PhotoBatch").select("Id as id", "Name as name").where({ name }).first()
  }

  async addBatch(item: PhotoBatch): Promise<PhotoBatch | undefined> {
    const fields = _.clone(PHOTO_BATCH_FIELDS)
    fields.push("id")
    return dbLegacy("PhotoBatch").insert(item).returning<PhotoBatch>(fields)
  }

  async getPhotos(id: string): Promise<PhotoBatchPhoto | undefined> {
    return dbLegacy("photobatchphoto")
      .select<PhotoBatchPhoto>([
        "id",
        "photoBatchId",
        "thumbFile",
        "photoFileName",
        "photoContentType",
      ])
      .where({ photoBatchId: id })
      .catch(() => {
        return undefined
      })
  }

  async processBatch(id: string): Promise<any> {
    return dbLegacy.raw(
      `insert into Photo (
            [placeId], [communityId], [nTSMapNumber], [address], [dateCreated], [yHSIRecord], [bordenRecord], [paleoRecord], [archivalRecord]
            , [isOtherRecord], [originalMediaId], [originalRecord], [mediaStorage], [comments], [caption], [copyright], [creditLine], [ownerId], [photoProjectId]
            , [program], [creator], [communityName], [location], [usageRights], [isComplete], [subjects], [isPrivate],
						[IsSiteDefault], 
						"file", featureName, originalFileName 
            ) OUTPUT Inserted.rowid
            select [placeId], [communityId], [nTSMapNumber], [address], [dateCreated], [yHSIRecord], [bordenRecord], [paleoRecord], [archivalRecord]
            , [isOtherRecord], [originalMediaId], [originalRecord], [mediaStorage], [comments], [caption], [copyright], [creditLine], [ownerId], [photoProjectId]
            , [program], [creator], [communityName], [location], [usageRights], [isComplete], [subjects], [isPrivate], 0 as [IsSiteDefault]
            , photobatchphoto.photoFile as "file", photobatchphoto.photoFileName as featureName, photobatchphoto.photoFileName as originalFileName 
            from [photobatch] left outer join [photobatchphoto] on [photobatch].[id] = [photobatchphoto].[photobatchid]
            where photobatch.id = ?`,
      id
    )
  }

  async deleteBatch(id: number): Promise<any> {
    await dbLegacy("photobatchphoto").where({ photoBatchId: id }).delete()
    return dbLegacy("photobatch").where({ id }).delete()
  }

  async updateBatch(id: string, item: PhotoBatch): Promise<PhotoBatch | undefined> {
    return dbLegacy("PhotoBatch")
      .where({ id: id })
      .update(normalizeSubjects(item))
      .returning<PhotoBatch>(PHOTO_BATCH_FIELDS)
  }

  async deletePhoto(id: number): Promise<any> {
    return dbLegacy("photobatchphoto").where({ id }).delete()
  }

  async addPhoto(item: PhotoBatchPhoto): Promise<PhotoBatchPhoto | undefined> {
    return dbLegacy("PhotoBatchPhoto")
      .insert(item)
      .returning<PhotoBatchPhoto>([
        "id",
        "photoBatchId",
        "thumbFile",
        "photoFileName",
        "photoContentType",
      ])
  }

  async getAssociations(photoBatchId: string | number): Promise<PhotoBatchAssociation[]> {
    return dbLegacy("PhotoBatchAssociation")
      .select<PhotoBatchAssociation[]>([
        "Id as id",
        "PhotoBatchId as photoBatchId",
        "RecordType as recordType",
        "RecordId as recordId",
      ])
      .where({ PhotoBatchId: photoBatchId })
      .orderBy("Id")
  }

  async addAssociation(
    photoBatchId: number,
    recordType: PhotoBatchAssociationRecordType,
    recordId: string
  ): Promise<void> {
    await dbLegacy("PhotoBatchAssociation").insert({
      PhotoBatchId: photoBatchId,
      RecordType: recordType,
      RecordId: recordId,
    })
  }

  async deleteAssociation(photoBatchId: number, associationId: number): Promise<number> {
    return dbLegacy("PhotoBatchAssociation")
      .where({ PhotoBatchId: photoBatchId, Id: associationId })
      .delete()
  }

  async findAssociationRecord(
    recordType: PhotoBatchAssociationRecordType,
    recordId: string
  ): Promise<PhotoBatchAssociationRecord | undefined> {
    switch (recordType) {
      case "place":
        return dbLegacy("dbo.Place as P")
          .leftOuterJoin("dbo.Community as C", "C.Id", "P.CommunityId")
          .where("P.Id", recordId)
          .select(
            "P.PrimaryName as name",
            dbLegacy.raw(
              "CONCAT('YHSI Id: ', P.YHSIId, ', Community: ', COALESCE(C.Name, 'None')) as description"
            )
          )
          .first()
      case "boat":
        return dbLegacy("Boat.Boat")
          .where("Id", recordId)
          .select("Name as name", "VesselType as description")
          .first()
      case "aircrash":
        return dbLegacy("AirCrash.AirCrash")
          .where("YACSINumber", recordId)
          .select(
            "YACSINumber as name",
            dbLegacy.raw("CONCAT_WS(', ', AircraftType, AircraftRegistration) as description")
          )
          .first()
      case "ytplace":
        return dbLegacy("Place.Place")
          .where("Id", recordId)
          .select("Name as name", dbLegacy.raw("NULL as description"))
          .first()
      case "burial":
        return dbLegacy("Burial.Burial")
          .where("BurialID", recordId)
          .select(
            dbLegacy.raw("CONCAT_WS(' ', FirstName, LastName) as name"),
            dbLegacy.raw("NULL as description")
          )
          .first()
      case "interpretive-sites":
        return dbLegacy("InterpretiveSite.Sites")
          .where("SiteID", recordId)
          .select("SiteName as name", "RouteName as description")
          .first()
      case "people":
        return dbLegacy("Person.Person")
          .where("PersonID", recordId)
          .select(
            dbLegacy.raw("CONCAT_WS(' ', GivenName, Surname) as name"),
            dbLegacy.raw("NULL as description")
          )
          .first()
    }
  }
}
