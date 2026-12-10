import express, { Request, Response } from "express"
import { body, check, query, validationResult } from "express-validator"
import multer from "multer"

import { PhotoService, PhotoBatchService, SortStatement, SortDirection } from "../services"
import {
  PhotoBatch,
  PhotoBatchAssociationRecordType,
  PhotoBatchPhoto,
  PHOTO_BATCH_ASSOCIATION_RECORD_TYPES,
} from "../data"
import { createThumbnail } from "../utils/image"
import { ReturnValidationErrors } from "../middleware"

const photoBatchService = new PhotoBatchService()
const photoService = new PhotoService()
const PAGE_SIZE = 36

const ASSOCIATE_PHOTO: Record<
  PhotoBatchAssociationRecordType,
  (photoRowId: string, recordId: string) => Promise<unknown>
> = {
  place: (photoRowId, recordId) => photoService.associatePhotoToPlace(photoRowId, recordId),
  boat: (photoRowId, recordId) => photoService.associatePhotoToBoat(photoRowId, recordId),
  aircrash: (photoRowId, recordId) => photoService.associatePhotoToAircrash(photoRowId, recordId),
  ytplace: (photoRowId, recordId) => photoService.associatePhotoToYtPlace(photoRowId, recordId),
  burial: (photoRowId, recordId) => photoService.associatePhotoToBurial(photoRowId, recordId),
  "interpretive-sites": (photoRowId, recordId) =>
    photoService.associatePhotoToInterpretiveSite(photoRowId, recordId),
  people: (photoRowId, recordId) => photoService.associatePhotoToPerson(photoRowId, recordId),
}

export const photoBatchRouter = express.Router()

photoBatchRouter.get(
  "/",
  [query("page").default(1).isInt({ gt: 0 })],
  ReturnValidationErrors,
  async (req: Request, res: Response) => {
    const errors = validationResult(req)

    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() })
    }

    const page = parseInt(req.query.page as string)
    const skip = (page - 1) * PAGE_SIZE
    const take = PAGE_SIZE

    const list = await photoBatchService
      .getAll(skip, take)
      .then((data) => data)
      .catch((err) => {
        console.error("Database Error", err)
        return undefined
      })

    const item_count = await photoBatchService
      .getPhotoBatchCount()
      .then((data) => data)
      .catch((err) => {
        console.error("Database Error", err)
        return 0
      })

    const page_count = Math.ceil(item_count / PAGE_SIZE)

    if (list) {
      return res.json({
        data: list,
        meta: { page, page_size: PAGE_SIZE, item_count, page_count },
      })
    }

    return res.status(500).send("Error")
  }
)

photoBatchRouter.post(
  "/search",
  [body("page").isInt().default(1)],
  async (req: Request, res: Response) => {
    const { query, sortBy, sortDesc, page, itemsPerPage } = req.body
    const sort = new Array<SortStatement>()

    sortBy.forEach((s: string, i: number) => {
      sort.push({
        field: s,
        direction: sortDesc[i] ? SortDirection.ASCENDING : SortDirection.DESCENDING,
      })
    })

    const skip = (page - 1) * itemsPerPage
    const take = itemsPerPage
    const results = await photoBatchService.doSearch(query, sort, page, itemsPerPage, skip, take)

    res.json(results)
  }
)

photoBatchRouter.get("/:id", [check("id").notEmpty()], async (req: Request, res: Response) => {
  const errors = validationResult(req)

  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() })
  }

  await photoBatchService
    .getById(req.params.id)
    .then((item) => {
      if (item) return res.json({ data: item })

      return res.status(404).send("Photo batch not found")
    })
    .catch((err) => {
      console.error(err)
      return res.status(404).send("Photo batch not found")
    })
})

