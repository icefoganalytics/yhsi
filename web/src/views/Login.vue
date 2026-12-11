<template>
  <div class="home">
    <h1>{{ title }}</h1>
    <p>
      The authentication for this application is managed by an authentication partner. When you
      click the button below, you will be redirected to their site and once authenticated, back
      here. If you have already authenticated and your session is still active, it may skip the sign
      in process and return you here immediately.
    </p>
    <h3>
      If you have YNET credentials <em>or</em> you already have an account, click the button below.
    </h3>

    <v-btn
      class="v-btn bg-primary v-size--default mr-5"
      :href="loginLink"
    >
      Click here to sign in
    </v-btn>

    If you don't have YNET credentials <em>and</em> have never used this application before, you
    need to <router-link to="/sign-up">sign up</router-link>.
  </div>
</template>

<script>
import { applicationName, API_BASE_URL } from "../config"
import { useCurrentUser } from "../use-legacy/use-current-user"

export default {
  name: "Login",
  setup() {
    const { isAuthenticated, checkAuthentication } = useCurrentUser()
    return { isAuthenticated, checkAuthentication }
  },
  data: () => ({
    loginLink: `${API_BASE_URL}/api/auth/login`,
    title: `Welcome to ${applicationName}`,
    applicationName: applicationName,
  }),
  async created() {
    await this.checkAuthentication()
    var isAuthenticated = this.isAuthenticated

    if (isAuthenticated) {
      this.$router.push("/dashboard")
    }
  },
}
</script>
