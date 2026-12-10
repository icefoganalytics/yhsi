import { API_PORT } from "@/config"
import app from "@/app"

app.listen(API_PORT, () => {
  console.log(`API listening on port ${API_PORT}`)
})