photoBatchRouter.post(
  "/",
  [body("name").notEmpty().bail().trim()],
  async (req: Request, res: Response) => {
    try {
      const errors = validationResult(req)

      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() })
      }

      const existing = await photoBatchService.findBatchByName(req.body.name)
      if (existing) {
        return res.status(409).json({
          errors: [{ msg: `A photo batch named "${req.body.name}" already exists` }],
        })
      }

      req.body.dateCreated = new Date()

      const result = await photoBatchService.addBatch(req.body as PhotoBatch)

      return res.json({ data: result })
    } catch (error) {
      console.error(error)
      return res.status(422).json({ message: "Photo batch creation failed" })
    }
  }
)

photoBatchRouter.get(
  "/:id/photos",
  [check("id").notEmpty()],
  ReturnValidationErrors,
  async (req: Request, res: Response) => {
    const errors = validationResult(req)

    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() })
    }

    const list = await photoBatchService
      .getPhotos(req.params.id)
      .then((data) => data)
      .catch((err) => {
        console.error("Database Error", err)
        return undefined
      })

    if (list) {
      return res.json({ data: list })
    }

    return res.status(500).send("Error")
  }
)

photoBatchRouter.delete(
  "/:id",
  [check("id").isInt().notEmpty()],
  async (req: Request, res: Response) => {
    const errors = validationResult(req)

    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() })
    }

    const id = req.params.id as string
    const list = await photoBatchService.deleteBatch(parseInt(id))
    return res.json({ data: list })
  }
)

photoBatchRouter.put(
  "/:id",
  [
    check("id").notEmpty().isInt(),
    body("communityId").optional({ nullable: true }).isInt(),
    body("isOtherRecord").optional({ nullable: true }).isBoolean(),
    body("originalMediaId").optional({ nullable: true }).isInt(),
    body("mediaStorage").optional({ nullable: true }).isInt(),
    body("copyright").optional({ nullable: true }).isInt(),
    body("ownerId").optional({ nullable: true }).isInt(),
    body("photoProjectId").optional({ nullable: true }).isInt(),
    body("program").optional({ nullable: true }).isInt(),
    body("isComplete").optional({ nullable: true }).isBoolean(),
    body("isPrivate").optional({ nullable: true }).isBoolean(),
  ],
  async (req: Request, res: Response) => {
    const errors = validationResult(req)

    if (!errors.isEmpty()) {
      console.error("PhotoBatch PUT validation errors:", errors.array())
      return res.status(400).json({ errors: errors.array() })
    }

    try {
      if (req.body.name) {
        const existing = await photoBatchService.findBatchByName(req.body.name)
        if (existing && String(existing.id) !== String(req.params.id)) {
          return res.status(409).json({
            errors: [{ msg: `A photo batch named "${req.body.name}" already exists` }],
          })
        }
      }

      const result = await photoBatchService.updateBatch(req.params.id, req.body as PhotoBatch)
      return res.json({ data: result })
    } catch (err: any) {
      console.error("PhotoBatch PUT error:", err)
      return res.status(500).json({
        errors: [{ message: err?.originalError?.info?.message || err?.message || "Update failed" }],
      })
    }
  }
)

photoBatchRouter.delete(
  "/photo/:id",
  [check("id").isInt().notEmpty()],
  async (req: Request, res: Response) => {
    const errors = validationResult(req)

    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() })
    }

    const id = req.params.id as string
    const list = await photoBatchService.deletePhoto(parseInt(id))
    return res.json({ data: list })
  }
)

photoBatchRouter.post(
  "/photo",
  multer().single("file"),
  [check("photoBatchId").isInt().notEmpty()],
  async (req: Request, res: Response) => {
    const { file } = req
    if (!file) return res.status(400).json({ message: "File is required" })

    try {
      const errors = validationResult(req)
      const ThumbFile = await createThumbnail(file.buffer)
      req.body.photoFile = file.buffer
      req.body.photoFileName = file.originalname
      req.body.ThumbFile = ThumbFile

      if (!errors.isEmpty()) {
        //console.log(errors);
        return res.status(400).json({ errors: errors.array() })
      }

      const result = await photoBatchService
        .addPhoto(req.body as PhotoBatchPhoto)
        .then((item) => item)

      return res.json({ data: result })
    } catch (error) {
      console.error(error)
      return res.status(500).json({ message: "Photo upload failed" })
    }
  }
)

