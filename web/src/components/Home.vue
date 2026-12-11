<template>
  <div class="home"></div>
</template>

<script>
import { useCurrentUser } from "../use-legacy/use-current-user"

export default {
  name: "Home",
  setup() {
    const { isAuthenticated, checkAuthentication } = useCurrentUser()
    return { isAuthenticated, checkAuthentication }
  },
  data: () => ({}),
  async created() {
    await this.checkAuthentication()
    var isAuthenticated = this.isAuthenticated

    if (isAuthenticated) {
      this.$router.push("/dashboard")
    } else this.$router.push("/sign-in")
  },
}
</script>