photoBatchRouter.get(
  "/:id/associations",
  [check("id").isInt()],
  ReturnValidationErrors,
  async (req: Request, res: Response) => {
    try {
      const associations = await photoBatchService.getAssociations(req.params.id)
      const data = await Promise.all(
        associations.map(async (association) => {
          const record = await photoBatchService.findAssociationRecord(
            association.recordType,
            association.recordId
          )
          return {
            ...association.get({ plain: true }),
            name: record?.name ?? `Missing record ${association.recordId}`,
            description: record?.description ?? null,
          }
        })
      )
      return res.json({ data })
    } catch (error) {
      console.error(error)
      return res.status(500).json({ message: "Failed to load photo batch associations" })
    }
  }
)

photoBatchRouter.post(
  "/:id/associations",
  [
    check("id").isInt(),
    body("recordType").isIn(PHOTO_BATCH_ASSOCIATION_RECORD_TYPES),
    body("recordId")
      .isString()
      .trim()
      .notEmpty()
      .bail()
      .custom((value, { req }) => req.body.recordType === "aircrash" || /^\d+$/.test(value))
      .withMessage("Record id must be an integer"),
  ],
  ReturnValidationErrors,
  async (req: Request, res: Response) => {
    const photoBatchId = parseInt(req.params.id)
    const recordType = req.body.recordType as PhotoBatchAssociationRecordType
    const recordId = req.body.recordId as string

    try {
      const photoBatch = await photoBatchService.getById(req.params.id)
      if (!photoBatch) return res.status(404).json({ message: "Photo batch not found" })

      const record = await photoBatchService.findAssociationRecord(recordType, recordId)
      if (!record) return res.status(404).json({ message: "Record not found" })

      const associations = await photoBatchService.getAssociations(photoBatchId)
      if (
        associations.some(
          (association) =>
            association.recordType === recordType && association.recordId === recordId
        )
      ) {
        return res
          .status(422)
          .json({ message: "Photo batch is already associated with this record" })
      }
      if (
        recordType === "place" &&
        associations.some((association) => association.recordType === "place")
      ) {
        return res
          .status(422)
          .json({ message: "A photo batch can only be associated with one site" })
      }

      await photoBatchService.addAssociation(photoBatchId, recordType, recordId)
      return res.status(201).json({ data: { recordType, recordId, ...record } })
    } catch (error) {
      console.error(error)
      return res.status(500).json({ message: "Failed to add photo batch association" })
    }
  }
)

photoBatchRouter.delete(
  "/:id/associations/:associationId",
  [check("id").isInt(), check("associationId").isInt()],
  ReturnValidationErrors,
  async (req: Request, res: Response) => {
    const deletedCount = await photoBatchService.deleteAssociation(
      parseInt(req.params.id),
      parseInt(req.params.associationId)
    )
    if (deletedCount === 0) return res.status(404).json({ message: "Association not found" })

    return res.status(204).send()
  }
)

photoBatchRouter.put(
  "/:id/process-batch",
  [check("id").isInt().notEmpty()],
  ReturnValidationErrors,
  async (req: Request, res: Response) => {
    try {
      const associations = await photoBatchService.getAssociations(req.params.id)
      const result = await photoBatchService.processBatch(req.params.id).then((item) => item)

      for (let i = 0; i < result.length; i++) {
        const photo = await photoService.getFileById(result[i].rowid)
        if (photo && photo.file) {
          const thumbnail = await createThumbnail(photo.file)
          await photoService.updateThumbFile(result[i].rowid, thumbnail)

          for (const { recordType, recordId } of associations) {
            await ASSOCIATE_PHOTO[recordType](result[i].rowid, recordId)
          }
        }
      }

      const list = await photoBatchService.deleteBatch(parseInt(req.params.id))
      return res.json({ data: list })
    } catch (error) {
      console.error(error)
      return res.status(500).json({ message: "Photo batch processing failed" })
    }
  }
)
